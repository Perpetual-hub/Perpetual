"""Build policy events from the Climate Policy Database (NewClimate Institute, CC BY 4.0).

    python3 -I research/policy/cpd_import.py path/to/cpd2025.csv > research/policy/news_10_cpd.py
    python3 research/policy/addev.py research/policy/news_10_cpd.py

Only the hand-picked renewable power policies in PICK are used. Each keeps the database's
dates and status. Details are shortened from the database description.
"""
import csv, re, sys

ISO = {"TUR":"TR","FRA":"FR","IDN":"ID","MEX":"MX","IND":"IN","CHL":"CL","KAZ":"KZ","CHN":"CN","COL":"CO","AUS":"AU","BRA":"BR",
       "GBR":"GB","USA":"US","VNM":"VN","KOR":"KR","DEU":"DE","POL":"PL","ZAF":"ZA","CAN":"CA","NZL":"NZ","NOR":"NO","CHE":"CH",
       "JPN":"JP","KEN":"KE","PHL":"PH","UKR":"UA","ARG":"AR","THA":"TH","EGY":"EG","SGP":"SG"}
U, C, B = ["utility"], ["ci"], ["utility", "ci"]
# (iso3, name prefix, kind, effect, segments, mode) mode: "" normal, "end" expiry event at end year
PICK = [
 ("TUR","Act No. 5346","law","mixed",B,"end"), ("IDN","Electricity Supply Business Plan (RUPTL) 2016","plan","mixed",U,"end"),
 ("MEX","Energy Transition Law","law","mixed",B,"end"), ("TUR","Renewable Energy Action Plan","plan","mixed",U,"end"),
 ("IND","National Solar Mission","plan","mixed",B,"end"), ("IND","Renewable Energy Target to 2022","plan","mixed",B,"end"),
 ("TUR","Ministry of Energy and Natural Resources Strategic plan","plan","mixed",U,"end"), ("KAZ","Law about Support of Use","law","mixed",U,"end"),
 ("MEX","Special Programme for Energy Transition","plan","mixed",U,"end"), ("CHN","NEA Renewable Energy Target","plan","mixed",U,"end"),
 ("COL","Renewable energy target","plan","mixed",U,"end"),
 ("AUS","Offshore Electricity Infrastructure Act","law","positive",U,""), 
 ("CHN","14 FYP Modern Energy","plan","positive",U,""), 
 ("CHL","Energy Transition - National Energy Policy","plan","positive",B,""), ("COL","Resolution 40715","other","positive",U,""),
 ("IND","National Electricity Plan","plan","positive",U,""), 
 ("MEX","Program for the development of the national electric system","plan","positive",U,""), ("THA","National Energy Plan","plan","positive",B,""),
 ("GBR","British Energy Security Strategy","plan","positive",B,""), ("IND","Long Term growth trajectory of Renewable Purchase Obligations (RPOs)","other","positive",B,"new"),
 ("VNM","Decision 21/QD-BCT","tariff","negative",U,""), ("KOR","10th Basic Energy Plan","plan","positive",U,""),
 ("TUR","National Energy Plan 2023","plan","positive",U,""), ("POL","National Recovery Plan","plan","positive",B,""),
 ("DEU","Package for the future","law","positive",B,""), ("AUS","Capacity Investment Scheme","auction","positive",U,""),
 ("DEU","Photovoltaic Strategy","plan","positive",B,""), ("TUR","Decree 7189","tariff","positive",U,""),
 ("GBR","Offshore Wind Net Zero Investment Roadmap","plan","positive",U,""), ("IND","Viability Gap Funding for development of Battery","other","positive",U,""),
 ("DEU","Law for the immediate improvement","law","positive",B,""), ("DEU","Third Ordinance on the Implementation of the Wind Energy at Sea","decree","positive",U,""),
 ("DEU","Law amending the Regional Planning Act","law","positive",U,""), ("ZAF","South Africa Renewable Energy Masterplan","plan","positive",B,""),
 ("IDN","National Electricity Plan (RUKN)","plan","positive",U,""), ("MEX","Sonora Plan","plan","positive",U,""),
 ("AUS","Community solar incentives","other","positive",C,""), ("CHL","Initial Agenda for the Second Phase","plan","positive",B,""),
 ("CHL","Long-Term Energy Planning (PELP)","plan","positive",U,""), ("CHN","Renewable Energy Electricity Subsidy for 2024","tariff","positive",U,""),  ("THA","Power Development Plan (PDP)","plan","positive",U,""),
 ("TUR","Regulation 31761","decree","positive",B,""), ("TUR","Grid Upgrade Plan","grid","positive",U,""),
 ("MEX","National Strategy for the Electricity Sector","plan","mixed",U,""), ("TUR","Roadmap for Renewable Energy to 2035","plan","positive",U,""),
 ("DEU","Power Plant Strategy","plan","mixed",U,""), ("IND","Prime Minister Solar Home","other","positive",C,""),
 ("IND","The Viability Gap Funding (VGF) scheme for implementation of Offshore","other","positive",U,""), ("CHE","Federal Act on a Secure Electricity Supply","law","positive",B,""),
 ("GBR","Clean Power 2030 Action Plan","plan","positive",B,""), ("ZAF","Renewable Energy Incentives in 2023","tax","positive",B,""),
 ("NZL","Community Renewable Energy Fund","other","positive",C,""), ("USA","Coordinated Interagency Transmission","grid","positive",U,""),  ("AUS","Cheaper Home Batteries Program","other","positive",C,""),
 ("AUS","Rewiring the Nation","grid","positive",U,""), ("AUS","National Consumer Energy Resources","plan","positive",C,""),
 ("BRA","National Energy Transition Policy","plan","positive",B,""), ("CHL","Energy Transition Law","law","positive",U,""),
 ("CHL","Law 21.505","law","positive",U,""), ("CHL","Decarbonisation Plan","plan","positive",U,""),
 ("IND","Renewable Energy Certificates Regulations","other","positive",B,""), ("IND","National Framework for Promoting Energy Storage","plan","positive",U,""),  ("JPN","Clean Energy Investment Subsidy","other","positive",C,""),
 ("KAZ","Energy Sector Development Plan through 2035","plan","positive",U,""), ("KEN","National Energy Compact","plan","positive",B,""),
 ("KEN","Least Cost Power Development","plan","positive",U,""), ("MEX","The National Development Plan","plan","positive",U,""),
 ("MEX","Electricity Sector Law","law","negative",B,""), ("MEX","National Electricity System Development Plan","plan","positive",U,""),
 ("NZL","Energy Strategy","plan","positive",B,""), ("PHL","Power Development Plan","plan","positive",U,""),
 ("KOR","11th Basic Energy Plan","plan","positive",U,""), ("ZAF","Just Energy Transition Implementation Plan","plan","positive",U,""),
 ("ZAF","Electricity Regulation Amendment Act","law","positive",B,""), ("UKR","National Energy and Climate Plan","plan","positive",B,""),
 ("UKR","Energy Strategy of Ukraine","plan","positive",B,""), ("GBR","Solar Roadmap","plan","positive",B,""),
 ("GBR","Great British Energy Act","law","positive",B,""), ("GBR","Local Power Plan","plan","positive",C,""),
 ("VNM","Law on electricity","law","positive",B,""), ("EGY","Prime Ministerial Decree no. 104/2022","decree","positive",U,""),
]
RENAME = {
 "Act No. 5346 on Utilization of Renewable": "Renewable Energy Law (Act 5346) target period",
 "Ministry of Energy and Natural Resources": "Energy ministry strategic plan 2019 to 2023",
 "Law about Support of Use of Renewable Sou": "Renewable energy support law target of 5% by 2024",
 "America\u2019s Strategy to Secure the Supp": "Clean energy supply chain strategy",
 "Coordinated Interagency Transmission Auth": "Coordinated Interagency Transmission Authorizations and Permits Program",
 "Law for the immediate improvement of the ": "Law to speed up renewables in urban planning",
 "Third Ordinance on the Implementation of ": "Third ordinance under the Offshore Wind Energy Act",
 "Renewable Energy Incentives in 2023 Draft": "Renewable energy tax incentive for 2023 to 2025",
 "National Recovery Plan / B. Green energy ": "National Recovery Plan, green energy and efficiency",
 "Decision 21/QD-BCT 2023 electricity gener": "Decision 21 sets a price ceiling for transitional solar and wind projects",
 "Prime Ministerial Decree no. 104/2022": "Prime Ministerial Decree 104 of 2022 on investment incentives",
}
STATUS = {"In force":"active","Ended":"expired","Superseded":"expired","Planned":"announced","Draft":"proposed","Under review":"proposed"}

def clean(t):
    t = re.sub(r"\s+", " ", t).replace("“", "").replace("”", "").replace('"', "").strip()
    t = re.sub(r"\s[–—-]\s", ", ", t).replace(";", ",").replace(": ", ", ").replace(":", ",").replace("•", "")
    t = re.sub(r"\s*\([^)]{0,6}\)", "", t) if False else t
    return re.sub(r",\s*,", ",", t)

def detail(desc):
    ss = [x for x in re.split(r"(?<=[.!?])\s+", clean(desc)) if len(x) > 25]
    out = ""
    for s in ss:
        if len(out) + len(s) > 260: break
        out = (out + " " + s).strip()
    if not ss: return None
    return out or ss[0][:260].rsplit(" ", 1)[0] + "."

rows = list(csv.DictReader(open(sys.argv[1], encoding="utf-8-sig")))
used = set(); ev = []
for iso3, pre, kind, eff, segs, mode in PICK:
    m = [r for r in rows if r["country_iso"] == iso3 and r["jurisdiction"] == "Country" and r["policy_name"].startswith(pre) and r["policy_id"] not in used]
    if mode == "new": m = [r for r in m if r["policy_status"] == "In force"]
    if mode != "end": m = [r for r in m if r["decision_date"][:4] >= "2022" or r["policy_status"] in ("Planned", "Draft", "Under review")]
    m.sort(key=lambda r: r["decision_date"], reverse=True)
    assert m, (iso3, pre)
    r = m[0]; used.add(r["policy_id"])
    name = next((v for k, v in RENAME.items() if r["policy_name"].startswith(k)), clean(r["policy_name"])).replace("Presidential Regulation No. 112 of 2022 on Accelerated Development of Renewable Energy for Electricity Supply", "Presidential Regulation 112 of 2022 on accelerating renewable power")
    st = STATUS.get(r["policy_status"], "active")
    extra = {"status": st}
    if detail(r["policy_description"]): extra["detail"] = detail(r["policy_description"])
    if mode == "end":
        d = r["end_date"][:4]; title = f"{name} reaches its end date"; extra["status"] = "expired"
    else:
        d = (r["decision_date"] or r["start_date"] or r["last_update"][-4:])[:4]; title = name
        if st == "active" and r["start_date"][:4] > "2026": extra["status"] = "upcoming"; extra["expected"] = r["start_date"][:4] + "-01-01"
    src = ("cpd" + ISO[iso3].lower(), f"Climate Policy Database 2025, {r['country']}", "Climate Policy Database (NewClimate Institute)", "https://doi.org/10.5281/zenodo.7774109", "2026-04-23", "s")
    ev.append((ISO[iso3], d, kind, eff, title, segs, src, extra))
print("# Generated by cpd_import.py from the Climate Policy Database 2025 (CC BY 4.0).")
print("EVENTS = [")
for e in ev: print(" ", repr(e) + ",")
print("]")
