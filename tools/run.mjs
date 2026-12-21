/**
 * Runs the steps of the site, in the order they are given, and stops at the first one that fails.
 *
 *   node tools/run.mjs setup                        the Python of the build, in .venv
 *   node tools/run.mjs guards data pages screens    the build: npm run build
 *   node tools/run.mjs guards data dev              npm run dev
 *   node tools/run.mjs types test                   npm test
 *
 * The guards come first: no data are read, and no page is built, while one of them fails. They come last too, over the pages: when
 * they fail there, the pages are deleted, so that nothing refused can be published by mistake.
 */
import { spawnSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const windows = process.platform === "win32";
const venv = join(root, ".venv", windows ? "Scripts" : "bin", windows ? "python.exe" : "python");
const OLDEST = [3, 11];

const run = (command, args, options = {}) => spawnSync(command, args, { cwd: root, stdio: "inherit", ...options });

/** The Python of the system, 3.11 or newer: only to make .venv, and for the guards where .venv is not there. */
function systemPython() {
  const names = [process.env.PYTHON && [process.env.PYTHON], ["python3"], ["python"], ["python3.14"], ["python3.13"], ["python3.12"], ["python3.11"], windows && ["py", "-3"]].filter(Boolean);
  for (const [command, ...before] of names) {
    const answer = run(command, [...before, "-I", "-c", "import sys; print(*sys.version_info[:2])"], { stdio: "pipe", encoding: "utf8" });
    const [major, minor] = (answer.stdout ?? "").trim().split(" ").map(Number);
    if (answer.status === 0 && (major > OLDEST[0] || (major === OLDEST[0] && minor >= OLDEST[1]))) return [command, before];
  }
  console.error(`run: Python ${OLDEST.join(".")} or newer was not found. Set PYTHON to its path.`);
  process.exit(1);
}

function python(args) {
  const [command, before] = existsSync(venv) ? [venv, []] : systemPython();
  return run(command, [...before, "-I", ...args]).status ?? 1;
}

const astro = (...args) => run(process.execPath, [join(root, "node_modules", "astro", "bin", "astro.mjs"), ...args], { env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1" } }).status ?? 1;

const steps = {
  setup() {
    const [command, before] = systemPython();
    if (!existsSync(venv) && run(command, [...before, "-I", "-m", "venv", ".venv"]).status !== 0) return 1;
    return run(venv, ["-I", "-m", "pip", "install", "--disable-pip-version-check", "--no-input", "--require-hashes", "--only-binary", ":all:", "-r", "requirements.txt"]).status ?? 1;
  },
  guards() {
    rmSync(join(root, "dist"), { recursive: true, force: true });
    return python(["tools/guards.py", "package", "repo", "--require-package"]);
  },
  data() {
    if (!existsSync(venv)) {
      console.error("run: the library of the build is not installed. Run: npm run setup");
      return 1;
    }
    return python(["datagen/build.py"]);
  },
  pages: () => astro("build"),
  dev: () => astro("dev"),
  screens() {
    const status = python(["tools/guards.py", "screens"]);
    if (status !== 0) {
      rmSync(join(root, "dist"), { recursive: true, force: true });
      console.error("run: the pages were deleted: a guard refused them");
    }
    return status;
  },
  types: () => astro("check"),
  test: () => python(["-m", "unittest", "discover", "-s", "tests", "-v"]),
};

const names = process.argv.slice(2);
const unknown = names.filter((name) => !(name in steps));
if (!names.length || unknown.length) {
  console.error(`run: ${unknown.length ? `no step called ${unknown.join(", ")}` : "which step?"} Steps: ${Object.keys(steps).join(", ")}`);
  process.exit(2);
}
for (const name of names) {
  const status = steps[name]();
  if (status !== 0) {
    console.error(`run: stopped at “${name}”`);
    process.exit(status);
  }
}
