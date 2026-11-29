"""Set status, expected dates and short details on existing events, matched by title prefix."""
import json, glob
P = {
 # title prefix: {fields}
 "Ministry opens consultation on compensating": {"status":"proposed"},
 "General policy framework for energy storage published": {"status":"proposed"},
 "Grid planning reform proposed to cut rooftop solar curtailment": {"status":"proposed","detail":"Network operators would publish a distribution network plan every five years with a 20-year outlook, replacing the annual planning report."},
 "Draft framework would require recycling of solar panels": {"status":"proposed","detail":"Recycling of end-of-life panels is not required today. The draft would start with large commercial operators."},
 "Draft planned-site rules would halve offshore wind permitting time": {"status":"proposed","detail":"The government would pre-select offshore wind zones after screening fisheries, safety, ecology and security, then tender them."},
 "Draft ERC rule would tighten nationality tests": {"status":"proposed"},
 "RPS reform bill proposes auctions": {"status":"proposed"},
 "EVN proposes transitional tariffs": {"status":"proposed"},
 "Government plans to rebid about 40 GW": {"status":"announced"},
 "Second Contract for Difference round planned for 3 GW": {"status":"announced"},
 "Industry warns delays to the offshore wind auction": {"status":"upcoming","detail":"Portugal's offshore plan aims for 2 GW by 2030 through auctions, but the first auction had not been launched by mid 2026."},
 "Kenya reopens new PPAs through competitive auctions": {"status":"announced","detail":"New power deals are to be bought through competitive auctions instead of direct negotiation. Investors are still waiting for the auction rules."},
 "Solar target set at 4 GWp by 2035": {"status":"announced","expected":"2035-12-31"},
 "Solar target raised to 3 GWp by 2030": {"expected":"2030-12-31"},
 "K-GX strategy targets 100 GW of renewables by 2030": {"status":"announced","expected":"2030-12-31"},
 "Target set for 54.7% renewable generation by 2035": {"status":"announced","expected":"2035-12-31"},
 "Renewables projected at 25.9% of power capacity by 2035": {"status":"announced","expected":"2035-12-31"},
 "Government targets 10,000 MW of capacity by 2031": {"status":"announced","expected":"2031-12-31"},
 "Parliament writes 80% renewable electricity by 2030 into law": {"expected":"2030-12-31"},
 "Green hydrogen policy targets 5 million tonnes": {"expected":"2030-12-31"},
 "Offshore wind roadmap targets 40 GW by 2050": {"status":"announced","expected":"2050-12-31"},
 "Government targets offshore wind areas for 30 GW by 2040": {"status":"announced","expected":"2040-12-31"},
 "Just Energy Transition Roadmap targets 50%": {"expected":"2030-12-31"},
 "Law 24/2023 adds premium contracts": {"expected":"2030-12-31"},
 "PLN's 2025 to 2034 business plan": {"expected":"2034-12-31"},
 "Multiannual energy programme for 2026 to 2035": {"expected":"2035-12-31"},
 "Updated National Energy and Climate Plan 2030": {"expected":"2030-12-31"},
 "Three-year roadmap to strengthen the power sector": {"status":"announced","expected":"2028-12-31"},
}
n = 0
for f in glob.glob("content/policy/countries/*.json"):
    c = json.load(open(f)); ch = False
    for e in c["events"]:
        for k, v in P.items():
            if e["title"].startswith(k):
                e.update(v); ch = True; n += 1
    if ch:
        json.dump(c, open(f, "w"), indent=2, ensure_ascii=False); open(f, "a").write("\n")
print("patched", n, "of", len(P))
