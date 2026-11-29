// Written guidance for the Tips page: practical habits, a monthly routine and a bill calendar.
// None of it quotes a published statistic; every figure on the site that does is in data.js with its source.

export const TIPS = [
  {
    id: 'pay-yourself',
    title: 'Move savings first, on payday',
    body: 'Set each savings line as an automatic transfer for the day after pay lands. What is left is the spending money, so you cannot forget to save and you do not have to decide each month.',
    tryIt: 'Open the planner and check that the savings lines add up to the same amount your autopays move.',
    link: '#/planner',
  },
  {
    id: 'fixed-first',
    title: 'Know your fixed share',
    body: 'Fixed costs are the ones you cannot change this month. When they take close to half of take-home pay, a surprise bill has little room to land. Track the percentage, and treat lowering it as a goal of its own.',
    tryIt: 'The overview shows the example household’s fixed share. Try cutting a fixed line in the planner to see it move.',
    link: '#/',
  },
  {
    id: 'average-seasonal',
    title: 'Budget seasonal bills at their yearly average',
    body: 'Heating, cooling and back-to-school swing by month. Budgeting the twelve-month average and keeping the difference in checking means a cold February does not look like a failure.',
    tryIt: 'Compare the utilities line across the twelve months on the Categories page.',
    link: '#/categories',
  },
  {
    id: 'sinking',
    title: 'Give irregular costs a sinking fund',
    body: 'Car repairs, a new water heater, holidays and trips are certain to come, just not on a known date. A small monthly transfer into a named fund turns each into a planned purchase.',
    tryIt: 'See how the repairs cushion and trip fund are tracked on the Goals page.',
    link: '#/goals',
  },
  {
    id: 'one-number',
    title: 'Pick one flexible category to watch weekly',
    body: 'Groceries and dining out move the most and are the easiest to adjust. Check one running total on the same weekday instead of reviewing everything every day.',
    tryIt: 'Open Categories and sort by variance to see which line drifted most last month.',
    link: '#/categories',
  },
  {
    id: 'review-fixed',
    title: 'Re-shop one fixed bill each quarter',
    body: 'Phone, internet and insurance are the easy ones to quote again. Put a reminder on the calendar a month before each renewal date so you have time to compare.',
    tryIt: 'Use the bill calendar below to set the reminders.',
    link: '#/tips',
  },
  {
    id: 'cushion',
    title: 'Keep a month-sized buffer in checking',
    body: 'A balance of about one month of spending in the account your bills come from stops small overspends from turning into late fees or card balances. Keep it apart from your savings.',
    tryIt: 'The 12-month page shows how many months the example household ran slightly over or under.',
    link: '#/year',
  },
  {
    id: 'check-sources',
    title: 'Use published averages as a mirror, not a rule',
    body: 'Averages mix very different households. They are useful for spotting a line that looks unusual for you, and then deciding on purpose whether it is worth it.',
    tryIt: 'See where the example household sits against the published figures on the Benchmarks page.',
    link: '#/benchmarks',
  },
];

export const ROUTINE = [
  { id: 'r1', when: 'Weekly, 10 minutes', task: 'Check groceries and dining against the monthly line and move any uncategorised transactions.' },
  { id: 'r2', when: 'On payday', task: 'Confirm the savings autopays ran and the bills account holds enough for the coming two weeks.' },
  { id: 'r3', when: 'End of month', task: 'Record actuals for each category and write down one thing that surprised you.' },
  { id: 'r4', when: 'Start of month', task: 'Set next month’s plan in the planner so income minus spending minus savings equals zero.' },
  { id: 'r5', when: 'Every quarter', task: 'Re-quote one fixed bill (phone, internet or insurance) and check goal progress.' },
  { id: 'r6', when: 'Once a year', task: 'Reset the goal amounts, review the sinking funds and update take-home pay.' },
];

export const CALENDAR = [
  { month: 'January', items: ['Review last year’s totals', 'Set this year’s IRA contribution plan'] },
  { month: 'March', items: ['File taxes and set the refund aside on purpose'] },
  { month: 'May', items: ['Spring home upkeep and any wedding or graduation gifts'] },
  { month: 'June', items: ['Book summer camps; childcare cost goes up'] },
  { month: 'August', items: ['Back-to-school spending'] },
  { month: 'October', items: ['Compare phone and internet plans before winter'] },
  { month: 'November', items: ['Set the holiday spending cap'] },
  { month: 'December', items: ['Top up IRAs to finish the tax year', 'Review insurance renewals'] },
];
