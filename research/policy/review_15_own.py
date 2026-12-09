# Wave 15e: ownership gate from the OECD FDI Regulatory Restrictiveness Index (electricity, 2023)
# and trade.gov trade financing pages on exchange controls, read on 2026-12-09.
OECD = lambda iso: ("oecd_fdirri", "FDI Regulatory Restrictiveness Index 2023, electricity generation", "OECD", "https://data-explorer.oecd.org/vis?df[ds]=dsDisseminateFinalDMZ&df[id]=DSD_FDIRRI_SCORES%40DF_FDIRRI_SCORES&df[ag]=OECD.DAF.INV", "2024-01-01", "s")
TG = lambda iso, name, slug, pub: (f"tg{iso}tr", f"{name} Country Commercial Guide, trade financing", "US International Trade Administration", f"https://www.trade.gov/country-commercial-guides/{slug}-trade-financing", pub, "s")
SOURCES = {
  "AU": [OECD("au"), TG("au", "Australia", "australia", "2026-05-26")],
  "CH": [OECD("ch"), TG("ch", "Switzerland", "switzerland", "2022-08-12")],
  "KR": [OECD("kr"), TG("kr", "South Korea", "south-korea", "2026-06-29")],
  "TW": [TG("tw", "Taiwan", "taiwan", "2025-12-10")],
  "KH": [OECD("kh")],
  "BW": [OECD("bw")],
  "LK": [TG("lk", "Sri Lanka", "sri-lanka", "2026-06-12")],
  "NP": [TG("np", "Nepal", "nepal", "2026-06-15")],
}
RATINGS = []
for iso, why, src, conf in [
  ("AU", "The OECD index finds almost no restrictions on foreign investment in power generation beyond FIRB screening, and Australia does not restrict currency flows.", ["oecd_fdirri", "tgautr"], "m"),
  ("CH", "The OECD index finds no restrictions on foreign investment in power generation, and the franc is freely convertible with no exchange controls.", ["oecd_fdirri", "tgchtr"], "m"),
  ("KR", "The OECD index finds only a small foreign equity restriction in power generation, and foreign investors are guaranteed the right to remit proceeds under the Foreign Capital Promotion Act.", ["oecd_fdirri", "tgkrtr"], "m"),
  ("TW", "There are no foreign exchange controls on approved investment, and capital and profits can be repatriated, though foreign investments need approval.", ["tgtwtr"], "l"),
  ("KH", "The OECD index finds virtually no restrictions on foreign investment in power generation. Currency rules were not covered by the sources read.", ["oecd_fdirri"], "l"),
  ("BW", "The OECD index finds virtually no restrictions on foreign investment in power generation. Currency rules were not covered by the sources read.", ["oecd_fdirri"], "l"),
  ("LK", "Exchange controls on current transactions were lifted in 1994 and projects approved by the Board of Investment are generally exempt from capital controls.", ["tglktr"], "l"),
  ("NP", "The rupee is convertible for current transactions, and since December 2025 investors can repatriate profits through commercial banks without central bank approval.", ["tgnptr"], "l"),
]:
    for seg in ("utility", "ci"):
        RATINGS.append((iso, seg, "ownership", "S", conf, why, src))
