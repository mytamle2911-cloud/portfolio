export const projects = [
  {
    title: 'AI Ticket Agent', category: 'Graduation Prototype', subtitle: 'AI-powered L2 incident support',
    result: '25 scenarios across 8 source systems', repo: 'ai-ticket-agent', demo: 'https://ai-ticket-agent-beta.vercel.app',
    problem: 'Support consultants search fragmented documentation and past tickets to investigate incidents.',
    action: 'Defined an evidence-led workflow with human approval and a knowledge review step.',
    solution: 'Built a prototype that verifies evidence and drafts reusable knowledge.',
    theme: 'signal',
  },
  {
    title: 'cà phuê', category: 'Personal Project', subtitle: 'Café discovery & reservations',
    result: 'MVP covering three user workflows', repo: 'ai-cafe-finder',
    problem: 'Café-goers struggle to check availability and amenities across fragmented listings.',
    action: 'Mapped customer, partner, and admin workflows and defined access requirements.',
    solution: 'Built a two-sided MVP with natural-language search and reservations.',
    theme: 'cafe',
  },
  {
    title: 'DIGI', category: 'Startup Product', subtitle: 'AI & digital literacy for ages 11–18',
    result: 'Pilot input from 52 students and 15 parents', repo: 'digi-edtech-product', demo: 'https://ai-unlocked-app-17964.lovable.app/home',
    problem: 'Students encounter AI tools daily and need more opportunities to practice using them.',
    action: 'As co-founder, helped scope the MVP and led pilot validation with students and parents.',
    solution: 'Designed a mobile-first prototype with short AI lessons and scenario quizzes.',
    theme: 'digi',
  },
  {
    title: 'LC Foods', category: 'BA Case Study', subtitle: 'ESG data integration & traceability',
    result: 'Transformation blueprint with a five-supplier pilot plan', repo: 'lcfoods-esg-digital-transformation',
    problem: 'Fragmented ESG data makes export traceability and audit preparation difficult.',
    action: 'Led procurement analysis and compared manual, blockchain, and ERP integration options.',
    solution: 'Proposed integrating a supplier portal and QR traceability with SAP S/4HANA. The business case modeled a 96.69% ROI.',
    theme: 'esg',
  },
  {
    title: 'Schaeffler E-Guard', category: 'Innovation Case Study', subtitle: 'EV home-charging safety concept',
    result: 'Product and go-to-market proposal', repo: 'schaeffler-ev-product-innovation',
    problem: 'EV drivers face uncertainty about the safety of prolonged home charging.',
    action: 'Led a project exploring user needs, B2B2C channels, and unit economics.',
    solution: 'Proposed a charging adapter with monitoring and a companion app. The plan targeted 150 garage and retail touchpoints.',
    theme: 'guard',
  },
  {
    title: 'GrabMate', category: 'Product & Analytics', subtitle: 'Multimodal route recommendation',
    result: 'A+ evaluation and model R² of 0.931', repo: 'grabmate-multimodal-route-recommendation',
    problem: 'Commuters lack a clear way to compare time and cost across ride-hailing and transit.',
    action: 'Led a seven-member team, including herself, across four sprints and modeled costs on 500 trip samples.',
    solution: 'Built a Python MVP that compares ride-hailing, bus, and metro combinations.',
    theme: 'route',
  },
];

export type Project = (typeof projects)[number];
