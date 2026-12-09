# Wave 15a: filling Not Rated answers from ICLG Renewable Energy chapters and sources already on file.
from runpy import run_path
import os
ICLG = run_path(os.path.join(os.path.dirname(__file__), "iclg_sources.py"))["ICLG"]
SOURCES = {k: [ICLG[k]] for k in ["AE", "BR", "CA", "CL", "DK", "FR", "GH"]}
RATINGS = [
  ("AE", "ci", "stability", "S", "m", "The UAE Energy Strategy 2050, updated in 2023, sets a net zero target and aims to triple renewables in the power mix by 2030.", ["iclgae", "l5ae"]),
  ("BR", "ci", "stability", "M", "m", "Law 14,300 of 2022 phased in grid charges for new distributed generation, while keeping existing systems on the old net metering terms until 2045.", ["iclgbr", "cam_br_14300"]),
  ("CA", "utility", "ownership", "S", "m", "There are no foreign ownership limits specific to renewables. Larger or sensitive investments need approval under the Investment Canada Act, and profits can be repatriated freely subject to tax.", ["iclgca"]),
  ("CA", "ci", "ownership", "S", "m", "The same rules apply, with no renewables-specific limits and free repatriation of funds.", ["iclgca"]),
  ("CA", "utility", "build", "M", "l", "Grids follow North American interconnection standards with open access tariffs, but large hydro and some offshore wind must also pass the federal Impact Assessment Act process.", ["iclgca"]),
  ("CA", "utility", "buyer", "S", "l", "Most new power is sold to provincial Crown utilities under long-term contracts, and enforcing judgments against government bodies presents no specific difficulty.", ["iclgca"]),
  ("CA", "ci", "access", "M", "m", "Some provinces, such as British Columbia, run net metering, but distributed energy rules are still under review and several provinces have no rooftop solar framework yet.", ["iclgca"]),
  ("CA", "ci", "buyer", "S", "m", "Commercial contracts and judgments are enforced by the courts without specific difficulty.", ["iclgca"]),
  ("CL", "ci", "access", "S", "m", "Laws 20,571 and 21,118 allow renewable self-generation, with output credited against distribution tariffs and surplus sold to the distributor or third parties. Large power users must also source 20% from renewables.", ["iclgcl"]),
  ("CL", "ci", "build", "S", "l", "Small self-generation projects mainly need a technical permit from the electricity regulator SEC and the distributor's connection authorisation.", ["iclgcl"]),
  ("DK", "utility", "ownership", "S", "m", "Foreign acquisitions of 10% or more in critical sectors need prior approval under the 2021 Investment Screening Act, but funds move freely across borders.", ["iclgdk"]),
  ("DK", "ci", "ownership", "S", "m", "The same screening rules apply, with free transfer of funds.", ["iclgdk"]),
  ("DK", "utility", "buyer", "S", "m", "The state and public authorities can be sued and held liable under Danish law, so contracts with them are enforceable.", ["iclgdk"]),
  ("DK", "ci", "buyer", "S", "m", "Commercial contracts are enforceable in the Danish courts, including against public bodies.", ["iclgdk"]),
  ("DK", "ci", "terms", "M", "m", "Feed-in supplements for small distributed projects ended in 2020. Tax exemptions and grid fee reductions still support self-consumption, but there is no guaranteed price.", ["iclgdk"]),
  ("FR", "ci", "buyer", "S", "m", "There are no specific difficulties in enforcing judgments or awards in France, including against public bodies.", ["iclgfr"]),
  ("FR", "ci", "terms", "M", "m", "The Energy Code supports direct lines, closed networks and individual and collective self-consumption, which suit local corporate PPAs. But a 2027 Finance Bill proposal would end older small solar feed-in contracts early.", ["iclgfr", "mer_fr_fit"]),
  ("GH", "utility", "build", "M", "l", "Projects need a provisional licence, siting and construction permits from the Energy Commission and a connection agreement with GRIDCo under the grid code. Typical timelines are not published.", ["iclggh"]),
  ("GH", "utility", "stability", "M", "m", "Ghana froze new renewable supply licences from 2020 to 2023 and plans amendments to the Renewable Energy Act.", ["iclggh", "tgghen"]),
  ("GH", "ci", "terms", "S", "m", "A net metering code lets businesses offset their consumption with their own renewable output, supported by tax incentives and the Renewable Energy Fund.", ["iclggh"]),
  ("GH", "ci", "build", "S", "l", "Net metering systems need a net metering licence and the distributor's technical sign-off, with an installation permit above about 10 kW.", ["iclggh"]),
  ("GH", "ci", "stability", "M", "m", "The 2020 to 2023 licence freeze and planned changes to the Renewable Energy Act show rules can shift.", ["iclggh", "tgghen"]),
]
