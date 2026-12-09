# Update of 2026-12-09: policy news read in English, Spanish and German (translated).
SQ = "SolarQuarter"
EPE = "El Periódico de la Energía"
CEW = "Clean Energy Wire"
EVENTS = [
  ("BR", "2026-12", "auction", "positive", "First battery capacity auction awards about 2,170 MW to 69 projects from 24 companies", ["utility"],
   ("epe_br_lrcap", "Brazil awards battery projects with a total investment of 2.66 billion dollars", EPE, "https://elperiodicodelaenergia.com/brasil-adjudica-proyectos-de-baterias-con-una-inversion-total-de-2-660-millones-de-dolares/", "2026-12-03", "s", "es", "Brasil adjudica proyectos de baterías con una inversión total de 2.660 millones de dólares"),
   {"status": "active", "detail": "ANEEL's auction gives 15-year capacity reserve contracts from August 2028 for about 2.66 billion dollars of investment in nine states. Winners must assemble part of the systems in Brazil and hire local staff."}),
  ("DE", "2026-12-08", "law", "positive", "Coalition agrees a compromise on the EEG 2027 reform and grid package, aiming for adoption before year end", ["utility", "ci"],
   ("cew_de_eeg", "Germany's coalition parties make push for last-minute adoption of renewables support reform", CEW, "https://www.cleanenergywire.org/news/germanys-coalition-parties-make-push-last-minute-adoption-renewables-support-reform", "2026-12-09", "s"),
   {"status": "announced", "detail": "The law must be renewed before the European Commission's state aid approval for the current scheme ends with 2026. Solarserver reports the compromise keeps feed-in tariffs for small solar up to 20 kW and adds a tender segment for community energy."}),
  ("DE", "2026-12-01", "auction", "positive", "November onshore wind tender awards 2,518 MW at an average 4.48 cents per kWh, down from 4.79", ["utility"],
   ("ss_de_wind", "Onshore wind tender in November 2026", "Solarserver", "https://www.solarserver.de/2026/12/01/ausschreibung-wind-an-land-kosten-fuer-windstrom-sinken-weiter/", "2026-12-01", "s", "de", "Ausschreibung Wind an Land im November 2026"),
   {"status": "active", "detail": "The Federal Network Agency received 490 bids for 5,833 MW against 2,495 MW offered, and awarded 228. Every onshore wind round in 2026 was oversubscribed."}),
  ("DE", "2026-12-03", "law", "mixed", "Cabinet lets developers hand back offshore wind sites won in 2023 and 2024 for reallocation in special tenders", ["utility"],
   ("cew_de_off", "Germany to let oil majors hand back offshore wind sites, plans new tender", CEW, "https://www.cleanenergywire.org/news/germany-let-oil-majors-hand-back-offshore-wind-sites-plans-new-tender", "2026-12-03", "s"),
   {"status": "proposed", "detail": "The amendment to the Offshore Wind Energy Act gives a one-off exit for sites bid for at high prices, after TotalEnergies and BP pledged 12.6 billion euros in 2023 and later sought to withdraw. Returned sites would be retendered with the current holders excluded."}),
  ("AR", "2025-12", "auction", "positive", "Government prepares AlmaSADI, a national battery tender of about 500 to 600 MW", ["utility"],
   ("ee_ar_sadi", "New tender ahead, Argentina prepares to contract more battery projects", "Energía Estratégica", "https://www.energiaestrategica.com/strategicenergy/es/notes/nueva-licitacion-en-puerta-argentina-se-prepara-para-contratar-mas-proyectos-de-baterias", "2025-12-02", "s", "es", "Nueva licitación en puerta: Argentina se prepara para contratar más proyectos de baterías"),
   {"status": "announced", "detail": "After AlmaGBA awarded more than 700 MW in Buenos Aires, the tender would place batteries at critical nodes of the national grid to replace forced fossil generation."}),
  ("NP", "2026-12", "plan", "positive", "Draft National Solar Energy Roadmap targets 4,026 MW of solar by 2030 and 9,801 MW by 2040", ["utility", "ci"],
   ("sq_np_road", "Nepal Targets 9,801 MW Solar Capacity By 2040 With INR 558 Billion Investment Plan", SQ, "https://solarquarter.com/2026/12/01/nepal-targets-9801-mw-solar-capacity-by-2040-with-inr-558-billion-investment-plan/", "2026-12-01", "s"),
   {"status": "proposed", "detail": "Presented by the energy ministry and the International Solar Alliance, the roadmap seeks more than 558 billion rupees of investment to reduce reliance on hydropower."}),
  ("OM", "2026-12", "plan", "positive", "Seven-year statement plans 15.9 GW of solar and wind by 2032, including an 1,800 MW wind project", ["utility"],
   ("sq_om_7y", "Oman Targets 20.7 GW Renewable Energy Pipeline With 1,800 MW Wind Project By 2032", SQ, "https://solarquarter.com/2026/12/02/oman-targets-20-7-gw-renewable-energy-pipeline-with-1800-mw-wind-project-by-2032/", "2026-12-02", "s"),
   {"status": "announced", "expected": "2032-12-31", "detail": "Nama PWP's 2026 to 2032 statement lifts standalone solar and wind from 1,550 MW in 2025 to 15,930 MW, with round-the-clock projects with storage adding about 4.8 GW more."}),
  ("PH", "2026-11-12", "decree", "positive", "Energy Regulatory Commission issues the first comprehensive rules for energy storage", ["utility", "ci"],
   ("eb_ph_ess", "Philippines issues first comprehensive rules for energy storage", "Eco-Business", "https://www.eco-business.com/news/philippines-issues-first-comprehensive-rules-for-energy-storage/", "2026-12-09", "s"),
   {"status": "active", "detail": "Approved on 12 November and released in December, the rules set how storage is licensed, connected, paid for and operated, so a battery can earn from each service it provides."}),
]
