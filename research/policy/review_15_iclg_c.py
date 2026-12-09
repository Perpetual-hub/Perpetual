# Wave 15c: filling Not Rated answers from ICLG Renewable Energy chapters.
from runpy import run_path
import os
ICLG = run_path(os.path.join(os.path.dirname(__file__), "iclg_sources.py"))["ICLG"]
SOURCES = {k: [ICLG[k]] for k in ["OM", "RO", "SA", "ZA", "ES", "TR", "ZM"]}
RATINGS = [
  ("OM", "utility", "terms", "S", "m", "Utility-scale projects are tendered and sold to the state buyer OPWP under long-term PPAs, with spot market sales for spare or post-contract output.", ["iclgom"]),
  ("OM", "utility", "build", "M", "l", "The OETC Grid Code sets detailed connection requirements, and generation needs a licence or exemption from the regulator. Typical timelines are not published.", ["iclgom"]),
  ("OM", "ci", "terms", "M", "m", "Apart from SAHIM net metering for rooftops, only licensed suppliers can sell power, and there are no incentives for distributed renewables.", ["iclgom"]),
  ("OM", "ci", "build", "M", "l", "Distribution Code requirements apply, and private developers cannot build distribution facilities under the current regime.", ["iclgom"]),
  ("RO", "ci", "access", "S", "m", "Romanian law recognises prosumers, who can self-consume, store and sell surplus power to the grid, alongside other commercial producers.", ["iclgro"]),
  ("RO", "ci", "terms", "S", "m", "EU-funded grants, tax benefits and simplified permitting support commercial projects, and prosumers can sell surplus power.", ["iclgro"]),
  ("SA", "utility", "build", "M", "m", "Developers apply to National Grid SA for connection and pay up to the connection point, with the grid operator funding upgrades beyond it. Projects also need a regulator licence, an environmental and social assessment and local permits.", ["iclgsa"]),
  ("SA", "ci", "terms", "M", "m", "Systems from 1 kW to 2 MW can connect under the small-scale solar framework, with exports credited at a fixed price that the regulator has yet to set for non-residential users.", ["iclgsa"]),
  ("ZA", "utility", "ownership", "M", "m", "There are no general foreign ownership limits, but the REIPPP programme requires local shareholding and exchange controls regulate outflows of funds.", ["iclgza"]),
  ("ZA", "ci", "ownership", "M", "m", "There are no general foreign ownership limits, but the same exchange controls regulate outflows of funds.", ["iclgza"]),
  ("ES", "utility", "buyer", "S", "m", "Domestic judgments against the government are enforced without difficulty, though international awards face more obstacles.", ["iclges"]),
  ("ES", "utility", "stability", "M", "m", "The regime is now described as reasonably stable, but Spain cut support for operating plants retroactively in 2013 and 2014.", ["iclges"]),
  ("ES", "ci", "terms", "S", "m", "Royal Decree 244/2019 sets clear rules for individual and collective self-consumption, and recovery funds have subsidised self-consumption with storage.", ["iclges"]),
  ("ES", "ci", "stability", "M", "m", "Self-consumption rules have been stable since 2019, but earlier retroactive cuts to operating plants weigh on confidence.", ["iclges"]),
  ("TR", "ci", "access", "S", "m", "Projects up to 5 MW, other than ground-mounted solar, and self-consumption plants can run without a generation licence, and consumers can buy renewable power through a green tariff.", ["iclgtr"]),
  ("TR", "ci", "build", "S", "m", "Licence-exempt projects skip company set-up, capacity bidding and fixed application windows.", ["iclgtr"]),
  ("TR", "ci", "terms", "M", "m", "Surplus from licence-exempt projects can be sold to the grid, but there is no specific incentive for corporate purchases beyond the green tariff and YEK-G certificates.", ["iclgtr"]),
  ("ZM", "utility", "buyer", "U", "m", "ZESCO is the main buyer, and investors cite concerns about off-taker creditworthiness and foreign exchange risk. Judgments against the state cannot be executed immediately.", ["iclgzm"]),
  ("ZM", "utility", "build", "M", "m", "Projects need land, environmental and ERB approvals plus grid impact studies, while the 2024 Open Access Regulations give third parties access to the grid.", ["iclgzm"]),
  ("ZM", "ci", "access", "S", "m", "The 2024 Open Access and Net Metering Regulations let eligible consumers buy from private producers over the grid and export surplus power.", ["iclgzm"]),
  ("ZM", "ci", "build", "S", "m", "Solar project approval times were cut from over six months to 48 hours, and distribution access is governed by the 2024 Open Access Regulations.", ["iclgzm"]),
  ("ZM", "ci", "stability", "M", "m", "Drought exposed reliance on hydropower and prompted a series of new laws and regulations since 2024, so rules are changing quickly.", ["iclgzm"]),
]
