# Wave 15b: filling Not Rated answers from ICLG Renewable Energy chapters.
from runpy import run_path
import os
ICLG = run_path(os.path.join(os.path.dirname(__file__), "iclg_sources.py"))["ICLG"]
SOURCES = {k: [ICLG[k]] for k in ["ID", "IL", "IN", "JP", "KZ", "NG"]}
RATINGS = [
  ("ID", "ci", "access", "M", "m", "Captive rooftop solar is the main commercial and industrial route, and companies can buy PLN renewable energy certificates. Distribution networks are mostly owned and run by PLN.", ["iclgid"]),
  ("ID", "ci", "build", "S", "m", "Captive systems of 500 kW or less only need a report to the energy ministry before construction, and larger ones need an own-use supply licence.", ["iclgid"]),
  ("ID", "ci", "stability", "M", "l", "A 2060 net zero target and the 2025 to 2034 RUPTL give direction, but the sources read say little on how stable commercial solar rules have been.", ["iclgid"]),
  ("IL", "utility", "build", "M", "m", "Projects need a generation licence, a connection agreement, an environmental impact assessment and land use permits. Licensing is described as lengthy, and the grid needs upgrading for more variable power.", ["iclgil"]),
  ("IL", "utility", "stability", "M", "m", "Israel targets 30% renewable electricity by 2030 and plans to phase out coal, but its legal framework for the transition is still incomplete.", ["iclgil"]),
  ("IL", "ci", "access", "S", "m", "Since January 2024 end consumers can contract directly with private producers, most selling renewable power, typically at a 5 to 10% discount to the regulated rate.", ["iclgil"]),
  ("IL", "ci", "build", "M", "m", "The same licences, connection agreement and environmental and land permits apply as for larger projects.", ["iclgil"]),
  ("IL", "ci", "stability", "M", "m", "The 2030 target gives direction, but the legal framework for the transition is still being completed.", ["iclgil"]),
  ("IN", "ci", "terms", "M", "m", "Companies can buy through open access, green energy open access from 100 kW with banking, or group captive, but several states add charges or depart from the national rules.", ["iclgin"]),
  ("IN", "ci", "build", "M", "m", "Distributed systems connect under state net metering or net billing rules and green open access, and from 2027 must also use listed domestic solar cells.", ["iclgin"]),
  ("JP", "ci", "terms", "M", "m", "On-site PPAs avoid wheeling fees and need no retail licence, but feed-in support ends for new ground-mounted commercial solar from 2027.", ["iclgjp"]),
  ("KZ", "utility", "terms", "M", "m", "Auction winners get 20-year PPAs with guaranteed purchase, a reserve fund and annual indexation, but tenge volatility and no indexation during construction remain barriers.", ["iclgkz"]),
  ("KZ", "utility", "build", "M", "l", "Connection needs a power scheme agreed with the grid operator KEGOC, and land use rights come through the auction siting plan. Typical timelines are not published.", ["iclgkz"]),
  ("KZ", "ci", "access", "M", "l", "The law sets no separate rules for distributed or commercial projects, and end users have no green power purchasing option.", ["iclgkz"]),
  ("KZ", "ci", "build", "M", "l", "The same connection process through the grid operator applies.", ["iclgkz"]),
  ("KZ", "ci", "buyer", "S", "l", "Claims can be pursued in the courts, including against government bodies, without particular difficulty.", ["iclgkz"]),
  ("NG", "ci", "build", "M", "m", "The 2023 Electricity Act bars network operators from unreasonably refusing renewable connections and requires distributors to upgrade for feed-in, with costs shared.", ["iclgng"]),
  ("NG", "ci", "buyer", "M", "m", "Court cases can take years, and enforcing arbitral awards is often delayed by appeals.", ["iclgng"]),
]
