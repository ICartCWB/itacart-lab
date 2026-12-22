"""The build and the commit fall when a restricted item gets in. These tests run the real programs, over copies of the repository."""
import os
import subprocess
import unittest

from helpers import ANONYMOUS, ROOT, Copy

ITEMS = "reproduction-1-3-0/count-times.csv"
BUILD = ("guards", "data", "pages", "screens")


def with_a_restricted_item(copy):
    """One more row, of a restricted item, in a package that is otherwise whole: the manifest is written again."""
    rows = copy.table(ITEMS)
    row = list(rows[1])
    row[0], row[rows[0].index("Visibility")] = ANONYMOUS, "restricted"
    copy.write_table(ITEMS, rows + [row])
    copy.seal()


@unittest.skipUnless((ROOT / "node_modules").exists() and (ROOT / ".venv").exists(), "needs npm ci and npm run setup")
class Build(unittest.TestCase):
    def setUp(self):
        self.copy = Copy(installed=True)
        self.addCleanup(self.copy.close)
        self.page = self.copy.root / "dist" / "index.html"

    def test_the_site_builds(self):
        code, said = self.copy.node(*BUILD)
        self.assertEqual(code, 0, said)
        self.assertTrue(self.page.exists())

    def test_a_restricted_item_in_the_package_stops_the_build(self):
        self.assertEqual(self.copy.node(*BUILD)[0], 0)
        self.assertTrue(self.page.exists())
        with_a_restricted_item(self.copy)
        code, said = self.copy.node(*BUILD)
        self.assertNotEqual(code, 0, said)
        self.assertIn("visibility:", said)
        self.assertIn("stopped at “guards”", said)
        self.assertFalse(self.page.exists(), "the pages of the build before are still there")

    def test_a_restricted_item_in_a_page_stops_the_build(self):
        # The id is put together by the page, so the source does not have it and only the built page does.
        component = self.copy.root / "src" / "components" / "SiteFooter.astro"
        component.write_text(component.read_text(encoding="utf-8").replace("</a>.</p>", '</a>. {["T", "999"].join("-")}</p>'), encoding="utf-8")
        code, said = self.copy.node(*BUILD)
        self.assertNotEqual(code, 0, said)
        self.assertIn("stopped at “screens”", said)
        self.assertFalse(self.page.exists(), "refused pages are still there")

    def test_a_number_that_no_table_has_stops_the_build(self):
        page = self.copy.root / "src" / "results" / "on-chain" / "data.ts"
        code = page.read_text(encoding="utf-8")
        self.assertIn('n("catalog-registrations/stated/registered")', code)
        page.write_text(code.replace('n("catalog-registrations/stated/registered")', 'n("catalog-registrations/stated/unregistered" as never)'), encoding="utf-8")
        code, said = self.copy.node(*BUILD)
        self.assertNotEqual(code, 0, said)
        self.assertIn("There is no number “catalog-registrations/stated/unregistered”", said)
        self.assertIn("stopped at “pages”", said)
        self.assertFalse(self.page.exists(), "half of the pages are there")


class Commit(unittest.TestCase):
    def setUp(self):
        self.copy = Copy()
        self.addCleanup(self.copy.close)

    def git(self, *args):
        env = {**os.environ, "GIT_CONFIG_GLOBAL": os.devnull, "GIT_CONFIG_NOSYSTEM": "1"}
        return subprocess.run(["git", "-c", "user.name=Test", "-c", "user.email=test@example.org", *args], cwd=self.copy.root,
                              capture_output=True, text=True, encoding="utf-8", env=env)

    def commits(self):
        return self.git("rev-list", "--count", "HEAD").stdout.strip()

    def test_the_guards_come_before_every_commit(self):
        self.git("init", "-q", "-b", "main")
        self.git("config", "core.hooksPath", ".githooks")
        self.git("add", "-A")
        done = self.git("commit", "-q", "-m", "First")
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertEqual(self.commits(), "1")

        # What counts is what would be recorded, even if the file on disk is already right again.
        right = self.copy.table(ITEMS)
        with_a_restricted_item(self.copy)
        self.git("add", "-A")
        self.copy.write_table(ITEMS, right)
        self.copy.seal()
        done = self.git("commit", "-q", "-m", "Second")
        self.assertNotEqual(done.returncode, 0)
        self.assertIn("visibility:", done.stderr)
        self.assertEqual(self.commits(), "1")


if __name__ == "__main__":
    unittest.main()
