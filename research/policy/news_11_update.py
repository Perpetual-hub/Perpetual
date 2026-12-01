# Update of 2026-12-01: policy changes read in Spanish-language trade press (translated) and other news.
EE = "Energía Estratégica"
EPE = "El Periódico de la Energía"
def ee(sid, title_en, slug, pub, orig):
    return (sid, title_en, EE, f"https://energiaestrategica.com/strategicenergy/es/notes/{slug}", pub, "s", "es", orig)

EVENTS = [
  ("AR", "2025-09-01", "auction", "positive", "AlmaGBA, Argentina's first standalone battery tender, awards 667 MW to ten projects", ["utility"],
   ee("ee_ar_alma", "Winners of Argentina's AlmaGBA tender, more than 600 MW of batteries awarded", "ganadores-de-la-licitacion-almagba-de-argentina-en-exclusiva-el-detalle-de-mas-de-600-mw-bess-adjudicados", "2025-09-01", "Ganadores de la licitación AlmaGBA de Argentina: en exclusiva el detalle de más de 600 MW BESS adjudicados"),
   {"status": "active", "detail": "The Energy Secretariat awarded ten projects from Aluar, Central Puerto, Coral Energía, Genneia, MSU Green Energy, Rowing and YPF Luz, above the 500 MW sought, for more than 540 million US dollars of investment. Projects are due to run within 12 to 18 months."}),
  ("AR", "2025-10-08", "other", "mixed", "Energy Secretariat says new renewable and storage tenders are possible, but the state will not be the buyer", ["utility"],
   ee("ee_ar_offt", "Argentina's government opens the door to new renewable and battery tenders, but without being the offtaker", "el-gobierno-de-argentina-abre-las-puertas-a-nuevas-licitaciones-renovables-y-bess-pero-sin-ser-el-offtaker", "2025-10-08", "El gobierno de Argentina abre las puertas a nuevas licitaciones renovables y BESS, pero sin ser el offtaker"),
   {"status": "active", "detail": "Under the wholesale market reform, large users are expected to contract their own power, and neither the state nor CAMMESA will act as offtaker. The secretary said a central tender like AlmaGBA could be repeated if the private market does not move."}),

  ("DO", "2025-09", "auction", "positive", "Distributors launch a 600 MW renewable tender that makes battery storage mandatory", ["utility"],
   ee("ee_do_ten", "What prices to expect in the Dominican Republic's new renewable tender", "que-precios-esperar-en-la-nueva-licitacion-renovable-de-republica-dominicana", "2025-09-15", "¿Qué precios esperar en la nueva licitación renovable de República Dominicana?"),
   {"status": "active", "detail": "The tender for up to 600 MW of new generation is the first in the Caribbean to require battery storage in every awarded project."}),
  ("DO", "2026-01", "decree", "mixed", "Electricity regulator sets mandatory technical rules for batteries in renewable projects", ["utility"],
   ee("ee_do_sie", "Dominican Republic launches a mandatory technical framework for batteries", "republica-dominicana-lanzo-un-marco-tecnico-obligatorio-para-baterias-que-detalles-deben-considerar-los-proyectos", "2026-01-05", "República Dominicana lanzó un marco técnico obligatorio para baterías: ¿Qué detalles deben considerar los proyectos?"),
   {"status": "active", "detail": "Resolutions SIE-164-2025-MEM and SIE-178-2025-MEM require batteries in renewable plants to provide grid forming, black start, voltage and fast frequency support, and cap ramp rates. How these services will be paid is not yet defined."}),
  ("DO", "2026-02", "decree", "positive", "Decree 55-26 turns the transmission company ETED into a state corporation able to run standalone batteries", ["utility"],
   ee("ee_do_eted", "Dominican Republic enables a new legal framework for batteries as its transmission company is transformed", "republica-dominicana-habilita-un-nuevo-marco-legal-para-baterias-en-medio-de-la-transformacion-de-su-empresa-de-transmision", "2026-02-05", "República Dominicana habilita un nuevo marco legal para baterías en medio de la transformación de su empresa de transmisión"),
   {"status": "active", "detail": "ETED gains operating autonomy and a wider remit that includes ancillary services, which lets it add grid-connected batteries without a change in law."}),
  ("DO", "2026-02-20", "auction", "positive", "Bids open for the 600 MW renewable and battery tender, with 32 projects entered", ["utility"],
   ee("ee_do_bids", "Dominican Republic opens bids today for the 600 MW tender with batteries", "republica-dominicana-abre-hoy-las-ofertas-para-adjudicar-la-licitacion-de-600-mw-con-bess", "2026-02-20", "República Dominicana abre hoy las ofertas para adjudicar la licitación de 600 MW con BESS"),
   {"status": "active", "detail": "Tender EDES-LP-NGR-01-2025 drew 32 solar and wind projects with about 2,960 MWp, almost five times the capacity on offer, for long-term contracts."}),

  ("BR", "2025-08-12", "other", "positive", "ANEEL publishes preliminary rules for energy storage, treating batteries as grid users", ["utility", "ci"],
   ee("ee_br_aneel", "ANEEL sets preliminary bases for storage systems in Brazil", "aneel-fija-las-bases-preliminares-para-sistemas-de-almacenamiento-en-brasil", "2025-08-12", "ANEEL fija las bases preliminares para sistemas de almacenamiento en Brasil"),
   {"status": "proposed", "detail": "A technical note from the second consultation phase sets out access criteria and grid use contracts for storage. A third phase will cover aggregators and price formation."}),
  ("BR", "2026-03", "auction", "positive", "Government confirms Brazil's first battery capacity auction, LRCAP Storage, for April 2026", ["utility"],
   ee("ee_br_lrcap", "Brazil's government sets a month for the first battery auction despite delays", "el-gobierno-de-brasil-fija-mes-para-el-lanzamiento-de-la-primera-subasta-de-baterias-pese-a-las-demoras", "2026-03-13", "El Gobierno de Brasil fija mes para el lanzamiento de la primera subasta de baterías pese a las demoras"),
   {"status": "announced", "detail": "The energy minister said the auction would launch in April 2026. The rules went to consultation in November 2025, with a 30 MW minimum, four hours of full output and central dispatch by the system operator."}),

  ("CO", "2025-09", "other", "positive", "CREG consults on rules to integrate battery storage into the grid and power market", ["utility"],
   ee("ee_co_creg", "CREG publishes a draft resolution to integrate battery projects in Colombia", "la-creg-publico-un-nuevo-proyecto-de-resolucion-para-la-integracion-de-proyectos-bess-en-colombia", "2025-09-22", "La CREG publicó un nuevo proyecto de resolución para la integración de proyectos BESS en Colombia"),
   {"status": "proposed", "detail": "Draft Resolution 701-103 of 2025 would recognise batteries as network assets when they relieve congestion, require the planning unit UPME to include them in the expansion plan, and set efficiency and availability standards."}),

  ("AU", "2026-02-13", "auction", "positive", "New South Wales long-duration storage tender awards 1.17 GW and 11.98 GWh, a national record", ["utility"],
   ee("ee_au_ldes", "Australia awards 11.98 GWh of battery projects in a record tender", "australia-adjudica-1198-gwh-de-proyectos-bess-en-una-licitacion-record-para-el-pais", "2026-02-13", "Australia adjudica 11,98 GWh de proyectos BESS en una licitación récord para el país"),
   {"status": "active", "detail": "AusEnergy Services Limited awarded six lithium-ion projects, 117% of the indicative size, taking contracted storage under the NSW roadmap to 30 GWh and meeting its 2030 long-duration target early."}),

  ("IT", "2026-11-24", "auction", "positive", "MACSE storage auction awards 16 GWh of batteries for delivery in 2029", ["utility"],
   ("epe_it_macse", "Enel sweeps Italy's MACSE battery auction", EPE, "https://elperiodicodelaenergia.com/enel-arrasa-en-la-ultima-subasta-de-baterias-de-italia-se-adjudica-casi-la-mitad-de-los-16-gwh/", "2026-11-27", "s", "es", "Enel arrasa en la subasta de baterías MACSE de Italia"),
   {"status": "upcoming", "expected": "2029-01-01", "detail": "Terna's auction allocated 16,000 MWh, all in southern Italy and the islands. Enel won 7,336 MWh, about 45.9%, including the largest project at Corigliano Rossano."}),

  ("PL", "2026-06-08", "plan", "positive", "Council of Ministers approves the National Energy and Climate Plan, with 30 to 32% renewables by 2030", ["utility", "ci"],
   ("epe_pl", "Solar in Poland, auctions, PPAs and batteries", EPE, "https://elperiodicodelaenergia.com/la-fotovoltaica-arrasa-en-las-subastas-de-polonia-y-cambia-el-valor-de-los-ppa-y-las-baterias/", "2026-11-26", "s", "es", "Fotovoltaica en Polonia: subastas, PPA y baterías"),
   {"status": "active", "detail": "The plan sets a renewable share of 30 to 32% of gross final energy consumption for 2030, alongside the auction system that supports new renewable generation. Coal still produced about 61% of Poland's power in 2025."}),

  ("US", "2026-11", "law", "positive", "Senate passes a permitting reform bill that would stop future administrations arbitrarily revoking approved projects", ["utility"],
   ("epe_us", "Offshore wind, the US shields its permits with a reform", EPE, "https://elperiodicodelaenergia.com/eeuu-prepara-una-reforma-de-los-permisos-de-infraestructura-que-blinda-los-proyectos-eolicos-marinos/", "2026-11-25", "s", "es", "Eólica marina: EEUU blinda sus permisos con una reforma"),
   {"status": "proposed", "detail": "The bill would overhaul federal infrastructure permitting and includes a Democratic provision protecting approved projects, including offshore wind, from being reversed. It moved to the House for a final vote before the new Congress in January."}),

  ("CL", "2025-07-11", "decree", "positive", "Consultation opens on changing the small-scale generation rules to let batteries sell energy and capacity", ["utility"],
   ee("ee_cl_pmgd", "Chile opens a consultation to change the PMGD rules and allow batteries", "fin-al-precio-estabilizado-gobierno-chileno-abre-consulta-para-modificar-el-reglamento-pmgd-y-permitir-participacion-bess", "2025-07-11", "¿Fin al precio estabilizado? Gobierno chileno abre consulta para modificar el reglamento PMGD y permitir participación BESS"),
   {"status": "proposed", "detail": "The amendment to Supreme Decree 88 would let batteries at small distributed plants inject power using spare grid capacity in set time blocks, with charging capacity adjusted to regulated demand."}),

  ("ES", "2025-08", "auction", "positive", "RENOINN programme awards 148.5 million euros to 199 innovative renewable projects with storage", ["utility", "ci"],
   ee("ee_es_renoinn", "MITECO allocates 148 million to 199 pioneering projects with agrivoltaic storage", "el-miteco-destina-148-millones-a-199-proyectos-pioneros-con-almacenamiento-agrovoltaico-energias-renovables-en-infraestructuras-y-bombas-de-calor", "2025-08-06", "El MITECO destina 148 millones a 199 proyectos pioneros con almacenamiento agrovoltaico, energías renovables en infraestructuras y bombas de calor"),
   {"status": "active", "detail": "Recovery plan funds support agrivoltaics, floating solar and solar built into infrastructure, all with storage, adding 299.6 MW of generation and 351.6 MWh of storage."}),
  ("ES", "2026-01", "law", "positive", "Andalusia halves permitting times for battery storage hybridised with renewable plants", ["utility"],
   ee("ee_es_and", "Andalusia speeds up hybrid storage with an urgent procedure", "andalucia-pisa-el-acelerador-en-storage-la-junta-lanza-decreto-para-agilizar-el-almacenamiento-hibridado", "2026-01-16", "Andalucía pisa el acelerador en storage: la Junta lanza decreto para agilizar el almacenamiento hibridado"),
   {"status": "active", "detail": "Under Law 4/2025 the regional government applies an urgent procedure to hybrid battery projects exempt from environmental assessment, halving administrative deadlines."}),
]
