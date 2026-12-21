"""The pages of the site: 24 in each language, each one with its pair, its navigation and its credits."""
import re
import unittest
from html.parser import HTMLParser

from helpers import ROOT, Copy

PAIRS = {
    "/": "/pt",
    "/why": "/pt/por-que",
    "/why/spatial-references": "/pt/por-que/referencias-espaciais",
    "/why/inside-a-cell": "/pt/por-que/dentro-da-celula",
    "/why/quantization": "/pt/por-que/quantizacao",
    "/why/cell-indexed-geometries": "/pt/por-que/geometrias-indexadas",
    "/why/geometric-equivalence": "/pt/por-que/equivalencia-geometrica",
    "/why/implicit-choices": "/pt/por-que/escolhas-implicitas",
    "/why/ledger-limits": "/pt/por-que/limites-da-rede",
    "/proposal": "/pt/proposta",
    "/proposal/grid": "/pt/proposta/grade",
    "/proposal/canonicalization": "/pt/proposta/canonizacao",
    "/proposal/geometryblob": "/pt/proposta/geometryblob",
    "/proposal/registry": "/pt/proposta/registro",
    "/proposal/vertical": "/pt/proposta/vertical",
    "/results": "/pt/resultados",
    "/results/grid": "/pt/resultados/grade",
    "/results/library": "/pt/resultados/biblioteca",
    "/results/other-grids": "/pt/resultados/outras-grades",
    "/results/binary": "/pt/resultados/representacao-binaria",
    "/results/grid-contribution": "/pt/resultados/contribuicao-da-grade",
    "/results/on-chain": "/pt/resultados/registro-on-chain",
    "/about": "/pt/sobre",
    "/data": "/pt/dados",
}


class Reader(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.elements, self.inside, self.text = [], [], {}
        self.feed(text)

    def handle_starttag(self, tag, attributes):
        self.elements.append((tag, dict(attributes)))
        self.inside.append(len(self.elements) - 1)
        if tag in ("meta", "link", "br", "img", "input", "hr"):
            self.inside.pop()

    def handle_endtag(self, tag):
        if self.inside:
            self.inside.pop()

    def handle_data(self, data):
        for i in self.inside:
            self.text[i] = self.text.get(i, "") + data

    def all(self, tag, **attributes):
        return [(a, self.text.get(i, "").strip()) for i, (t, a) in enumerate(self.elements)
                if t == tag and all(a.get(k.rstrip("_").replace("_", "-")) == v for k, v in attributes.items())]


@unittest.skipUnless((ROOT / "node_modules").exists() and (ROOT / ".venv").exists(), "needs npm ci and npm run setup")
class Pages(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.copy = Copy(installed=True)
        cls.addClassCleanup(cls.copy.close)
        code, said = cls.copy.node("guards", "data", "pages", "screens")
        assert code == 0, said
        cls.dist = cls.copy.root / "dist"
        cls.pages = {address: Reader(cls.file(address).read_text(encoding="utf-8")) for pair in PAIRS.items() for address in pair}

    @classmethod
    def file(cls, address):
        return cls.dist / ("index.html" if address == "/" else address.strip("/") + ".html")

    def test_there_is_no_other_page(self):
        built = {p.relative_to(self.dist).as_posix() for p in self.dist.rglob("*.html")}
        self.assertEqual(built, {self.file(a).relative_to(self.dist).as_posix() for a in self.pages} | {"404.html"})

    def test_the_language_switch_leads_to_the_same_page(self):
        for english, portuguese in PAIRS.items():
            for address, language in ((english, "en"), (portuguese, "pt-BR")):
                page = self.pages[address]
                self.assertEqual(page.all("html")[0][0]["lang"], language, address)
                links = [(a["href"], a["lang"], a.get("aria-current")) for a, _ in page.all("a") if "data-language" in a]
                pair = [(english, "en", "true" if language == "en" else None), (portuguese, "pt-BR", "true" if language == "pt-BR" else None)]
                self.assertEqual(links, pair * 2, address)

    def test_every_address_of_the_site_exists(self):
        for address, page in self.pages.items():
            for tag, attribute in (("a", "href"), ("link", "href"), ("script", "src")):
                for attributes, _ in page.all(tag):
                    target = attributes.get(attribute, "")
                    if target.startswith("/"):
                        file = self.dist / target.strip("/")
                        self.assertTrue(file.is_file() or self.file(target).is_file(), f"{address}: {target}")
            self.assertTrue(page.all("main", id="content"), address)

    def test_what_every_page_has(self):
        titles = set()
        for address, page in self.pages.items():
            with self.subTest(address):
                self.assertEqual(len(page.all("h1")), 1)
                titles.add((page.all("html")[0][0]["lang"], page.all("title")[0][1]))
                self.assertEqual(page.all("meta", name="robots")[0][0]["content"], "noindex")
                self.assertEqual(page.all("a", href="https://github.com/ICartCWB")[0][1], "Israel Nunes")
                self.assertEqual(len(page.all("div", role="note")), 1, "the mark of a page under construction")
                self.assertEqual(page.all("img"), [], "no image, and no logo of an institution")
        self.assertEqual(len(titles), len(self.pages), "two pages of a language with the same title")

    def test_the_navigation_says_where_the_reader_is(self):
        for address, page in self.pages.items():
            here = [a["href"] for a, _ in page.all("a") if a.get("aria-current") == "page"]
            part = next((p for p in ("/why", "/proposal", "/results", "/pt/por-que", "/pt/proposta", "/pt/resultados") if (address + "/").startswith(p + "/")), None)
            expected = [] if address in ("/", "/pt") else [part] * 2 + [address] * 2 if part else [address] * 2
            self.assertEqual(here, expected, address)

    def test_the_last_page_of_a_part_leads_on(self):
        for address, (target, words) in {"/why/ledger-limits": ("/proposal", "Part 2 →Proposal"), "/proposal/vertical": ("/results", "Part 3 →Results"),
                                         "/results/on-chain": ("/data", "Data →Data and citation"), "/pt/por-que/limites-da-rede": ("/pt/proposta", "Parte 2 →Proposta"),
                                         "/pt/resultados/registro-on-chain": ("/pt/dados", "Dados →Dados e citação"), "/results/grid": ("/results/library", "02 →Reference implementation")}.items():
            self.assertEqual([(a["href"], text) for a, text in self.pages[address].all("a", class_="next")], [(target, words)], address)

    def test_nothing_of_the_numbers_is_on_the_pages_yet(self):
        for address, page in self.pages.items():
            self.assertNotRegex(" ".join(page.text.values()), r"\d%|\bgas\b|\bppm\b", address)


if __name__ == "__main__":
    unittest.main()
