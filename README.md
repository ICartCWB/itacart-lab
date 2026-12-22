# ITACaRT Web Lab

The site of the ITACaRT Web Lab: why, proposal and results of registering cadastral geometries on an immutable ledger with an equal-area
discrete global grid system. In English at the root and in Portuguese under `/pt`. By [Israel Nunes](https://github.com/ICartCWB).

Static HTML, built with Astro. Python generates the data during the build, with `itacart` 1.3.0; the scripts of the pages only draw.

## Build

Node 22.23.4 or newer and Python 3.11 or newer. The setup installs in `.venv`, and in nothing else of the machine.

```
npm ci
npm run setup     # the Python of the build, in .venv
npm run build     # guards, data, pages, and the guards again, over the pages
npm test
```

`npm run dev` starts the site on this machine. A step that fails stops the ones after it.

## After cloning

```
git config core.hooksPath .githooks
```

Once in each copy of the repository. With it, every commit passes the guards. They check the index, that is, what would enter the history.

## What is where

| Folder | What it holds |
|---|---|
| `public-data/` | the public package: tables, dictionary, sets and manifest. Written by the export, never edited by hand |
| `datagen/` | reads the package, and only the package, and writes the numbers of the results, each one linked to its file |
| `datagen/example/` | the illustrative example: the seven vertices of the zoo, and what each page shows of them, computed with the library; and the land of the maps of the grid |
| `src/site/` | the site map, the texts of the frame of the pages, in the two languages, and the two helpers of the numbers: `numbers` reads one by its key, and `format` writes it in the language |
| `src/kit/` | the pieces that the pages share: choices, sections that open, “Go deeper”, drawings, tables, glossary, and the story that an opening tells with the scroll |
| `src/results/` | the pages of the results, one folder for each. `data` picks the numbers by key, during the build; each other file is a figure |
| `src/why/` | the pages of Why, one folder for each, and its opening. Each figure reads its own file of the example |
| `src/proposal/` | the pages of the Proposal, one folder for each, and its opening. Each figure reads its own file of the example too |
| `src/home/`, `src/about/` | the home, with the story of the zoo from seven coordinates to the ledger, and the page About |
| `src/assets/` | the only image: the reach of the cell over the world, drawn from the grid itself |
| `src/styles/` | `tokens`, `components` and `results` come from the Design System; `structure`, `explore` and `why` are the rules of the other parts; `site` is what the site adds |
| `tools/` | the export, the guards, the conversion of the Design System, the steps of the build and the transport |
| `tests/` | the guards, the export, the numbers, the example, the pages, the commit and the transport |

## The numbers

No result is written in the code. `datagen/numbers.csv` gives each number a key and the table it comes from; `n("…")` reads it during the
build, and a key that no table has stops the build. What a sentence says beyond its numbers is checked too, with `sure()`. The scripts of a
page receive only the numbers they draw. Two drawings read a file of their own, made in the build from a public table: the samples of the
world map, and the marks of the drawing of cost.

## The example

The home, Why and Proposal explain with one place, the Central Park Zoo, in New York. `datagen/example/zoo.csv` has its seven vertices, as published, and
is the only polygon here; `land.csv` is the land under the maps of the grid, from Natural Earth. Each module beside it computes in the build what one page shows, with `itacart` 1.3.0 and the libraries of
`requirements.in`, and writes it in `src/generated/example`; the scripts of the pages only draw it. `tests/test_example.py` keeps the sha256 of all
the values: they are the same on every machine.

## The state of a page

What the reader chooses is in the address, as in `/results/on-chain?limit=8&open=stages`, and so is the step of a story, as in
`/results#step-3`: a link, a reload and the other language show the same view. All the content is in the HTML. On paper and without scripts,
everything is open, and each step of a story has a figure of its own; so it is in a window too low for the figure and the steps.

## The address

The public address is written once, as `site`, in `astro.config.mjs`: the canonical address of each page, the link to the other language, the site map,
`robots.txt` and the card of a shared link read it. `tests/test_pages.py` and the deposit repeat it on purpose. Only the page of an address that does not
exist asks search engines to leave it out.

## The guards

`tools/guards.py` stops the build and the commit. It looks at the package, at the repository and at the built pages, for: files that are not
those of the manifest, restricted items one by one, totals that would give the value of a single restricted item, internal codes, addresses
other than the three contracts, keys and passwords, geometries, and wording. `tools/guards.json` has its lists. An image, a font or any other
file that the guards cannot read has to be declared there, with its sha256, its source and what it shows.

The example is declared there too. A page may show its coordinates, its cells and its hashes only as the generator wrote them, and the guards look
at what it wrote: each point has to be one of the declared vertices, and each cell has to be beside them. Any other geometry, cell or hash is
refused. The codes of the levels of the grid, such as those of an identifier, go in elements marked with `data-code`.

## The public package

```
python -I tools/export_public.py --frozen DIR --map MAP.json --out public-data
```

The rules of the export, table by table, are a private file: they are not in this repository. With `--check`, nothing is written, and the
package on disk has to be equal to the one the rules give.

## The deposit

```
python -I tools/deposit.py --out FILE.zip
```

Writes the zip for the repository of data: `public-data/`, byte by byte, with a README, a citation file and the fields of the form. Its version, its date
and its DOI are in `src/site/deposit.json`, which the footer and the page of data read too. While the DOI is `null`, the pages say “[reserved]”.

## License

The code is under the MIT license, in `LICENSE`. The texts and the figures of the site and the tables of `public-data/` are under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). What comes from others keeps its own terms: ITACaRT, the grid and its library, is
© ITA and IEAv, BSD 3-Clause; the fonts are under the SIL Open Font License; the icons are of Lucide, ISC; the outlines of the land and of the countries are of
Natural Earth, in the public domain; and the geometry of the zoo is © OpenStreetMap contributors, ODbL.
