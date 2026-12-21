# ITACaRT Web Lab: public data

Results behind the ITACaRT Web Lab, by Israel Nunes (https://github.com/ICartCWB). The site and the deposit read this same package.

Every table is a CSV file in UTF-8. The numbers are written exactly as in the frozen results, with a comma for thousands and a point for decimals; nothing was computed again. `dictionary.json` describes every table and column, `sets.json` holds the date, the manifest and the software versions of each frozen set, and `manifest.json` gives the sha256 of every file and of the frozen file it comes from.

Resolution (Res) is the level of the grid, from 1 (10 km) to 13 (1 cm). A dash means that the measure does not apply.

Visibility: land parcels of restricted visibility appear only in aggregates, never as a row, a point or a map. Rows by item are only of public aerodromes, public protection plans and synthetic items. In some tables the total holds one item that is in no set shown: there, the sums and the extremes of the sets read “withheld”, whatever their values, so that nothing about that item can be worked out.

License: Creative Commons Attribution 4.0 International (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/.

## Sets

| Set | Folder | Frozen on | Files | Manifest (sha256) |
|---|---|---|---:|---|
| Grid, conformance and geodesics | `grid-conformance-geodesics/` | 2026-11-22 | 114 | `ac2cd4d2ffc1f6f0042f9a2193ef4d29522c428758be654170f7bed61f9b3e0a` |
| Token count in three library versions | `token-count-three-versions/` | 2026-12-16 | 74 | `ae563532c6b8260a11d1fa3683c852f88bc9227c5dd5d34a9468aa778d467eff` |
| Base at 500 m: counts, binary representation and registration | `base-500m/` | 2026-12-16 | 245 | `8e443863b2ab8bdeb0edcff1cf63546d7a97009c82d1ccd67a1bf94c53e31ae7` |
| Reproduction with version 1.3.0 | `reproduction-1-3-0/` | 2026-12-19 | 126 | `cc807ea61d5588edfbfc57e3478e4d807276011fd2faa7baa23ea27e63c0a403` |
| Cell geometry beside other grids | `cell-geometry-other-grids/` | 2026-12-18 | 49 | `bdbdc51a540833381f3cc18a9e948610286fcec39c5ea023c4029508ed7808ec` |
| Area comparison with other grids | `area-comparison-other-grids/` | 2026-12-19 | 48 | `63d0487c54467afc392fc8b81bbce946be22ffe56997162b59f362e95342d0ff` |
| Pairs of about the same cell size, for the times | `same-size-pairs-times/` | 2026-12-19 | 17 | `b17e14c8c19817514239b9139e9e85af923f4e1c15e8f68cc5eb6d8f31b05ec1` |
| Blocked experiment at the same cell size | `blocked-experiment/` | 2026-12-19 | 24 | `1631fd7bc0d61db9faf80690cdc6e9b41de23cde67f42a8d31fecaa0bc6cfbfb` |
| Times at the same cell size | `times-same-cell-size/` | 2026-12-20 | 12 | `01e6646b5e376c1282f1eaa7e076914ca7866118cec1e43154658f9775e98da6` |

The number of files is that of the frozen set; this package holds only the tables the site reads.

## Grid, conformance and geodesics

Geometry of the cells of the grid, the self-assessment of the library checked against measurements, and its geodesics against an independent library.

### cell-angle-relation

**Base angle of the cell against the relation cot θ = 1 − |λ·sin φ|, by resolution.** One row: one resolution of the grid.

Angle: the base angle of the parallelogram on the ellipsoid, at the anchor of the cell, between the parallel and the side that the shear displaces. Relation: θ = arccot(1 − u), with u = |λ·sin φ| and λ and φ of the anchor in radians. Cells: the parallelograms that hold 405 points (400 random points with a fixed seed, within 85° of the equator, in the four quadrants, and five reference points), at every resolution. The relation is of first order in the side of the cell, so what is left falls with the side until it meets the rounding of the angle at resolution 13. Signed form: the same relation without the absolute value; it holds only where λ·sin φ ≥ 0.

Columns: Res; Nominal side; Cells sampled; Max |angle - relation| (deg); Median (deg); Signed form where lon sin(lat) >= 0: max (deg); Signed form where lon sin(lat) < 0: max (deg).

### cell-area-by-level

**Area of the equal-area cells on the ellipsoid against the nominal area, by resolution.** One row: one resolution of the grid.

Cells that hold the sample points (11 latitudes, from 0.05° to 89°, by 5 longitudes by 4 quadrants, the column of the prime meridian and two points of the extension zones): parallelograms and prime-meridian triangles, the two equal-area families. Measured apart from the library: corners taken to the parallels plane with PROJ, sides cut into segments of at most 10 m on that plane, points taken back, area on the ellipsoid with GeographicLib and, as a second measure, the planar area in a Lambert azimuthal equal-area projection (LAEA) centered on the cell. The polygon area of GeographicLib has an absolute floor of a few times 10⁻⁵ m², so from resolution 7 down its relative deviation measures that floor, not the cell. Last column: the projection of PROJ against the plane of the library, at the corners.

Columns: Res; Nominal side; Cells sampled; of which triangles; Effective / nominal - 1 (package); GeographicLib: max rel. deviation; GeographicLib: max abs. deviation (m2); LAEA: max rel. deviation; Max corner offset, PROJ x package (nm).

### cell-shape-extremes

**Extremes of the reach and of the base angle at resolution 13, for parallelograms.** One row: one extreme of one measure.

Over the one-degree lattice of the globe and three searches: the square cells (u = 1), the polar rows beside the antimeridian and the far edge of the Chukotka extension zone. Reach: from the center of the cell to its farthest corner, on the ellipsoid. Longitudes past 180° belong to the extension zones.

Columns: Metric; Extreme; Value; Found in; Lon (deg); Lat (deg); Quadrant; Extension zone.

### cell-reference-points

**Base angle and reach of the cell at reference points.** One row: one public place or grid position.

Reach: the geodesic distance on WGS84 from the center of the cell to its farthest corner. Independent reach: the center on the plane taken back with PROJ, distances with GeographicLib. First-order law: l·max(√(1 + u²)/2, √((1 − u/2)² + 1/4)), with u = |λ·sin φ| at the center and l the side. Greenwich: the Royal Observatory, 0.0015° west of the prime meridian; at resolution 1 it lies in the prime-meridian triangle.

Columns: Point; Lon (deg); Lat (deg); Family at Res 13; Angle at Res 13 (deg); Relation (deg); Reach at Res 13 (cm); First-order law (cm); Reach / side, Res 1; Reach / side, Res 7; Reach / side, Res 13; |Independent - library| at Res 13 (m).

### conformance-declared-vs-measured

**What the library declares about its conformance, checked against measurements.** One row: one claim of the self-assessment.

Declared: the justifications in the self-assessment of the library (itacart.conformance(), version 1.2.0) for the requirements of OGC Topic 21. Measured: the cells sampled for the table cell-area-by-level, the nominal areas of the installed package and one live call. A check of the self-assessment, not a conformance test.

Columns: Requirement; Claim; Declared; Measured; Source; Agrees.

### geodesic-accuracy

**Vincenty solutions of itacart against GeographicLib, on WGS84.** One row: one family of point pairs.

Pairs drawn with a fixed seed: short (1 cm to 1 km), long (100 km to 15,000 km), high latitude (80° to 89.99°, 1 m to 1,000 km), across the antimeridian (1 m to 500 km) and near-antipodal (0.0001° to 1° from the antipode). Inverse: distance, and the error of the first azimuth turned into an offset at the far end. Direct: the position reached with the azimuth and the distance of GeographicLib. Vincenty's iteration may not converge near the antipode; there itacart raises an error instead of returning a value, and the errors are over the pairs that converged.

Columns: Pairs; Count; Inverse converged; Distance (m); Inverse: max |distance error| (m); Inverse: max relative error; Inverse: max azimuth error x distance (m); Direct: max position error (m).

### cell-reach-map

**Base angle and reach of the level-13 cell over the globe, on a one-degree lattice.** One row: one position of the lattice.

One cell of resolution 13 at the center of each one-degree bin. Reach: from the center of the cell to its farthest corner, on the ellipsoid.

Columns: Lon (deg); Lat (deg); Quadrant; Family; Extension zone; Base angle (deg); Reach (cm).

## Token count in three library versions

The token count in versions 1.2.0, 1.2.1 and 1.2.2 of the library, over the same blobs. Kept as history: the results of the site are of version 1.3.0.

### grid-geodesy-rerun-1-2-2

**Results on the grid, the conformance and the geodesics, run again with itacart 1.2.2.** One row: one result file.

Each result produced with version 1.2.0 was produced again with 1.2.2 and compared byte by byte.

Columns: Result; sha256, first run; sha256, run again; Equal; itacart; Platform.

### test-circle-count

**Test circle: the count of itacart by version and platform.** One row: one version on one platform.

The circle: 1,000 vertices on the centers of cells of resolution 13 near 47° W, 22° S, with a radius of 15,000 cells; exact half-open count 706,758,480. The circle was also cut in two along a row of cells and along an oblique line, and its vertices moved by one unit in the last place.

Columns: System; itacart; Count; Count - exact; Cut along a row: parts - whole; Oblique cut: parts - whole; Change after +-1 ulp; Source.

### count-history

**Token counts that each change of version moved, over the catalog.** One row: one change of version.

Cells of 1 cm² at resolution 13, counted from the same blobs. Version 1.2.0 as counted on Linux: its count depended on the platform. Versions 1.2.1 and 1.2.2 give the same number on Linux and on Windows.

Columns: Change of version; Items; Count changed; Sum of changes (cells); Smallest to largest change (cells).

### count-by-library-version

**The token count at resolution 13 in three versions of the library.** One row: one property of the count.

The last row compares each version with an exact count in whole numbers, over the 413 areal items of the base.

Columns: Property; 1.2.0; 1.2.1; 1.2.2.

## Base at 500 m: counts, binary representation and registration

The experimental base, with a densification step of 500 m: token counts, the binary representation of the geometries and their registration on a local chain and on the Fuji test network.

### fuji-block-gas-limit

**Gas limit of the blocks of the Fuji test network.** One row: one block.

Read on 2026-12-16, over 20 blocks in a row: the limit was 32,000,000 in all of them. Timestamps in seconds since 1970, UTC.

Columns: Block; Timestamp; Gas limit; Gas used; Base fee (wei).

### fuji-audit

**Audit of every Fuji record, recomputed from the bytes read from the network.** One row: one check.

The contract checks neither the declared count nor the densification step: the client refuses another step before it sends anything, and the audit would find a wrong count.

Columns: Check; Windows, as read from Fuji; Linux, from the same bytes.

### fuji-deployment

**Contracts of the registry on Fuji (chain id 43113), with a densification step of 500 m.** One row: one contract.

The code read from the network is the one of the compiled artifacts.

Columns: Contract; Address; Block; Gas; Runtime (bytes); Transaction (tx hash).

### fuji-fractionation

**Fractionation on Fuji: four public or synthetic property records.** One row: one property record.

One token is 1 cm². SBMT and SBGR are the land parcels of two aerodromes shared with civil aviation, of public visibility.

Columns: Item; Visibility; Tokens minted; Count conserved; One more token; Transfer of the title; Moved to a second account.

### fuji-gas-parity

**Every transaction of the Fuji run against its replay on a local chain (Anvil).** One row: one kind of transaction.

Two rules of the C-Chain are applied to the replay before comparing. It gives nothing back for the storage a transaction clears, which shows in the closing of the two registrations in stages. And it charges the greater of the gas used and half of the gas limit, which shows in the transactions sent to be refused, with a fixed limit.

Columns: Transactions; Number; Input equal; Gas equal; Gas on Fuji; Gas on Anvil; Refund on Anvil.

### fuji-registered-sets

**The public base on Fuji, by set.** One row: one set of records.

Public and synthetic items only. In the contours registered in stages, gas is the sum of their transactions.

Columns: Set; Entries; Registered; Repetitions refused; Bytes; Median gas; Gas.

### fuji-staged-registrations

**Contours registered in stages on Fuji.** One row: one transaction.

Two synthetic contours too large for one transaction. Of a block: the gas of the stage over the block gas limit.

Columns: Contour; Visibility; Stage; Input (bytes); Gas; Of a block; Block; Transaction (tx hash).

### densification-threshold

**The densification step: offset of the straight edge, size and gas.** One row: one measure.

Offset: the distance from the geodesic to the straight edge of the grid plane between two consecutive vertices. Brazil: pieces as long as the step, at every degree of the box from 33.8° S to 5.3° N and from 74.0° W to 34.7° W, in every direction. Gas: the same contracts and accounts with the three steps, on a local chain.

Columns: Measure; 1 km; 500 m; 300 m.

### token-recount

**The base counted again with itacart 1.2.2.** One row: one check.

Each item goes from its source through the pipeline, without cache. Reference: the half-open count of the polygon of cells in whole numbers, written apart from the library.

Columns: Check; Linux; Windows.

### registration-checks

**Checks of the registrations on a local chain (Anvil).** One row: one check.

Names such as RecordAlreadyExists are the errors of the contract.

Columns: Check; Expected; Observed; Passed.

### gas-models

**Gas of a registration by the size of the blob, fitted by least squares.** One row: one model over one group of records.

Base at 500 m, 430 registrations on a local chain (Anvil).

Columns: Records; Model; n; Fixed part; Per byte; Per vertex; R2; Mean relative error; Leave-one-out.

### gas-by-part

**Where the gas of a registration goes, in mean shares.** One row: one group of records.

Other: the storage of the record, the title, the checks, the hashing and the admissibility module.

Columns: Group; n; Median gas; Intrinsic and calldata; Validation; Writing of the blob; Log; Other; Validation, median; Writing, median.

### vertex-ladder

**Contours of the same shape with more vertices: the count on two platforms and the registration.** One row: one synthetic contour.

Perimeter of 10 km, block gas limit of 32,000,000. The client registers in one transaction while the contour fits, and in stages from there on. Every record was read back and audited. Gas as the C-Chain charges it.

Columns: Vertices; Visibility; Bytes; Tokens, Linux; Tokens, Windows; Registration; Transactions; Gas; Gas per vertex.

### block-gas-limits

**Block gas limits: land parcels that fit and the largest contour of one transaction.** One row: one block gas limit.

Contours of the synthetic family with 10 km of perimeter, in one transaction; larger ones are registered in stages (table staged-registration). Size limit of one transaction: 24,575 bytes. The limit marked Fuji is the one read from the network; the others are scenarios.

Columns: Block gas limit; Land parcels that fit; with a margin of 25%; Largest contour (vertices); What binds.

### catalog-registrations

**Registrations of the base on a local chain (Anvil).** One row: one category of record.

430 of the 436 items; the other 6 repeat the geometry, type and subtype of an earlier one and are refused. Storage: inline below 96 bytes.

Columns: Category; Records; Polygons; Lines; Points; Inline storage; SSTORE2; Median gas; Largest gas.

### staged-registration

**Registration in stages, with the block gas limit of Fuji (32,000,000).** One row: one synthetic contour.

Each part takes what half of a block holds. Gas as the C-Chain charges it: closing the session clears storage, and the 4,800 gas per slot that Anvil gives back, as Ethereum does, is not given back there. Gas of one transaction: measured on a chain whose block holds it; above 24,575 bytes the contract takes no single transaction. Every record was read back whole and passed the audit of its hash, identifier and count.

Columns: Case; Visibility; Vertices; Bytes; In one transaction; Gas of one transaction; Transactions; Gas: opening; Gas: parts; Gas: closing; Gas: total; Increase; Largest stage, of a block.

### storage-path

**The same bytes written inline and through SSTORE2, in gas.** One row: one size of blob.

Each write in fresh storage. Inline storage takes one slot of 32 bytes at a time, so its cost grows in steps. The contract changes path at 96 bytes.

Columns: Bytes; Inline; SSTORE2; SSTORE2 - inline; Cheaper.

### vertical-data-gas

**Additional gas of the vertical data, median by group.** One row: one group of records.

Public protection plans and synthetic items only. Declared: heights given by the source of the plan.

Columns: Category; Modality; Values; Records; Vertical bytes; Gas without; Additional.

### size-by-design

**Size of the blob in controlled designs of synthetic contours.** One row: one synthetic contour of one design.

Vertices: the same contour of 10 km with 8 to 4,096 vertices. Scale: 256 vertices, perimeter from 100 m to 300 km. Spacing: 256 vertices, 10 km, even and lognormal spacing. Latitude: 256 vertices at latitudes from 0.04° to 80° S. Encoded at resolution 13 without densification, so that number of vertices, scale and spacing act alone; the last two columns use the profile of the application, with a densification step of 500 m. Predicted bytes: the formula calibrated on synthetic data.

Columns: Design; Item; Visibility; Vertices; Perimeter (km); Median spacing (m); SD log2 spacing; Bytes; Bits/vertex; Predicted bytes; Prediction error; Vertices at 500 m; Bytes at 500 m.

### size-law

**Bits against the spacing d between vertices: a + b·log2(d / 1 cm).** One row: one fit.

The refinement fields cost 7 bits per decade of cell side (2 + 5), that is 2.107 bits per doubling; the slopes measured stay close to it. Spacing in the grid: the length of (dX + dY, dY) on the sinusoidal plane, mirrored to the quadrant, between the centers of consecutive cells. Circles: 126, with 8 to 512 vertices and spacing from 2 cm to 1 km. R2 per delta is lower because the bits of each delta depend on where the pair falls relative to the borders of the cells.

Columns: Fit; Data; a (bits); b (bits per doubling of d); R2.

### size-regression

**Bytes of the real data against the number of vertices, alone and with their spacing.** One row: the real data.

Least squares over the 377 real polygons: bytes = c0 + c1·N, and bytes = c0 + c1·N + c2·S, with N the number of vertices and S the sum of log2(dᵢ / 1 cm) over the spacings between consecutive vertices, on the ground or, in S_grid, in the grid. CV: cross-validation in five parts, with a fixed seed. MAPE: mean absolute percentage error. The coefficients are of N + S.

Columns: Scope; n; R2 (N only); CV MAPE (N only); c0 (B); c1 (B/vertex); c2 (B per log2 unit); R2 (N + S); RMSE (B); CV MAPE (N + S); CV p95 APE (N + S); R2 (N + S_grid); CV MAPE (N + S_grid).

### size-position-fit

**What explains the size across positions.** One row: one model.

Means of five offsets at 28 positions. The spacing on the ground is the same everywhere, so it cannot explain the differences; the spacing in the grid carries the shape of the cell.

Columns: Model; Data; Slope; R2.

### size-by-position

**Size of the same contour at 4 longitudes and 7 latitudes.** One row: one position.

A synthetic contour of 256 vertices and 10 km, southwest quadrant, with five small offsets per position to average the alignment. Cell base angle and reach at the position.

Columns: Longitude; Latitude; Cell base angle (deg); Cell reach (cm); Mean bytes (5 offsets); SD bytes; Bits/delta; log2 grid - log2 ground spacing; Bytes vs equator; Error, ground-spacing formula; Error, grid-spacing formula.

### size-prediction-error

**Size of the blob predicted before encoding, against the measured size.** One row: one formula over one scope.

Formula: bytes = ⌈(72 + 16·C + 89·P + Σᵢ clamp(a + b·log2(dᵢ / 1 cm), 9, 69)) / 8⌉, with C components, P parts and dᵢ the spacings of the densified sequence, in the grid or on the ground. The coefficients are calibrated on synthetic data only; the real data are a validation set. APE: absolute percentage error; MAPE: its mean. The real data include one item that is not shown as a set of its own: the sums and the extremes of the other sets read “withheld”, whatever their values, so that nothing about it can be worked out.

Columns: Coefficients; Scope; n; MAPE; Median APE; p95 APE; Max APE; Within 5%; Within 10%; Error of the total.

### size-by-threshold

**Densification step from 100 m to 5 km, as ratios to 500 m.** One row: one densification step.

Every item of the catalog with edges (431 polygons and lines). N: number of vertices. Most land parcels have no edge longer than 100 m, so the step changes only the large items.

Columns: max_segment_m (m); Items; Items with other N; Median N ratio; Min N ratio; Max N ratio; p90 bytes ratio; Max bytes ratio; Total bytes ratio.

### format-sizes

**Size of the same geometries in usual formats, in multiples of the GeometryBlob.** One row: one set of items.

Totals over each set. The same densified sequence of vertices in every format, except “WKB (legal vertices)”. TWKB is only a size reference at the same precision (10⁻⁷ degree): a transport format, not an identity. TreeBlob: the set of vertices derived off chain, not an identity. dp: decimal places. The real data include one item that is not shown as a set of its own: the sums and the extremes of the other sets read “withheld”, whatever their values, so that nothing about it can be worked out.

Columns: Dataset; Items; GeometryBlob (bytes); TWKB p7; WKB (legal vertices); WKB (same vertices); GeoJSON (full precision); GeoJSON 7 dp; GeoJSON 7 dp gzip; Index text; Index text gzip; TreeBlob.

### size-by-level

**The real data encoded at three resolutions.** One row: one resolution of the grid.

Resolution 9: cells of 1 m²; 11: 100 cm²; 13: 1 cm². Properties are registered at resolution 13; the coarser ones show the trade between size and fidelity.

Columns: Resolution; Items; Vertices; Bytes; x Res 13; Median bits/vertex; Max displacement (cm).

### canonicalization-checks

**One blob in every test: spellings, random geometries and a fresh interpreter.** One row: one family of objects.

Spellings of each object: starting vertex of every ring, direction, order of the parts and direction of the lines. Round trip: the blob decoded and encoded again gives the same bytes. Random geometries with a fixed seed, in the four quadrants. Refused: polygons the ingestion does not accept.

Columns: Family; Objects; Encodings; Objects with more than one blob; Round-trip failures; Refused inputs; Refusals by class/stage.

### vertex-fidelity

**How far the vertices move when they become cells.** One row: one set of items.

Displacement: from each vertex to the center of its cell of resolution 13, on the ellipsoid. Reach: from the center of the cell to its farthest corner. Hausdorff: the largest distance between the two outlines. Area error: the canonical geometry against the densified original, geodesic areas. Edge model: the edges read as straight lines in longitude and latitude against geodesics. Five items repaired at the source are left out. The real data include one item that is not shown as a set of its own: the sums and the extremes of the other sets read “withheld”, whatever their values, so that nothing about it can be worked out. Kept are the extremes that are of the cell itself: its reach, and the displacement as a share of it.

Columns: Scope; Items; Mean displacement (cm); Max p95 displacement (cm); Max displacement (cm); Reach of the vertex cells (cm); Mean displacement / own reach; Max displacement / own reach; Max Hausdorff (cm); Median |area error| (ppm); Edge model: median |ppm|; Edge model: max |ppm|.

### vertex-fidelity-by-position

**Displacement against the reach of the vertex's own cell, by position.** One row: one position.

The same contour and positions as the table size-by-position. Reach: from about 0.71 cm where the cell is square to about 1.46 cm at 160° W, 80° S. No displacement passes the reach of its own cell.

Columns: Longitude; Latitude; Cell base angle (deg); Reach at the position (cm); Reach of the vertex cells (cm); Mean displacement (cm); Max displacement (cm); Mean displacement / own reach; Max displacement / own reach.

### tokens-vs-geodesic-area

**Tokens against the geodesic area of the legal polygon, median absolute difference in ppm.** One row: one set of items.

Area: GeographicLib, geodesic edges between the points of the densified polygon. The three parts are those with a step of 500 m; they add up item by item, and medians of absolute values do not add up. Items repaired at the source are left out. The real data include one item that is not shown as a set of its own: the sums and the extremes of the other sets read “withheld”, whatever their values, so that nothing about it can be worked out.

Columns: Scope; Polygons; Densified at 1 km; Densified at 500 m; 500 m, largest; of which: vertices at cell centers; of which: edges straight on the plane; of which: centers on the outline.

### neighbor-code-savings

**A shorter code for vertices that cross into a neighboring cell of resolution 1, simulated.** One row: one set of items.

The code replaces the 23 bits of the cell of resolution 1 of a vertex that shares no level with the previous one by a direction of 3 bits: 20 bits less per crossing into a neighboring cell. The format of the blob does not change: this is an estimate. Gap: how much larger the blob is than integer differences packed in bits. The real data include one item that is not shown as a set of its own: the sums and the extremes of the other sets read “withheld”, whatever their values, so that nothing about it can be worked out.

Columns: Dataset; Items; Vertices crossing Res 1; Into a neighboring Res 1 cell; Bytes (blob); Bytes with the code; Gain; Gap to integer deltas (bit-packed).

### quantization-by-compression

**Quantization by compression, over the same canonical sequence of vertices.** One row: one quantization with one encoding.

Real data: 377 polygonal items of the base; circles: 126, with spacing from 2 cm to 1 km. Every representation carries the same header and structure bits, those of the GeometryBlob. Compactness comes from compression (the three compressed rows); the full index has the size of the fixed integer pair.

Columns: Quantization; Encoding; Real data: bytes; Real data: x integer fixed; Real data: median bits/vertex; Circles: bytes; Circles: x integer fixed; Circles: median bits/vertex.

### area-unit-by-latitude

**Cells and integer lattice points in squares of 10 m by 10 m, by latitude.** One row: one latitude.

Geodesic squares from the equator to 60° S. The grid gives one cell per cm² at every latitude; the density of the integer lattice of 10⁻⁷ degree depends on the latitude.

Columns: Latitude (deg); Area (cm2); Res 13 cells counted; Cells per cm2; 1e-7 deg lattice points; Points per cm2.

### grid-contribution-by-dataset

**Total bytes by representation and set.** One row: one set of items.

The two ratios compare the GeometryBlob with integer differences, packed in bits and in the style of TWKB. The real data include one item that is not shown as a set of its own: the sums and the extremes of the other sets read “withheld”, whatever their values, so that nothing about it can be worked out.

Columns: Dataset; Items; Integer fixed; Full index; Integer deltas (bit-packed); Integer deltas (TWKB style); GeometryBlob; Blob vs bit-packed; Blob vs TWKB style.

### canonicalization-integers-vs-cells

**Distinct encodings of 20 spellings of the same object, for integer coordinates and for cells.** One row: one object, or the restricted objects together.

23 objects, each written in 20 spellings: random starting vertex of every ring, random direction and order of the polygons. Raw: as written. Canonicalized: direction fixed, least rotation, polygons sorted. One canonical spelling comes from canonicalization and holds alike for integers and cells; raw counts below 20 are spellings that coincide by chance. SBMT and SBCG: aerodromes; HI, CON and HE: the inner horizontal, conical and outer horizontal surfaces of their protection plans. The restricted objects appear only together, as a range.

Columns: Item; Objects; Visibility; Type; Spellings; Cells, raw; Cells, canonicalized; Integers, raw; Integers, canonicalized.

### fidelity-integers-vs-cells

**Fidelity of the two quantizations, over every densified vertex.** One row: one set of items.

Displacement: the geodesic distance from each vertex to the center of its cell, or to its point in the integer lattice of 10⁻⁷ degree. Reach: from the center of the cell to its farthest corner. Both give centimetric positional precision. The real data include one item that is not shown as a set of its own: the sums and the extremes of the other sets read “withheld”, whatever their values, so that nothing about it can be worked out. Kept are the extremes that are of the cell itself: its reach, and the displacement as a share of it.

Columns: Scope; Items; Cell: mean displacement (cm); Cell: max (cm); Cell reach, max (cm); Max displacement / reach; Integer: mean (cm); Integer: max (cm); Cell: median |area error| (ppm); Integer: median |area error| (ppm).

### hierarchy-areas

**Area of a level of the hierarchy by latitude, in m².** One row: one level of one hierarchy.

itacart cell: the effective area of the cell at longitude 46.6° W, at each resolution. Integer prefix box: a box of 10⁻ᵏ degree, the one that dropping decimals of the coordinates defines.

Columns: Kind; Level (resolution or decimals); 0 deg; -23.5 deg; -45 deg; -60 deg; Max / min.

### hierarchy-prefixes

**The prefix of the index at every level is the cell that contains the vertex.** One row: the real data.

Up to 100 densified vertices per item: the ancestor of the cell of resolution 13 against the cell of the same vertex at each of the levels 1 to 12.

Columns: Dataset; Items; Vertices tested; Level checks (1 to 12); Mismatches.

## Reproduction with version 1.3.0

The results that depend on the library, produced again with version 1.3.0, and the times measured with it.

### test-circle-count-1-3-0

**The test circle of the count and its cuts, with itacart 1.3.0.** One row: one platform.

The same circle as in the table test-circle-count.

Columns: Platform; Cells (library); Exact half-open count; Row cut, parts minus whole; Oblique cut, parts minus whole; Change with +-1 ulp; Equal to 1.2.2.

### requirement-17-self-assessment

**Requirement 17 in the self-assessment of the library.** One row: one version of the library.

OGC Topic 21, requirement 17: queries on the relations between zones over the whole domain. Of the 24 requirements, 24 keep conformant and coverage and 23 keep the justification word for word. The justifications are quoted from the library.

Columns: Version; Conformant; Coverage; Justification.

### fuji-audit-1-3-0

**Audit of the Fuji records with itacart 1.3.0, from the bytes read from the network.** One row: one check.

No new transaction: the bytes are those read in the first audit.

Columns: Check; Linux; Windows.

### identity-1-2-2-vs-1-3-0

**The 436 items of the base: itacart 1.2.2 against 1.3.0.** One row: one field of the record.

Each item encoded from its source with the pipeline of the application, with a densification step of 500 m.

Columns: Field; Equal in the two versions; Equal to the base frozen at 500 m.

### pipeline-times

**Time of the pipeline without the token count, by set.** One row: one set of items.

One process, itacart 1.3.0, Linux; medians per item of 5 runs. Pipeline: ingestion, admissibility, densification, cells and encoding. The real data include one item that is not shown as a set of its own: the sums and the extremes of the other sets read “withheld”, whatever their values, so that nothing about it can be worked out.

Columns: Dataset; Items; Median vertices; Pipeline (ms); Ingest (ms); Densify + cells + encode (ms); Decode (ms); Rebuild geometry (ms); TreeBlob (ms); Validate (ms); Pipeline total (s); Encode per vertex (us).

### token-recount-1-3-0

**The base counted again with itacart 1.3.0.** One row: one check.

Each item goes from its source through the pipeline, without cache. Reference: the half-open count of the polygon of cells in whole numbers, written apart from the library.

Columns: Check; Linux; Windows.

### rerun-1-3-0

**Results run again with itacart 1.3.0 against the frozen files.** One row: one group of results.

The two files that differ hold the self-assessment of the library: only the justification of requirement 17 changed (table requirement-17-self-assessment), and every status is the same.

Columns: Results; Files; Equal (sha256); Different; Times, not compared.

### count-times

**Time to process and to count one land parcel (Windows, milliseconds).** One row: one public land parcel.

itacart 1.3.0; median of 3 runs after 1 warm-up, without cache, each run of several calls. The application counts from the blob. Times are compared only at the same number of processes; on a polygon of cells, the library counts in one process whatever the number asked. SBMT and SBGR: aerodromes shared with civil aviation, of public visibility.

Columns: Item; Visibility; Perimeter (km); Pipeline without the count; Count from the blob; Count from the geometry, 1 process; Count from the geometry, 8 processes; Count from the geometry, 16 processes.

## Cell geometry beside other grids

Geometry of the cells of ITACaRT, H3, S2 and rHEALPix with the protocol of dggs-bench (Juhász, 2026, preprint), for cells of about 1 km².

### cell-geometry-four-grids

**Geometry of cells of about 1 km², one million points spread evenly on the globe.** One row: one grid.

ITACaRT: 89 of the 1,000,000 cells absorb the strip left at the antimeridian or close a pole, and hold the whole spread of its areas; the other 999,911 have 1 km² within 1 ppm. Compactness (zone standardized compactness, ZSC): perimeter of the equal-area spherical cap over the perimeter of the cell (1 is a circle). Angular deviation: standard deviation of the corner angles of a cell. ISEA4H: values of the article on the benchmark (Juhász, 2026, preprint), not measured here.

Columns: Grid; Res.; Mean area (km²); Normalized area, std; Normalized area, min; Normalized area, max; Compactness (ZSC), mean; Compactness (ZSC), std; Compactness (ZSC), min; Compactness (ZSC), max; Angular deviation (°), mean; Angular deviation (°), std; Angular deviation (°), max.

## Area comparison with other grids

32 polygons, from whole countries to lots of 12 m², covered by four grids: the area each library gives and the time to get it.

### area-error-finest-level

**The count of ITACaRT at resolution 13 against the geodesic area, in m².** One row: one polygon.

ITACaRT count: number of cells of 1 cm² less the geodesic area of the polygon. Against the registered polygon: the same count against the area of the polygon whose vertices are the centers of their cells. Refused: the library refuses Australia, because its test of the domain takes one box around all the vertices. Times on one machine (AMD Ryzen 7 7800X3D, Windows, Python 3.12.16), one process, one session, the grids taken in turn; median of three runs below 60 s. They compare implementations, not grids.

Columns: Polygon; Class; Geodesic area (m²); ITACaRT count, res. 13 (m²); Against the registered polygon (m²); Count time (ms).

### area-error-by-class

**Area error and time by class of polygon and grid.** One row: one grid over one class of polygons.

Area error: area of the cells less the geodesic area, over the geodesic area. The count of ITACaRT appears twice: at the resolutions where it has from 10³ to 3 × 10⁵ cells, the range of the grids that list their cells, and at resolution 13 (1 cm²), which only the count reaches and which is not compared with the other grids. Times on one machine (AMD Ryzen 7 7800X3D, Windows, Python 3.12.16), one process, one session, the grids taken in turn; median of three runs below 60 s. They compare implementations, not grids.

Columns: Class; Grid; Coverings; Resolutions; Number of cells; Median |error| (ppm); |Error| (ppm); Median time (s); Time (s).

### exact-count-pick

**The count at resolution 13 is Pick's theorem on the registered polygon, to the cell.** One row: one polygon.

The registered polygon has its vertices on the centers of cells of 1 cm², so its area, the lattice points on its outline (B) and the points of the outline that the half-open rule takes are integers. Pick's theorem gives the count from them without counting; the column of the difference shows it equal to the count of itacart. The count differs from the area of the registered polygon only by the half cell of each center that lies on the outline, at most B/2 + χ cells (χ: parts less holes). At every resolution, |count × cell − area| ≤ r × L, with r the reach of the cell on the plane and L the perimeter.

Columns: Polygon; Class; Vertices; Lattice points on the outline (B); On east-west edges (%); Count − Pick and the rule (cells); Count − registered area (cm²); Pick bound, B/2 + χ (cm²); Radius × perimeter, res. 13 (m²); Largest |count − registered| ÷ (radius × perimeter), res. 1–13.

### coverings

**Every covering and count: cells, area error and time.** One row: one grid at one resolution over one polygon.

32 polygons: countries and islands of Natural Earth 5.1.1 and six synthetic lots, densified along the geodesic at 500 m. Area error: (area of the cells − geodesic area) / geodesic area, signed, in ppm. The area of the cells is the one each library gives: number of cells × area of a cell in ITACaRT and rHEALPix, on the ellipsoid; the sum of the areas of the cells in H3 and S2, on their sphere, timed apart (Area sum). Floor: the smallest error the reference can tell apart. The count of ITACaRT reads the polygon with every vertex at the center of its cell of 1 cm². Times on one machine (AMD Ryzen 7 7800X3D, Windows, Python 3.12.16), one process, one session, the grids taken in turn; median of three runs below 60 s. They compare implementations, not grids.

Columns: Class; Polygon; Grid; Resolution; Cell area (m²); Number of cells; Area error (ppm); Floor (ppm); Time (s); Area sum (s); F1 (%).

### grid-limitations

**What each grid could not do, or did at a cost, in this comparison.** One row: one fact about one grid.

The same kind of fact for every grid. The times are those of the table coverings.

Columns: Grid; Where; Measured.

### grid-properties

**ITACaRT and rHEALPix, property by property.** One row: one property.

Each row comes from the code of the libraries or from a measurement.

Columns: Property; ITACaRT; rHEALPix; Source.

## Pairs of about the same cell size, for the times

Which coverings of the other grids have cells close in size to those of ITACaRT, over the area comparison, with no new measure.

### same-size-pairs-summary

**Pairs of a covering and a count with cells of about the same size.** One row: one grid.

Each pair: a covering of the grid and the count of ITACaRT on the same polygon, with cells at most 41% apart in size. The errors and times of the pairs were replaced by the experiment at exactly the same cell size (tables blocked-error-summary and times-same-cell-size-summary).

Columns: Grid; Coverings; Pairs; Polygons; Left out; Size difference, median (max) (%).

### same-size-pairs

**Which coverings and counts have cells of about the same size.** One row: one pair: a covering of a grid and the count of ITACaRT on the same polygon.

Each covering is paired with the count whose cell is closest in size, when the two are at most 41% apart. The pairs are the blocks of the experiment at exactly the same cell size, where the errors and the times are (tables blocked-error-by-block and times-same-cell-size).

Columns: Polygon; Class; Grid; Resolution; Mean cell (m²); ITACaRT resolution; ITACaRT cell (m²); Size difference (%).

## Blocked experiment at the same cell size

The error of the area at exactly the same cell size, with each polygon placed several times.

### blocked-error-by-block

**Each block: the grid and ITACaRT at exactly the same cell size.** One row: one block: a polygon and a cell size.

Blocks: a polygon and the cell size of a covering of the grid. Each polygon was placed at random 8 times, moved as a whole on its local equal-area plane, the same placements for every grid. RMS: root mean square of the signed error over the placements, in ppm of the geodesic area. ITACaRT is read at exactly the mean cell of the covering, interpolated in log-log between its two resolutions around it. † marks an RMS under the floor of the reference. Mean error: the average of the signed errors; a systematic error shows as a mean close to the RMS. Errors in m²: the RMS in ppm times the geodesic area of the polygon.

Columns: Polygon; Class; Grid; Resolution; Mean cell (m²); ITACaRT resolutions read; Placements; Grid RMS (ppm); ITACaRT RMS at the cell (ppm); Grid mean error (ppm); Grid RMS (m²); ITACaRT RMS (m²); Ratio (grid ÷ ITACaRT).

### blocked-error-by-class

**ITACaRT against each grid at exactly the same cell size, by class of polygon.** One row: one grid over one class of polygons.

The same blocks as in the table blocked-error-by-block.

Columns: Grid; Class; Blocks; ITACaRT RMS, median (ppm); Grid RMS, median (ppm); ITACaRT errs less.

### blocked-error-summary

**ITACaRT against each grid at exactly the same cell size, placements repeated.** One row: one grid.

Blocks: a polygon and the cell size of a covering of the grid. Each polygon was placed at random 8 times, moved as a whole on its local equal-area plane, the same placements for every grid. RMS: root mean square of the signed error over the placements, in ppm of the geodesic area. ITACaRT is read at exactly the mean cell of the covering, interpolated in log-log between its two resolutions around it. Tests: two-sided Wilcoxon signed-rank and sign tests on log10(RMS of the grid / RMS of ITACaRT), over the blocks and over the polygons (the median of each polygon); significant only when the Wilcoxon test gives p < 0.05 in both, in the same direction.

Columns: Grid; Blocks; Polygons; Left out; Placements per block, median; ITACaRT RMS, median (ppm); Grid RMS, median (ppm); ITACaRT errs less (blocks); Median ratio; Wilcoxon p (blocks); Sign p (blocks); ITACaRT errs less (polygons); Wilcoxon p (polygons); Verdict; Extrapolated blocks; Blocks under the floor; Blocks with a zero RMS.

### error-vs-cell-size

**How the error grows with the cell size: slope of log10(RMS) on log10(cell area).** One row: one grid over one polygon, or over all.

ITACaRT: the count at the resolutions where every placement has at least 100 cells and the RMS is at least 10 times the floor of the reference, polygon by polygon. Other grids: polygons with blocks of the same grid at two resolutions or more. A slope of 0.75 is that of cells cut at random along the outline; 0.5, that of a systematic error along it; near 0, an error that does not depend on the cell.

Columns: Grid; Polygon; Polygons (or resolutions); Slope, median; Range.

## Times at the same cell size

The times of the area comparison read at exactly the same cell size, with no new measure.

### times-same-cell-size

**The time of the count of ITACaRT at exactly the cell of each covering, against the time of the listing.** One row: one block: a polygon and a cell size.

The count of ITACaRT is read at the mean cell of the covering by interpolation of log10(time) in log10(cell area) between its two resolutions around it; beyond resolution 1 or 13, extrapolated. The listing of H3 and S2 does not include the sum of the areas of their cells. Ratio: time of the grid over time of ITACaRT at the cell. Times on one machine (AMD Ryzen 7 7800X3D, Windows, Python 3.12.16), one process, one session, the grids taken in turn; median of three runs below 60 s. They compare implementations, not grids.

Columns: Polygon; Class; Grid; Resolution; Mean cell (m²); ITACaRT resolutions read; Extrapolated; ITACaRT time, coarser resolution (s); ITACaRT time, finer resolution (s); ITACaRT time at the cell (s); Grid time (s); Ratio (grid ÷ ITACaRT).

### times-same-cell-size-summary

**Time of the listing of each grid over the time of the count of ITACaRT, at the same cell size.** One row: one grid.

The 83 blocks of the experiment at the same cell size. Times on one machine (AMD Ryzen 7 7800X3D, Windows, Python 3.12.16), one process, one session, the grids taken in turn; median of three runs below 60 s. They compare implementations, not grids.

Columns: Grid; Blocks; Count faster (blocks); Ratio, median; Ratio, smallest; Ratio, largest.
