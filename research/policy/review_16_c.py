# Wave 16c: Qatar and Sri Lanka from official sources.
SOURCES = {
  "QA": [("iq_qa_own", "100% Foreign Ownership in Qatar", "Invest Qatar", "https://www.invest.qa/en/resources/laws-and-regulations/foreign-ownership", None, "p")],
  "LK": [("ceb_lk_165", "Request for proposals for 165 MW AC ground-mounted solar PV plants, tender TR/REP&PM/ICB/2023/006/C", "Ceylon Electricity Board", "https://www.ceb.lk/front_img/tender_pdf/240202100201Paper_Advertisement_All_GSS_English_165MW_Solar.pdf", "2024-02-02", "p")],
}
RATINGS = [
  ("QA", "utility", "ownership", "S", "m", "Law 1 of 2019 allows fully foreign-owned companies, with protection against expropriation and the right to repatriate profits.", ["iq_qa_own"]),
  ("QA", "ci", "ownership", "S", "m", "The same foreign investment law and profit repatriation rights apply.", ["iq_qa_own"]),
  ("LK", "utility", "access", "S", "m", "The Ceylon Electricity Board procures new renewable capacity through international competitive bidding, such as its 165 MW ground-mounted solar tender in 2024.", ["ceb_lk_165"]),
  ("LK", "utility", "terms", "S", "m", "Winning projects get 20-year build, own and operate PPAs with the Ceylon Electricity Board.", ["ceb_lk_165"]),
  ("LK", "utility", "build", "M", "l", "Projects can only connect up to the capacity left at each listed grid substation.", ["ceb_lk_165"]),
]
