# Sources for deals and policy updates

Checked on 2026-12-01. Re-check robots.txt before adding a site.

## IEA Policies Database
The policy pages at www.iea.org/policies (including the Power, Economy-wide and Just and
Inclusive Energy Transitions filters) sit behind a Cloudflare challenge, and api.iea.org
disallows all crawlers in its robots.txt. They are not read automatically. The Climate
Policy Database (NewClimate Institute, CC BY 4.0) is used instead and often cites IEA pages.

## Deals
- scripts/collect-deal-news.py (PR Newswire sitemaps)
- scripts/collect-news-sitemaps.py (English trade press)
- scripts/collect-multilingual-news.py (Spanish, Portuguese, German, French, Indonesian, Korean, Vietnamese)
- scripts/add-deals-by-hand.mjs to record deals read in full

## Policy
- research/policy/addev.py with a news_NN file per update
- research/policy/cpd_import.py for the Climate Policy Database
- The same multilingual collector, plus local-language web searches for markets the sitemaps miss

## Blocked or excluded
chambers.com, pv-magazine, law.asia, energias-renovables.com (block Claude); state.gov, Lex Mundi (403);
EUR-Lex (WAF); iea.org (Cloudflare); api.iea.org (robots disallow); Mercom Insider pages are paywalled.
