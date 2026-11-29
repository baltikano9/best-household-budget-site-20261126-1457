# Check log: published figures on the site

Every published figure on the site was read in this build session on 2026-11-29 (JST). The example household's own numbers (Marlowe household: income, categories, 12 months, goals) are invented assumptions and are not listed here.

| # | Figure | Source read | Checked (JST) | What it showed |
|---|--------|-------------|---------------|----------------|
| 1 | US average annual spending, income and group shares, 2025 | https://www.bls.gov/news.release/cesan.nr0.htm (BLS "Consumer Expenditures Summary - 2025 A01 Results", release dated Oct 29, 2026), read with the web-fetch tool | 2026-11-29 about 09:48 | Average annual expenditures $81,905; income before taxes $110,847; Housing $27,790 (33.9%), Food $10,633 (13.0%), Transportation $13,492 (16.5%), Healthcare $6,470 (7.9%), Entertainment $4,084 (5.0%), Personal insurance and pensions $10,175 (12.4%). The page carries a note that Oct and Nov 2025 data could not be collected during a federal funding lapse. |
| 2 | EU-27 gross household saving rate, 2020 to 2025 | https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/tec00131?format=JSON&lang=EN&geo=EU27_2020&geo=EA20&sinceTimePeriod=2020 (curl, HTTP 200; dataset updated 2026-11-16) | 2026-11-29 09:46 | EU27_2020: 2020 18.32, 2021 16.32, 2022 12.82, 2023 13.66, 2024 14.67, 2025 14.31 (percent). No EA20 values were returned. |
| 3 | EU-27 household consumption by purpose, share of total, 2022 | https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nama_10_co3_p3?format=JSON&lang=EN&geo=EU27_2020&unit=PC_TOT&sinceTimePeriod=2022 (curl, HTTP 200; dataset updated 2026-11-24) | 2026-11-29 09:45 | 2022 only had values (2023 to 2025 were empty): Food 13.6, Alcohol/tobacco 4.0, Clothing 4.3, Housing/utilities 24.1, Furnishings 5.8, Health 4.5, Transport 12.5, Communications 2.3, Recreation 8.4, Education 0.8, Restaurants/hotels 8.5, Miscellaneous 11.3 (sum 100.1, rounding). |

Notes
- BLS pages returned HTTP 403 to curl, so figure 1 was read with the web-fetch tool instead; the other two came straight from curl.
- Derived on the site (not published): the "restated" US shares divide each BLS share by 87.6 (100 minus the 12.4% pensions and insurance), and the Marlowe shares divide each group's plan by its 5,165 of non-savings spending.
- Not used because no source showed them: any saving-rate or spending figure for a country other than those above.
