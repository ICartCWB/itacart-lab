"""Turn the files of the Design System into the sheets of the site.

    python -I tools/design_system.py --tokens tokens.json --bundle bundle.css --rest rs_rest.css --version V [--out src/styles]

The Design System draws every screen twice, at 1440 and at 390 px, and marks the phone with the class “narrow”. A page of the site is one
document for every width, so the rules of the phone become rules of a media query, in the same place and with the same weight:

    .narrow .x         ->  @media (max-width: 1080px) { .pg .x }
    .x.narrow .y       ->  @media (max-width: 1080px) { .x.x .y }
    .x:not(.narrow) .y ->  @media (min-width: 1081px) { .x.x .y }

1080 px is the width where the header of the Design System becomes a menu. Nothing else is changed: values, order and names are those of the
Design System. The rules that leave are listed below, with the reason, and the program stops if one of them is no longer there.
Comments leave too. The sheets are written again whenever the Design System changes; they are not edited by hand.
"""
import argparse
import hashlib
import json
import pathlib
import re
import sys

COLLAPSE = 1080
LEAVE = {
    r"\.pg\.narrow$": "the width of the phone frame of the design",
    r"\.(ph|dk|vp)-frame\b": "frames of the design",
    r"\.(ph|vp)-scroll\b": "frames of the design",
    r"\.rs-stack\b": "no screen uses it",
    r"\.rs-globe\b": "no screen uses it",
    r"\.sr-only\b": "il-sr, of the Design System, does the same",
}


class Sheet:
    """A small reader of CSS: rules and nested at-rules, in order."""

    def __init__(self, text):
        self.text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
        self.at = 0
        self.nodes = self.block()

    def block(self):
        nodes = []
        while True:
            start = self.at
            end = self.until("{};")
            head = " ".join(self.text[start:end].split())
            if end >= len(self.text) or self.text[end] == "}":
                if head:
                    raise SystemExit(f"design system: loose text: {head[:60]}")
                self.at = end + 1
                return nodes
            self.at = end + 1
            if self.text[end] == ";":
                nodes.append(("statement", head, None))
            elif head.startswith("@") and not head.startswith(("@font-face", "@page")):
                nodes.append(("group", head, self.block()))
            else:
                start = self.at
                end = self.until("}")
                nodes.append(("rule", head, " ".join(self.text[start:end].split())))
                self.at = end + 1

    def until(self, marks):
        i, quote = self.at, ""
        while i < len(self.text):
            c = self.text[i]
            if quote:
                if c == "\\":
                    i += 1
                elif c == quote:
                    quote = ""
            elif c in "\"'":
                quote = c
            elif c in marks:
                return i
            i += 1
        return i


def split(selectors):
    out, depth, piece = [], 0, ""
    for c in selectors:
        depth += (c in "([") - (c in ")]")
        if c == "," and not depth:
            out.append(piece.strip())
            piece = ""
        else:
            piece += c
    return out + [piece.strip()]


def twice(compound):
    """Repeat the first class of a compound, so that the rule keeps its weight without the class of the phone."""
    first = re.search(r"\.[\w-]+", compound)
    return compound[:first.end()] + first.group(0) + compound[first.end():]


def convert(selector):
    """The selector for the site and the width it is for: “narrow”, “wide” or None."""
    if not re.search(r"\.narrow(?![\w-])", selector):
        return selector, None
    wide = ":not(.narrow)" in selector
    pieces = re.split(r"(\s*[>+~]\s*|\s+)", selector)
    for i in range(0, len(pieces), 2):
        piece = pieces[i]
        if ":not(.narrow)" in piece:
            pieces[i] = twice(piece.replace(":not(.narrow)", ""))
        elif re.search(r"\.narrow(?![\w-])", piece):
            if wide:
                raise SystemExit(f"design system: both widths in one selector: {selector}")
            rest = re.sub(r"\.narrow(?![\w-])", "", piece)
            pieces[i] = twice(rest) if re.search(r"\.[\w-]+", rest) else rest + ".pg"
    return "".join(pieces), "wide" if wide else "narrow"


MEDIA = {"narrow": f"@media (max-width: {COLLAPSE}px)", "wide": f"@media (min-width: {COLLAPSE + 1}px)"}


def translate(nodes, gone, inside=""):
    out = []
    for kind, head, body in nodes:
        if kind == "group":
            if head.startswith("@keyframes"):
                out.append((kind, head, body))
                continue
            children = translate(body, gone, head)
            if children:
                out.append((kind, head, children))
        elif kind == "statement" or head.startswith("@"):
            out.append((kind, head, body))
        else:
            for_width = {None: [], "narrow": [], "wide": []}
            for selector in split(head):
                reason = next((p for p in LEAVE if re.search(p, selector)), None)
                if reason:
                    gone.setdefault(reason, []).append(f"{selector} {{ {body} }}")
                    continue
                selector, width = convert(selector)
                for_width[width].append(selector)
            for width, selectors in for_width.items():
                if not selectors:
                    continue
                rule = ("rule", ", ".join(selectors), body)
                if width is None or MEDIA[width] in inside:
                    out.append(rule)
                elif out and out[-1][:2] == ("group", MEDIA[width]) and out[-1][2]:
                    out[-1][2].append(rule)
                else:
                    out.append(("group", MEDIA[width], [rule]))
    return out


def write(nodes, indent=""):
    lines = []
    for kind, head, body in nodes:
        if kind == "statement":
            lines.append(f"{indent}{head};")
        elif kind == "rule":
            lines.append(f"{indent}{head} {{ {body} }}")
        else:
            lines += [f"{indent}{head} {{", *write(body, indent + "  "), f"{indent}}}"]
    return lines


def tokens_sheet(tokens):
    """The custom properties: light by default, dark by the choice of the reader and, without one, by the preference of the system."""
    light, dark = [], []

    def take(name, value):
        if isinstance(value, dict):
            light.append(f"--{name}: {value['light']};")
            dark.append(f"--{name}: {value['dark']};")
        else:
            light.append(f"--{name}: {value};")

    for token in tokens["color"]["tokens"]:
        take(token["name"], token["value"])
    for name, value in tokens["type"]["families"].items():
        take(f"font-{name}", value)
    for section in ("spacing", "radius", "layout", "shadow"):
        for token in tokens[section]["tokens"]:
            take(token["name"], token["value"])
    join = lambda lines, indent: "\n".join(indent + line for line in lines)
    return (f":root, [data-theme=\"light\"] {{\n{join(light, '  ')}\n}}\n"
            f"[data-theme=\"dark\"] {{\n{join(dark, '  ')}\n}}\n"
            f"@media (prefers-color-scheme: dark) {{\n  :root:not([data-theme]) {{\n{join(dark, '    ')}\n  }}\n}}\n")


def main():
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8")  # the console of Windows has another one
    parser = argparse.ArgumentParser(description="Turn the files of the Design System into the sheets of the site.")
    parser.add_argument("--tokens", required=True, type=pathlib.Path)
    parser.add_argument("--bundle", required=True, type=pathlib.Path)
    parser.add_argument("--rest", required=True, type=pathlib.Path)
    parser.add_argument("--version", required=True, help="version of the Design System")
    parser.add_argument("--out", type=pathlib.Path, default=pathlib.Path(__file__).resolve().parent.parent / "src" / "styles")
    parser.add_argument("--left", type=pathlib.Path, help="write here the rules that leave")
    args = parser.parse_args()
    gone, sheets = {}, {}
    head = lambda *paths: (f"/* ITACaRT Web Lab. Written by tools/design_system.py from the Design System {args.version}; do not edit.\n"
                           + "".join(f"   sha256 of the source: {hashlib.sha256(p.read_bytes()).hexdigest()}\n" for p in paths) + "*/\n")
    sheets["tokens.css"] = head(args.tokens) + tokens_sheet(json.loads(args.tokens.read_text(encoding="utf-8")))
    for name, path in (("components.css", args.bundle), ("results.css", args.rest)):
        sheets[name] = head(path) + "\n".join(write(translate(Sheet(path.read_text(encoding="utf-8")).nodes, gone))) + "\n"
    missing = set(LEAVE) - set(gone)
    if missing:
        sys.exit(f"design system: rules to leave out that are no longer there: {', '.join(sorted(missing))}")
    args.out.mkdir(parents=True, exist_ok=True)
    for name, text in sheets.items():
        if re.search(r"\.narrow(?![\w-])", text):
            sys.exit(f"design system: {name} still has a rule of the phone frame")
        (args.out / name).write_bytes(text.encode("utf-8"))
        print(f"design system: {name}: {len(text.encode()):,} bytes")
    if args.left:
        args.left.write_text("\n".join(rule for rules in gone.values() for rule in rules) + "\n", encoding="utf-8")
    print("design system: left out: " + "; ".join(f"{len(rules)} ({LEAVE[p]})" for p, rules in gone.items()))


if __name__ == "__main__":
    main()
