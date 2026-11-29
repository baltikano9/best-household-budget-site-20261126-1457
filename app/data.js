// The budget as data. Everything the site shows comes from BUDGET below.
// The household is an EXAMPLE with its own stated assumptions (invented for this site);
// the benchmarks are published figures checked on 2026-11-29 (see figures-checked.md in the repository).

const flat = (n) => Array(12).fill(n);

export const BUDGET = {
  siteName: 'Tallyhouse',
  currency: 'USD',
  months: ['Nov 2025', 'Dec 2025', 'Jan 2026', 'Feb 2026', 'Mar 2026', 'Apr 2026', 'May 2026', 'Jun 2026', 'Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026'],
  planMonth: 'Dec 2026',

  household: {
    name: 'The Marlowe household',
    isExample: true,
    summary: 'Two adults and one child in a mid-sized US city, one car, a mortgage.',
    assumptions: [
      'Example household invented for this site: none of its numbers are a real family’s records.',
      'Two adults (one salaried, one hourly) and one child aged 6, in a mid-sized US city.',
      'Own a home with a fixed-rate mortgage; the payment includes property tax and home insurance (escrow).',
      'One financed car. Health insurance premiums come out of pay before the take-home figures shown.',
      'Income is take-home pay after tax and payroll deductions, so retirement at work is not counted here.',
      'Actuals cover Nov 2025 to Oct 2026. Savings transfers run on autopay at the planned amounts.',
    ],
  },

  income: [
    { id: 'pay-a', label: 'Jordan: salaried pay, take-home', monthly: 3900 },
    { id: 'pay-b', label: 'Sam: hourly pay, take-home', monthly: 2900 },
  ],
  // Actual money in per month, Nov 2025 to Oct 2026: December includes a net 550 bonus and
  // March includes a 700 tax refund; every other month is the two pay packets alone.
  incomeActual: [6800, 7350, 6800, 6800, 7500, 6800, 6800, 6800, 6800, 6800, 6800, 6800],
  incomeNotes: { 1: 'Includes a 550 net bonus.', 4: 'Includes a 700 tax refund.' },

  groups: [
    { id: 'housing', label: 'Home', color: '#1f4a3d' },
    { id: 'food', label: 'Food', color: '#c98a12' },
    { id: 'transport', label: 'Getting around', color: '#3b6a8f' },
    { id: 'family', label: 'Family and health', color: '#c2503a' },
    { id: 'lifestyle', label: 'Life and fun', color: '#7a4e8a' },
    { id: 'savings', label: 'Savings', color: '#1f8a7e' },
  ],

  // type: fixed (same each month), variable (changes with choices), savings (autopay transfers).
  // bls: which published spending group the category belongs to when compared with the benchmark.
  // monthly: actual amounts, Nov 2025 to Oct 2026; the last value is the last closed month.
  categories: [
    { id: 'mortgage', label: 'Mortgage (with tax and insurance)', group: 'housing', type: 'fixed', bls: 'housing', budget: 1650, monthly: flat(1650), note: 'Principal, interest and escrow. Fixed rate, so it should not move.' },
    { id: 'utilities', label: 'Electric, gas, water, trash', group: 'housing', type: 'fixed', bls: 'housing', budget: 260, monthly: [255, 290, 330, 320, 280, 240, 215, 230, 270, 285, 245, 235], note: 'Budgeted at the yearly average; winter heating and summer cooling swing it.' },
    { id: 'phones', label: 'Internet and two phone lines', group: 'housing', type: 'fixed', bls: 'housing', budget: 150, monthly: flat(150), note: 'Reviewed every autumn for a cheaper plan.' },
    { id: 'household', label: 'Home upkeep and supplies', group: 'housing', type: 'variable', bls: 'housing', budget: 150, monthly: [130, 165, 120, 95, 210, 260, 140, 110, 95, 180, 125, 140], note: 'Cleaning supplies, small repairs, garden. Spring is the busy season.' },

    { id: 'groceries', label: 'Groceries', group: 'food', type: 'variable', bls: 'food', budget: 780, monthly: [805, 830, 760, 745, 790, 775, 770, 760, 790, 815, 770, 768], note: 'Weekly shop plus a monthly bulk trip.' },
    { id: 'dining', label: 'Dining out and takeout', group: 'food', type: 'variable', bls: 'food', budget: 200, monthly: [190, 245, 170, 160, 210, 185, 230, 215, 240, 205, 175, 195], note: 'About one meal out per week.' },

    { id: 'car', label: 'Car payment', group: 'transport', type: 'fixed', bls: 'transportation', budget: 340, monthly: flat(340), note: 'Loan ends in 2028.' },
    { id: 'autoins', label: 'Auto insurance', group: 'transport', type: 'fixed', bls: 'transportation', budget: 165, monthly: flat(165), note: 'Paid monthly; compared with other quotes each renewal.' },
    { id: 'fuel', label: 'Fuel, parking and transit', group: 'transport', type: 'variable', bls: 'transportation', budget: 210, monthly: [205, 215, 225, 200, 210, 220, 225, 235, 240, 230, 205, 198], note: 'Summer road trips push this up.' },

    { id: 'childcare', label: 'After-school care and camps', group: 'family', type: 'fixed', bls: null, budget: 480, monthly: [480, 480, 480, 480, 480, 480, 480, 560, 560, 560, 480, 480], note: 'Summer camp weeks add 80 a month for June to August.' },
    { id: 'kids', label: 'Kids: school, activities, clothes', group: 'family', type: 'variable', bls: null, budget: 120, monthly: [90, 150, 210, 95, 110, 80, 95, 60, 70, 250, 180, 115], note: 'Back-to-school in August and September is the spike.' },
    { id: 'health', label: 'Health: copays and pharmacy', group: 'family', type: 'variable', bls: 'healthcare', budget: 140, monthly: [120, 260, 180, 95, 140, 110, 160, 90, 85, 310, 125, 135], note: 'Premiums are taken from pay, so this is only out-of-pocket costs.' },

    { id: 'clothing', label: 'Adult clothing', group: 'lifestyle', type: 'variable', bls: null, budget: 90, monthly: [70, 210, 95, 60, 110, 130, 85, 60, 70, 145, 95, 80], note: 'Bought in sales, mostly twice a year.' },
    { id: 'fun', label: 'Fun, hobbies and subscriptions', group: 'lifestyle', type: 'variable', bls: 'entertainment', budget: 180, monthly: [175, 260, 170, 165, 180, 195, 185, 230, 205, 190, 175, 178], note: 'Streaming, a gym membership, cinema and day trips.' },
    { id: 'care', label: 'Personal care', group: 'lifestyle', type: 'variable', bls: null, budget: 70, monthly: [65, 80, 70, 65, 70, 75, 60, 70, 75, 70, 68, 72], note: 'Haircuts and toiletries.' },
    { id: 'gifts', label: 'Gifts and giving', group: 'lifestyle', type: 'variable', bls: null, budget: 100, monthly: [95, 380, 70, 65, 110, 140, 260, 90, 85, 95, 100, 105], note: 'December holidays and a May wedding make the two big months.' },
    { id: 'buffer', label: 'Everything else', group: 'lifestyle', type: 'variable', bls: null, budget: 80, monthly: [60, 120, 40, 95, 70, 50, 85, 110, 65, 90, 55, 75], note: 'A small buffer for things that fit no other line.' },

    { id: 's-emergency', label: 'Emergency fund', group: 'savings', type: 'savings', bls: null, budget: 500, monthly: flat(500), note: 'Autopay on the 1st, into a separate savings account.' },
    { id: 's-retire', label: 'IRAs (retirement beyond work plans)', group: 'savings', type: 'savings', bls: null, budget: 500, monthly: flat(500), note: 'Split evenly between the two adults.' },
    { id: 's-college', label: 'College fund (529 plan)', group: 'savings', type: 'savings', bls: null, budget: 225, monthly: flat(225), note: 'For the child, starting at age 6.' },
    { id: 's-sinking', label: 'Car and home repairs fund', group: 'savings', type: 'savings', bls: null, budget: 210, monthly: flat(210), note: 'Covers the surprise water heater so it never lands on a card.' },
    { id: 's-trip', label: 'Summer trip fund', group: 'savings', type: 'savings', bls: null, budget: 200, monthly: flat(200), note: 'A week away in July 2027.' },
  ],

  // Savings goals. saved = balance at the end of Oct 2026. monthly = planned autopay (matches the budget line).
  goals: [
    { id: 'g-emergency', label: 'Emergency fund', category: 's-emergency', target: 24000, saved: 15400, monthly: 500, due: 'Open-ended', why: 'About six months of essentials (mortgage, utilities, phones, car, childcare, groceries, health).', how: 'Keep it in a separate high-yield savings account so it is not touched by accident.' },
    { id: 'g-retire', label: 'IRA contributions, 2026', category: 's-retire', target: 6000, saved: 5000, monthly: 500, due: 'Dec 2026', why: 'Household target of 6,000 for the 2026 tax year.', how: 'Ten of twelve months are done; two more transfers finish the year.' },
    { id: 'g-college', label: 'College fund', category: 's-college', target: 40000, saved: 9800, monthly: 225, due: 'Aug 2038', why: 'A fund for the child by age 18, set before any investment growth.', how: 'At 225 a month the plan reaches the target on contributions alone.' },
    { id: 'g-sinking', label: 'Repairs cushion', category: 's-sinking', target: 6000, saved: 3450, monthly: 210, due: 'Open-ended', why: 'Roof, boiler and car repairs paid from a fund, not a card.', how: 'Refill it after each repair.' },
    { id: 'g-trip', label: 'Summer trip, July 2027', category: 's-trip', target: 2700, saved: 1100, monthly: 200, due: 'Jul 2027', why: 'A week away for three, paid for in cash.', how: 'Eight transfers from Dec 2026 to Jul 2027 reach the full amount.' },
  ],

  // Published figures. Each was fetched on 2026-11-29; sourceUrl is the address that was read.
  benchmarks: [
    {
      id: 'bls-ce-2025',
      title: 'US average household spending, by group',
      sourceName: 'U.S. Bureau of Labor Statistics, Consumer Expenditures Summary (2025 results)',
      sourceUrl: 'https://www.bls.gov/news.release/cesan.nr0.htm',
      year: 2025,
      published: 'Oct 29, 2026',
      checkedAt: '2026-11-29',
      unit: 'share of average annual expenditures',
      totals: { expenditure: 81905, incomeBeforeTax: 110847 },
      amounts: { housing: 27790, food: 10633, transportation: 13492, healthcare: 6470, entertainment: 4084, insurancePensions: 10175 },
      shares: { housing: 33.9, food: 13.0, transportation: 16.5, healthcare: 7.9, entertainment: 5.0, insurancePensions: 12.4 },
      caveat: 'The page notes that two months of 2025 data could not be collected during a federal funding lapse and that BLS adjusted its weights.',
    },
    {
      id: 'eurostat-saving-2025',
      title: 'EU household saving rate',
      sourceName: 'Eurostat, dataset tec00131 (Household saving rate)',
      sourceUrl: 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/tec00131?format=JSON&lang=EN&geo=EU27_2020&geo=EA20&sinceTimePeriod=2020',
      year: 2025,
      published: 'Dataset updated 2026-11-16',
      checkedAt: '2026-11-29',
      unit: 'gross household saving rate, percent',
      values: { 2020: 18.32, 2021: 16.32, 2022: 12.82, 2023: 13.66, 2024: 14.67, 2025: 14.31 },
      caveat: 'This is a gross national-accounts measure for the whole EU-27 (saving as a share of gross disposable income), so it is a rough guide, not a like-for-like target.',
    },
    {
      id: 'eurostat-shares-2022',
      title: 'EU household spending, by purpose',
      sourceName: 'Eurostat, dataset nama_10_co3_p3 (Household final consumption expenditure by purpose)',
      sourceUrl: 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nama_10_co3_p3?format=JSON&lang=EN&geo=EU27_2020&unit=PC_TOT&sinceTimePeriod=2022',
      year: 2022,
      published: 'Dataset updated 2026-11-24',
      checkedAt: '2026-11-29',
      unit: 'percentage of total household consumption, EU-27',
      shares: [
        { label: 'Housing, water, electricity, gas and other fuels', value: 24.1 },
        { label: 'Food and non-alcoholic beverages', value: 13.6 },
        { label: 'Transport', value: 12.5 },
        { label: 'Miscellaneous goods and services', value: 11.3 },
        { label: 'Restaurants and hotels', value: 8.5 },
        { label: 'Recreation and culture', value: 8.4 },
        { label: 'Furnishings, equipment and household maintenance', value: 5.8 },
        { label: 'Health', value: 4.5 },
        { label: 'Clothing and footwear', value: 4.3 },
        { label: 'Alcoholic beverages, tobacco and narcotics', value: 4.0 },
        { label: 'Communications', value: 2.3 },
        { label: 'Education', value: 0.8 },
      ],
      caveat: 'The latest year with values in this dataset when it was read was 2022. The twelve shares add to 100.1 because of rounding.',
    },
  ],
};
