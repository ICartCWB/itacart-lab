"""The pages of the site: 24 in each language, each one with its pair, its navigation and its credits. The numbers come from the tables, and
those of the illustrative example, from its generator."""
import html
import json
import re
import unittest
from collections import Counter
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

# The pages, by the address in English, and the numbers on each one that no table has as they are written there:
# names of things, values of the axes and of the formulas, and table numbers in another unit or without their power of ten, such as 20,800,558 of
# gas as 20.8 M, and 3.85e-01 as 0.385. In Why and Proposal, also the values of the standards and the figures of the papers.
READY = {
    "/why/spatial-references": "0 0.01 0.44 0.895 0.93 01 6 7 8 9 13 15 18 21 25 30 32 35 77 83 84 2000 2011 2025 4326 7946 19111 19112 19157 19170 32618",
    "/why/inside-a-cell": "02 13 2025 77",
    "/why/quantization": "03 0.0 0.5 0.50 1.0 40 41 60 80 85 2025 7946 17047 19157",
    "/why/cell-indexed-geometries": "04 25 64 84 2025",
    "/why/geometric-equivalence": "128 256 2011 2016 2025 7946",
    "/why/implicit-choices": "4 6 7 8 06 18 84 2013 2025",
    "/why/ledger-limits": "07 24 170 176 256 2016 2022 2025 2026",
    "/proposal/grid": "0 01 14 45 77 84 135 180 1000 2004 2007 2009 2025",
    "/proposal/canonicalization": "02 12 13 27 45 84 2000 2025 4326 4674 7946",
    "/proposal/registry": "4 13 170 176 256 721 2025",
    "/proposal/vertical": "05 128 256",
    "/proposal/geometryblob": "03 24 256 377 443863 1.97 2.184 2025 8.89",
    "/proposal": "2025",
    "/why": "176 256 0.50 3.00 2025 17047",
    "/": "",
    "/about": "2025",
    "/results": "20.8 24,576 30.0 4,000 40.2",
    "/results/grid": "0.05 0.385 160 35",
    "/results/library": "0.010 19170",
    "/results/other-grids": "1,200 32,488 75.1 8,467,129 83 930",
    "/results/binary": "10,000 12.5 160 2.107 35 4242 72",
    "/results/grid-contribution": "",
    "/results/on-chain": "72 160 240 4,000 4,095 1023 1024 4095 4096",
    "/data": "0006 0009 1043 2025 4168",
}
# In the code: the bounds of a group of blobs, the largest code of a contract, the name of a lot, and the ends of an axis and of a scale.
NAMES = {"1,000", "1,023", "1,024", "4,095", "4,096", "24,576", "1,200", "3.5"}
# The only image of the site: the reach of the cell, drawn from the grid itself.
IMAGES = {"/results/grid": ["reach-of-the-cell"]}

SITE = "https://itacart-lab.vercel.app"

NUMBER = re.compile(r"\d[\d.,]*\d|\d")
# Dates, versions and addresses of documents are written in the same way in the two languages, and are not results.
FIXED = re.compile(r"\d{4}-\d\d-\d\d|(?<![\d.])\d{1,2}\.\d{1,2}\.\d{1,2}(?!\d|\.\d)|\b10\.\d{4,5}/[\w./-]+|(?:Python|GeographicLib) \d\.\d+|CC BY 4\.0|Open Font License 1\.1|ODbL 1\.0")


def texts(value):
    """The texts of a file of the example, and its whole numbers that have a name. What only places the marks of a drawing is not there."""
    if isinstance(value, dict):
        yield from (str(part) for part in value.values() if type(part) is int)
    if isinstance(value, (dict, list)):
        for part in value.values() if isinstance(value, dict) else value:
            yield from texts(part)
    elif isinstance(value, str) and not value.startswith("M"):
        yield value


def swapped(text):
    """8.034 and 3,0, as Portuguese writes them, in the writing of the tables."""
    return re.sub(r"[.,]", lambda mark: "," if mark[0] == "." else ".", text)


class Reader(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.elements, self.inside, self.text, self.pieces = [], [], {}, []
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
        if data.strip():
            self.pieces.append(([self.elements[i][0] for i in self.inside], data))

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

        cls.ready = [address for english in PAIRS for address in (english, PAIRS[english])]
        generated = cls.copy.root / "src" / "generated"
        cls.tables = {found for value in json.loads((generated / "numbers.json").read_text(encoding="utf-8")).values() for found in NUMBER.findall(value)}
        # The numbers of the example, page by page: a page of Results reads none of them.
        cls.example = {}
        for file in (generated / "example").glob("*.json"):
            page = cls.example.setdefault(file.stem.split("-")[0], set())
            page |= {found for text in texts(json.loads(file.read_text(encoding="utf-8"))) for found in NUMBER.findall(text)}

    @classmethod
    def numbers(cls, address):
        """The numbers that a reader sees, one by one, but for those of the pages in the lists that lead to them."""
        said = [(FIXED.sub("", text), "pre" in tags or "code" in tags) for tags, text in cls.pages[address].pieces if "main" in tags and "nav" not in tags and tags[-1] not in ("script", "style")]
        # Code, as the spelling of a geometry, is written in the same way in the two languages.
        found = Counter(number if code or not address.startswith("/pt") else swapped(number) for text, code in said for number in NUMBER.findall(text))
        return found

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

    def test_the_public_address(self):
        """The canonical address, the two languages and the card of a shared link, all complete, and the same pages in the site map."""
        for english, portuguese in PAIRS.items():
            same = [("en", SITE + english), ("pt-BR", SITE + portuguese), ("x-default", SITE + english)]
            for address in (english, portuguese):
                page = self.pages[address]
                self.assertEqual([a["href"] for a, _ in page.all("link", rel="canonical")], [SITE + address], address)
                self.assertEqual([(a["hreflang"], a["href"]) for a, _ in page.all("link", rel="alternate")], same, address)
                card = {a["property"]: a["content"] for a, _ in page.all("meta") if "property" in a}
                self.assertEqual((card["og:url"], card["og:title"]), (SITE + address, page.all("title")[0][1]), address)
                self.assertTrue((self.dist / card["og:image"].removeprefix(SITE + "/")).is_file(), address)
        listed = re.findall(r"<loc>(.*?)</loc>", (self.dist / "sitemap.xml").read_text(encoding="utf-8"))
        self.assertEqual(sorted(listed), sorted(SITE + address for address in self.pages))
        robots = (self.dist / "robots.txt").read_text(encoding="utf-8")
        self.assertIn(f"Sitemap: {SITE}/sitemap.xml", robots)
        self.assertNotIn("Disallow", robots)
        self.assertNotIn("noindex", (ROOT / "vercel.json").read_text(encoding="utf-8"))

    def test_the_page_of_no_address_is_not_listed(self):
        page = Reader((self.dist / "404.html").read_text(encoding="utf-8"))
        self.assertEqual(page.all("meta", name="robots")[0][0]["content"], "noindex")
        self.assertEqual(page.all("link", rel="canonical") + page.all("link", rel="alternate"), [])

    def test_the_deposit_is_cited_in_the_same_way_everywhere(self):
        deposit = json.loads((ROOT / "src" / "site" / "deposit.json").read_text(encoding="utf-8"))
        doi = deposit["doi"]
        for address in self.pages:
            text = self.file(address).read_text(encoding="utf-8")
            if doi is None:
                self.assertRegex(text, r"\[(?:reserved|reservado)\]", address)
            else:
                self.assertEqual(len(self.pages[address].all("a", href="https://doi.org/" + doi)), 2 if address in ("/data", "/pt/dados") else 1, address)
                self.assertNotRegex(text, r"\[(?:reserved|reservado)\]", address)
                words = " ".join(html.unescape(re.sub(r"<[^>]+>", "", text)).split())
                cited = f"Silva, I. N. ({deposit['date'][:4]}). {deposit['title']} (Version {deposit['version']}) [Dataset]. Zenodo. https://doi.org/{doi}"
                self.assertEqual(words.count(cited), 2 if address in ("/data", "/pt/dados") else 1, address)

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
                self.assertEqual(page.all("meta", name="robots"), [], "a page that search engines may not list")
                # The credit of the author, in the footer; the page About has his profile before it.
                self.assertIn("Israel Nunes", [text for _, text in page.all("a", href="https://github.com/ICartCWB")])
                self.assertEqual(len(page.all("div", role="note")), 0, "a page says that it is not finished")
                images = IMAGES.get(next(english for english, portuguese in PAIRS.items() if address in (english, portuguese)), [])
                self.assertEqual([a["src"].split("/")[-1].split(".")[0] for a, _ in page.all("img")], images, "no other image, and no logo of an institution")
        self.assertEqual(len(titles), len(self.pages), "two pages of a language with the same title")

    def test_the_navigation_says_where_the_reader_is(self):
        for address, page in self.pages.items():
            here = [a["href"] for a, _ in page.all("a") if a.get("aria-current") == "page"]
            part = next((p for p in ("/why", "/proposal", "/results", "/pt/por-que", "/pt/proposta", "/pt/resultados") if (address + "/").startswith(p + "/")), None)
            expected = [] if address in ("/", "/pt") else [part] * 2 + [address] * 2 if part else [address] * 2
            if address in ("/results", "/pt/resultados", "/why", "/pt/por-que", "/proposal", "/pt/proposta"):
                expected = [part] * 2  # an opening has the pages of the part in its text, and not in a list beside it
            self.assertEqual(here, expected, address)

    def test_the_last_page_of_a_part_leads_on(self):
        for address, (target, words) in {"/why/ledger-limits": ("/proposal", "Part 2 →Proposal"), "/proposal/vertical": ("/results", "Part 3 →Results"),
                                         "/results/on-chain": ("/data", "Data →Data and citation"), "/pt/por-que/limites-da-rede": ("/pt/proposta", "Parte 2 →Proposta"),
                                         "/pt/resultados/registro-on-chain": ("/pt/dados", "Dados →Dados e citação"), "/results/grid": ("/results/library", "02 →Reference implementation")}.items():
            self.assertEqual([(a["href"], text) for a, text in self.pages[address].all("a", class_="next")], [(target, words)], address)

    def test_every_page_has_its_content(self):
        self.assertEqual(set(READY), set(PAIRS))

    def test_every_number_of_a_page_is_in_a_table(self):
        for address in self.ready:
            english = address if address in READY else next(english for english, portuguese in PAIRS.items() if portuguese == address)
            # A page of the example knows its own numbers and the ones of the map of the polygon, which all of them may draw. The opening of a part
            # tells the story of its pages, and knows the numbers of each.
            if english in ("/why", "/proposal"):
                known = set().union(*self.example.values())
            elif english == "/":
                # The home tells the example of the zoo and reads three numbers of the results.
                known = self.tables | self.example.get("home", set()) | self.example.get("polygon", set())
            elif english.startswith(("/why", "/proposal")):
                known = self.example.get(english.split("/")[-1].split("-")[0], set()) | self.example.get("polygon", set())
            else:
                known = self.tables
            self.assertEqual({number for number in self.numbers(address) if number not in known}, set(READY[english].split()), address)

    def test_the_two_languages_have_the_same_numbers(self):
        for english in READY:
            self.assertEqual(self.numbers(english), self.numbers(PAIRS[english]), english)

    def test_no_number_of_a_table_is_written_in_the_code(self):
        # A number in groups of three digits, in either language, or a percentage. A group of thousands never starts at 0: 0.895 m² is a decimal.
        written = re.compile(r"(?<![\w.#-])(?:[1-9]\d{0,2}(?:,\d{3})+|[1-9]\d{0,2}(?:\.\d{3})+|\d+\.\d+%|\d+,\d+%)(?![\w])")
        for folder in ("src/results", "src/why", "src/proposal", "src/kit", "src/home", "src/about"):
            for file in (self.copy.root / folder).rglob("*.*"):
                found = {number.rstrip("%") for number in written.findall(file.read_text(encoding="utf-8"))}
                self.assertEqual({number for number in found if not {number, swapped(number)} & NAMES}, set(), file.name)

    def test_the_scripts_do_not_carry_the_tables(self):
        # A number of the example that is also in a table, as the 2,500 m² of a cell of level 6, comes with the figure that draws it.
        long = {number for number in self.tables if len(re.sub(r"\D", "", number)) >= 4} - NAMES - set().union(*self.example.values())
        for script in (self.dist / "_astro").glob("*.js"):
            self.assertEqual({number for number in NUMBER.findall(script.read_text(encoding="utf-8")) if number in long and "," in number}, set(), script.name)

    def test_what_is_closed_is_already_in_the_page(self):
        """On paper and without scripts, a page has all its content; with them, the script of a section comes when it opens."""
        for address in self.ready:
            text = self.file(address).read_text(encoding="utf-8")
            bodies = [part.split('<div class="ex-more"')[0] for part in re.split(r'class="ex-more-body"[^>]*hidden[^>]*>', text)[1:]]
            self.assertEqual(len(bodies), len(self.pages[address].all("div", class_="ex-more")), address)
            for body in bodies:
                self.assertGreater(len(re.sub(r"<[^>]*>|\s+", "", body)), 80, address)
                self.assertNotIn('client="load"', body, address)
            self.assertEqual({a.get("media") for a, _ in self.pages[address].all("link", href="/open.css")}, {"print", None}, address)

    def test_an_opening_has_a_figure_for_each_step(self):
        """Its story moves with the scroll. On paper and without scripts, each step has a figure of its own, and all its words."""
        for address in ("/results", "/pt/resultados"):
            page = self.pages[address]
            steps = [a["id"] for a, _ in page.all("section") if a.get("id", "").startswith("step-")]
            self.assertEqual(steps, [f"step-{k}" for k in range(9)], address)
            self.assertEqual(len(page.all("div", class_="st-still")), len(steps), address)
            self.assertEqual([a["id"] for a, text in page.all("p", class_="st-about") if len(text) > 100], [f"requirement-{k}" for k in range(1, 8)], address)
            self.assertEqual({a.get("media", "")[:5] for a, _ in page.all("link", href="/still.css")}, {"print", ""}, address)


if __name__ == "__main__":
    unittest.main()
