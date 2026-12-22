/** What four works on land and location put on a ledger, side by side, from their papers. */
import { Takeaway } from "../../kit/pieces";
import { useChoice } from "../../kit/state";
import { words } from "../../site/format";
import type { Lang } from "../../site/pages";

const WORKS = ["georgia", "serbia", "foam", "cryptospatial"] as const;
type Work = (typeof WORKS)[number];

export default function Works({ lang }: { lang: Lang }) {
  const w = words(lang);
  const [chosen, choose] = useChoice<Work>("work", WORKS, "cryptospatial");
  const no = w("No", "Não");
  const ethereum = "Ethereum";
  const hashOnly = w("Hash only", "Só o hash");
  // Name, ledger, spatial reference, geometry on chain, area unit, and what the work keeps on the ledger.
  const rows: Record<Work, readonly [string, string, string, string, string, string]> = {
    georgia: [w("Georgia registry", "Registro da Geórgia"), w("Permissioned, anchored on Bitcoin", "Permissionada, ancorada no Bitcoin"), w("Not on chain", "Fora da rede"), no, no, w("The ledger certifies documents and transactions; ownership details stay in the registry database.", "A rede certifica documentos e transações; os dados da propriedade ficam na base do registro.")],
    serbia: [w("Serbia case study", "Estudo de caso da Sérvia"), ethereum, w("Coordinates in GeoJSON", "Coordenadas em GeoJSON"), hashOnly, no, w("Parcel geometries in GeoJSON, hashed into transactions; no standard encoding of location.", "Geometrias das parcelas em GeoJSON, resumidas em hashes nas transações; nenhuma codificação padrão da localização.")],
    foam: ["FOAM", ethereum, w("Geohash, about 1 m²", "Geohash, cerca de 1 m²"), no, no, w("Crypto-spatial coordinates: hashes of a geohash and a contract address.", "Coordenadas criptoespaciais: hashes de um geohash e de um endereço de contrato.")],
    cryptospatial: ["CRYPTO-SPATIAL", ethereum, w("H3 cell index", "Índice de célula H3"), hashOnly, no, w("One H3 cell index and a hash of the WKB geometry; the geometry is stored in an external database.", "Um índice de célula H3 e um hash da geometria em WKB; a geometria fica numa base de dados externa.")],
  };
  const heads = [w("Ledger", "Rede"), w("Spatial reference", "Referência espacial"), w("Geometry on chain", "Geometria na rede"), w("Area unit", "Unidade de área")];
  return (
    <>
      <div class="il-table-wrap">
        <table class="il-table stack ex-works">
          <thead>
            <tr>
              <th scope="col">{w("Work", "Trabalho")}</th>
              {heads.map((head) => (
                <th scope="col">{head}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {WORKS.map((id) => (
              <tr class={id === chosen ? "on" : ""}>
                <th scope="row">
                  <button class="ex-rowbtn" type="button" aria-pressed={id === chosen} onClick={() => choose(id)}>
                    {rows[id][0]}
                  </button>
                </th>
                {rows[id].slice(1, 5).map((cell, i) => (
                  <td data-label={heads[i]}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p class="ex-verdict">{rows[chosen][5]}</p>
      <p class="il-note" style="margin:0">
        {w("The row of this work: Proposal › Registration.", "A linha deste trabalho: Proposta › Registro.")}
      </p>
      <Takeaway lang={lang}>
        {w(
          "In the works reviewed, the geometry stays off the ledger or enters it only as a hash, and no work counts area in a unit the ledger can hold.",
          "Nos trabalhos examinados, a geometria fica fora da rede ou entra nela só como hash, e nenhum trabalho conta a área numa unidade que a rede comporte.",
        )}
      </Takeaway>
    </>
  );
}
