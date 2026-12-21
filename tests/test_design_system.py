"""The rules of the phone frame of the design become rules of a media query, in the same place and with the same weight."""
import pathlib
import sys
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import design_system as ds  # noqa: E402


class DesignSystem(unittest.TestCase):
    def test_selectors(self):
        for selector, expected in {
            ".x .y": (".x .y", None),
            ".narrow .x": (".pg .x", "narrow"),
            ".x.narrow .y": (".x.x .y", "narrow"),
            ".x.narrow.is-on .y": (".x.x.is-on .y", "narrow"),
            ".x:not(.narrow) .y": (".x.x .y", "wide"),
            ".narrow .x > .y": (".pg .x > .y", "narrow"),
            ".narrower .x": (".narrower .x", None),
        }.items():
            self.assertEqual(ds.convert(selector), expected, selector)

    def test_order_and_widths(self):
        sheet = ds.Sheet(".a, .narrow .b { color: red } /* note */ .c { content: \"}\" } @media print { .narrow .d { x: y } } @media (min-width: 1081px) { .e:not(.narrow) { x: y } }")
        self.assertEqual(ds.write(ds.translate(sheet.nodes, {})), [
            ".a { color: red }",
            "@media (max-width: 1080px) {", "  .pg .b { color: red }", "}",
            ".c { content: \"}\" }",
            "@media print {", "  @media (max-width: 1080px) {", "    .pg .d { x: y }", "  }", "}",
            "@media (min-width: 1081px) {", "  .e.e { x: y }", "}",
        ])

    def test_the_sheets_of_the_site(self):
        for name in ("tokens", "components", "results", "structure", "explore", "why", "site"):
            text = (ROOT / "src" / "styles" / f"{name}.css").read_text(encoding="utf-8")
            self.assertEqual(text.count("{"), text.count("}"), name)
            self.assertNotRegex(text, r"\.narrow(?![\w-])", name)


if __name__ == "__main__":
    unittest.main()
