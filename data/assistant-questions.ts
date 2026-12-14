export const questions = [
  ['overview', 'My Tam at a glance'],
  ['strengths', 'What are her strengths and weaknesses?'],
  ['ba-role', 'Why Business Analyst?'],
  ['po-role', 'Why Product Owner?'],
  ['skills', 'Show evidence of her skills'],
] as const;

export const contextualQuestions: Record<string, readonly [string, string]> = {
  'ai-ticket-agent': ['ticket', 'How does AI Ticket Agent support L2 consultants?'],
  'ca-phue': ['cafe', 'How does cà phuê handle reservation requests?'],
  'lc-foods': ['sap', 'How do SAP, ESG and procurement connect at LC Foods?'],
  schaeffler: ['ev', 'What opportunity did you identify for E-Guard?'],
  grabmate: ['mobility', 'How did you lead GrabMate and compare routes?'],
  digi: ['edtech', 'How did you validate DIGI with students and parents?'],
};
