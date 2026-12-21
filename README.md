# ITACaRT Web Lab

The site of the ITACaRT Web Lab: why, proposal and results of registering cadastral geometries on an immutable ledger with an equal-area
discrete global grid system. In English at the root and in Portuguese under `/pt`. By [Israel Nunes](https://github.com/ICartCWB).

Static HTML, built with Astro. Python generates the data during the build, with `itacart` 1.3.0; the scripts of the pages only draw.

> Under construction: the pages have their addresses, their navigation and their credits. The license of the content is still to be defined.

## Build

Node 22.23.4 or newer and Python 3.11 or newer. The setup installs in `.venv`, and in nothing else of the machine.

```
npm ci
npm run setup     # the Python of the build, in .venv
npm run build     # guards, data, pages, and the guards again, over the pages
npm test
```

`npm run dev` starts the site on this machine. A step that fails stops the ones after it.

## Before the first commit

```
git init -b main
git config core.hooksPath .githooks
git add -A
git update-index --chmod=+x .githooks/pre-commit
git commit -m "Site skeleton, public data and guards"
```

With `core.hooksPath`, every commit passes the guards. They check the index, that is, what would enter the history.

## What is where

| Folder | What it holds |
|---|---|
| `public-data/` | the public package: tables, dictionary, sets and manifest. Written by the export, never edited by hand |
| `datagen/` | reads the package, and only the package, and writes the numbers of the pages, each one linked to its file |
| `src/site/` | the site map and the texts of the frame of the pages, in the two languages |
| `src/styles/` | `tokens`, `components` and `results` come from the Design System; `structure`, `explore` and `why` are the rules of the other parts; `site` is what the site adds |
| `tools/` | the export, the guards, the conversion of the Design System, the steps of the build and the transport |
| `tests/` | the guards, the export, the numbers, the pages, the commit and the transport |

## The guards

`tools/guards.py` stops the build and the commit. It looks at the package, at the repository and at the built pages, for: files that are not
those of the manifest, restricted items one by one, totals that would give the value of a single restricted item, internal codes, addresses
other than the three contracts, keys and passwords, geometries, and wording. `tools/guards.json` has its lists. An image, a font or any other
file that the guards cannot read has to be declared there, with its sha256, its source and what it shows.

## The public package

```
python -I tools/export_public.py --frozen DIR --map MAP.json --out public-data
```

The rules of the export, table by table, are a private file: they are not in this repository. With `--check`, nothing is written, and the
package on disk has to be equal to the one the rules give.
