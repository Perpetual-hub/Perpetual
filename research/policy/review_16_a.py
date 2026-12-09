# Wave 16a: Morocco, Tunisia and Colombia, from law firm briefings, regulator guidance and local press (French and Spanish, translated).
SOURCES = {
  "MA": [("ash_ma_82", "C&I and Off-Grid Projects Now Operational in Morocco, New Perspectives for the Energy Transition", "Ashurst", "https://www.ashurst.com/en/insights/ci-and-off-grid-projects-now-operational-in-morocco-new-perspectives-for-the-energy-transition", "2026-04-10", "s")],
  "TN": [("wmc_tn_transport", "Electricity from renewables, end of the conflict between STEG and self-production companies?", "WebManagerCenter", "https://www.webmanagercenter.com/2023/12/20/518250/", "2023-12-20", "s"),
         ("aa_tn_grid", "Tunisia electricity, has the country found part of the solution in renewables", "La Presse via allAfrica", "https://fr.allafrica.com/stories/202609100150.html", "2026-09-09", "s")],
  "CO": [("creg_co_3553", "Concept 3553 of 2025 on distributed generation and small-scale self-generation", "CREG, Energy and Gas Regulatory Commission", "https://gestornormativo.creg.gov.co/gestor/entorno/docs/concepto_creg_0003553_2025.htm", "2025-05-02", "p")],
}
RATINGS = [
  ("MA", "ci", "access", "S", "m", "Law 82-21 became workable with its implementing decree of 5 March 2026. It sets a declaration regime for off-grid and low-voltage plants, a connection agreement for 11 kW to 5 MW, and an authorisation regime for larger grid-connected self-generation.", ["ash_ma_82"]),
  ("MA", "ci", "build", "S", "m", "Plants of 11 kW to 5 MW only need a connection agreement, and off-grid or low-voltage plants only a declaration.", ["ash_ma_82"]),
  ("MA", "ci", "stability", "M", "m", "The self-generation law took about three years to become usable, as its implementing decree only came in March 2026.", ["ash_ma_82"]),
  ("TN", "ci", "access", "S", "m", "Since December 2023 a standard contract lets self-producers on the high and medium-voltage grid have STEG carry their power to their own consuming sites.", ["wmc_tn_transport"]),
  ("TN", "ci", "terms", "M", "m", "Surplus power can be sold only to STEG, under the standard transport and purchase contract approved in December 2023.", ["wmc_tn_transport"]),
  ("TN", "ci", "build", "M", "m", "Grid reinforcement and long administrative delays slow projects, as 2026 power cuts showed peak demand above 6,500 MW against under 4,000 MW of output.", ["aa_tn_grid"]),
  ("TN", "utility", "build", "M", "m", "Grid reinforcement and long administrative delays slow renewable projects.", ["aa_tn_grid"]),
  ("CO", "ci", "access", "S", "m", "CREG Resolution 174 of 2021 lets users with up to 1 MW of their own generation supply themselves and deliver surplus to the grid, in urban or rural areas.", ["creg_co_3553"]),
  ("CO", "ci", "build", "S", "l", "Self-generators can connect anywhere that follows the CREG procedure, using a bidirectional hourly meter.", ["creg_co_3553"]),
]
