// Dataset metadata. Bump DATA_VERSION and add a changelog entry whenever /data changes.
export const DATA_VERSION = "2026.12.5";

/** The date the dataset was last compiled. "Last 30 days" style stats are measured from here. */
export const DATA_AS_OF = "2026-12-22";

export const changelog: { version: string; date: string; changes: string[] }[] = [
  {
    version: "2026.12.5",
    date: "2026-12-22",
    changes: [
      "23 new deals were added, including Arevon's US$566 million Cormorant battery financing, a conditional US$4.8 billion DOE loan for Fervo's Cape Station, Iberdrola buying 403 MW of Greek wind and AMEA Power's battery financing in Egypt. Some were read in Spanish and French.",
      "6 policy events were added, covering the Bundesrat's approval of Germany's EEG 2027, Korea's last RPS onshore wind auction, Egypt's 1 GW factory rooftop programme, an Algerian battery tender, new Indian module efficiency rules and Brazil's offshore wind decree.",
    ],
  },
  {
    version: "2026.12.4",
    date: "2026-12-14",
    changes: [
      "16 new deals were added, including fund closes from Equitix and CIP, the West Burton solar financial close, TotalEnergies raising its stake in Casa dos Ventos and battery deals in Germany, Texas and South Africa. Some were read in Spanish and German.",
      "7 policy events were added, covering Germany's EEG 2027 and grid package, a new US federal law, Korea's offshore wind auction, DEWA's seventh solar park phase, Brazil's second battery auction and Ireland's RESS 6 results.",
      "18 more Not Rated answers were filled from trade.gov guides, development bank releases and national news reports. Not Yet Reviewed deal-type verdicts fell from 34 to 27.",
    ],
  },
  {
    version: "2026.12.3",
    date: "2026-12-09",
    changes: [
      "122 Not Rated answers across 44 markets were filled from ICLG and Global Legal Insights country chapters, ACER's 2025 PPA country sheets, the OECD FDI Regulatory Restrictiveness Index, trade.gov guides, national regulations and law firm briefings. Not Yet Reviewed deal-type verdicts fell from 93 to 34.",
      "Every newly filled answer is logged in each country's rating change log with its reason and source.",
    ],
  },
  {
    version: "2026.12.2",
    date: "2026-12-09",
    changes: [
      "26 new deals from 24 November to 9 December, including TotalEnergies' 7 GW Enerparc purchase, ib vogt's sale of its 4 GW Australian business to HSBC Asset Management, Ormat's US$340 million Coso purchase, and deals read in Spanish and German.",
      "TotalEnergies' purchase of Shell's European onshore renewables is now marked completed.",
      "Eight new policy changes, including Brazil's first battery auction results, Germany's EEG 2027 compromise and November onshore wind tender, Germany's offshore site hand-back plan and the Philippines' first energy storage rules. Spain's data centre decree and Italy's MACSE auction entries were updated.",
    ],
  },
  {
    version: "2026.12.1",
    date: "2026-12-01",
    changes: [
      "Eight new deals, including TotalEnergies' purchase of the 450 MW Steeple project from RES, financial close on La Alegría Solar in Mexico, and METLEN's US$865 million Chile sale (read in Spanish).",
      "24 policy changes added, many read in Spanish and Vietnamese and translated, including Argentina's AlmaGBA battery awards, Italy's MACSE storage auction, Vietnam's 2026 price ceilings and France's proposal to end early solar feed-in contracts.",
      "France's direction changed to Worsening on both deal types after the feed-in contract proposal.",
    ],
  },
  {
    version: "2026.11.10",
    date: "2026-11-29",
    changes: [
      "Ten more policy markets reviewed (Argentina, Bangladesh, Canada, Croatia, Dominican Republic, Ghana, Namibia, Nepal, Nigeria and Serbia), for 77 in total.",
      "81 policy changes added from the Climate Policy Database (CC BY 4.0), including plans, laws and targets that have reached their end date.",
      "Policy statuses are now Active, Upcoming, Announced, Proposed, Suspended, Expired or Repealed. Momentum reads Improving, Stable or Worsening.",
    ],
  },
  {
    version: "2026.11.9",
    date: "2026-11-29",
    changes: [
      "The Policy page is now a policy explorer. Each market shows its current ratings, momentum over 24 months, its latest update and its pipeline, with an expandable timeline.",
      "Every policy change now has a status (In Force, Announced, Planned, Under Consultation, Draft or Repealed), an effect and a scope. Targets carry the year they are due.",
      "Pipeline items added from sources read in full, including Germany's EEG 2027 bill, the UK's Allocation Round 8, South Africa's IRP 2025 and the Philippines' offshore wind auction.",
    ],
  },
  {
    version: "2026.11.8",
    date: "2026-11-28",
    changes: [
      "Policy Review now covers 67 markets, with 18 added from news reporting, including Australia, Türkiye, the Netherlands, Belgium, Ireland, Kazakhstan and several African and Gulf markets.",
      "About 120 dated policy changes added from news in English and other languages (Indonesian, Vietnamese, Portuguese, Spanish, German, Polish, Italian, Swedish, Greek, Hungarian, Turkish and Chinese), translated into English with the original title kept.",
      "Policy changes now follow the same rolling five-year window as deals, and announced future changes are kept.",
      "Country pages show a self-hosted landmark photograph of each country.",
    ],
  },
  {
    version: "2026.11.7",
    date: "2026-11-28",
    changes: [
      "6 new deals from 26 to 27 November 2026, including financial close for Statera's Exeter battery and Lyra Energy's Noko solar plant.",
      "Policy Reviews for 41 more markets across Europe, the Americas, Africa, the Middle East and Asia, from 2026 and 2024 legal guides, US government country guides, official sources and trade press. Questions the sources could not settle are marked Not rated and listed on each page.",
    ],
  },
  {
    version: "2026.11.6",
    date: "2026-11-26",
    changes: [
      "PROFITS scores are replaced by the Policy Review, with researched verdicts for utility-scale and C&I deals, six investor questions, red flags and sources.",
      "First reviews published for Singapore, Vietnam, the Philippines, Malaysia, Thailand, Indonesia, South Korea and Taiwan. Other countries show Not yet reviewed.",
    ],
  },
  {
    version: "2026.11.5",
    date: "2026-11-26",
    changes: [
      "47 new deals from 9 to 26 November 2026, found across press-release wires, energy news sites and lenders' own announcements. Each deal page links to the news it came from.",
      "Deals are now kept for a rolling five years, and older records are deleted automatically every day.",
      "Removed the Projects section.",
    ],
  },
  {
    version: "2026.11.4",
    date: "2026-11-11",
    changes: [
      "PROFITS scores for 195 countries, computed from World Bank governance and development indicators, IRENA statistics and the deal record. The policy heatmap is back.",
      "68 deals from company press releases (January to October 2026), with project details and context written in our own words and a link to each release.",
    ],
  },
  {
    version: "2026.11.3",
    date: "2026-11-11",
    changes: [
      "Removed all sample projects, deals, research and placeholder policy scores.",
      "Added 404 renewable energy financings from development lenders' published IATI data (ADB, EIB, BII, AFD, AfDB, GCF, IDB).",
      "Region pages now use official IRENA statistics. The home globe shows each country's renewable share of electricity.",
    ],
  },
  {
    version: "2026.11.2",
    date: "2026-11-11",
    changes: [
      "Added global installed renewable capacity by technology, 2000 to 2025, from IRENA via Our World in Data.",
      "Added the US EIA International Energy Outlook 2023 projections of world renewable capacity to 2050, in three scenarios.",
      "Added official IRENA capacity and generation statistics for 224 countries, 2000 to 2025, with a page for every country.",
      "Added 102 real World Bank renewable energy financings (2015 to 2024) in 54 countries, each linked to its official project page.",
    ],
  },
  {
    version: "2026.11.1",
    date: "2026-11-11",
    changes: [
      "Refocused on deals and investment, with news items removed.",
      "Added 20 sample deals (45 in total) and recent milestones to 17 sample projects.",
      "Added PROFITS policy scores for 40 countries (illustrative placeholders).",
    ],
  },
  {
    version: "2026.11.0",
    date: "2026-11-10",
    changes: [
      "First beta release.",
      "62 sample projects, 25 sample deals, 25 sample news items and 12 sample research items (news later removed).",
      "All records are illustrative sample data.",
    ],
  },
];
