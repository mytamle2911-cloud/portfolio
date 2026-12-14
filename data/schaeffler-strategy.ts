// Strategic and financial assumptions supplied in the Schaeffler GTM brief.
export const personas = [
  {
    segment: 'B2B',
    title: 'The Strategic Retailer',
    profile: 'Automotive spare parts retailer',
    goals: 'Diversify into EV products, build commercial opportunities and maintain customer trust.',
    friction: 'Declining demand for mechanical parts, price competition and low-quality charging accessories.',
    value: 'A differentiated EV product backed by technical expertise and a trusted brand.',
  },
  {
    segment: 'B2C',
    title: 'The Safety-First EV Owner',
    profile: 'EV owner who values convenient home charging',
    goals: 'Charge at home, understand charging conditions and feel more confident about electrical safety.',
    friction: 'Limited visibility into electrical conditions, concerns about overnight charging and little proactive monitoring.',
    value: 'Connected charging monitoring and proposed protection.',
  },
];

export const phases = [
  {
    name: 'Trigger', months: 'Months 1–3', duration: 3,
    goal: 'Build awareness of home-charging risks and introduce E-Guard.',
    activities: 'Risk and product videos, expert PR and education, QR touchpoints, in-store demos and point-of-sale materials, EV community outreach.',
    targets: ['2M reach', '1.5M video views', '100 retail touchpoints'],
  },
  {
    name: 'Engage', months: 'Months 4–6', duration: 3,
    goal: 'Build trust and generate qualified leads.',
    activities: 'EV Home Safety Check, technical workshops, consultations, lead forms and installer training.',
    targets: ['800 leads', '4% traffic-to-lead conversion', '100 installers trained'],
  },
  {
    name: 'Convert', months: 'Months 7–12', duration: 6,
    goal: 'Turn qualified interest into purchases.',
    activities: 'Personalized follow-up, home electrical assessment by qualified technicians, partner-assisted sales, charger add-ons and bundles, customer reviews and social proof.',
    targets: ['300–350 units in launch month', '50% of sales from retail', '20+ customer reviews'],
  },
];

export const expansion = [
  ['Year 1', 'Market Entry', 'Awareness, customer education, leads and initial adoption.'],
  ['Year 2', 'Expansion', 'Broader distribution, partner channels and referrals.'],
  ['Year 3', 'Sustainable Growth', 'Explore B2B partnerships, educational content and installer network development.'],
];

export const financials = {
  productionCost: 1_036_000,
  distributorPrice: 2_200_000,
  retailRange: [2_990_000, 3_490_000],
  initialInvestment: 12.015, // VND billions
  projection: [
    { year: 2027, stage: 'Pilot', units: 3_000 },
    { year: 2028, stage: 'Expansion', units: 16_000 },
    { year: 2029, stage: 'Growth', units: 24_000 },
  ],
};
