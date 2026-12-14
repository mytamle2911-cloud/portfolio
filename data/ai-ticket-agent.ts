export const originalBranches = [
  ['Incident Investigation', 'Time-consuming investigations', 'Consultants read tickets, identify source systems, and search documentation manually.', 'No context-aware retrieval across sources.', 'Streamline investigation and knowledge retrieval.'],
  ['Customer Communication', 'Repetitive customer communication', 'Consultants draft messages and coordinate contact times for each incident and time zone.', 'No context-aware communication assistance.', 'Simplify communication and contact-time coordination.'],
  ['Knowledge Management', 'Difficult to capture and reuse resolutions', 'Consultants manually document and standardize verified solutions.', 'No structured path from resolution to reusable knowledge.', 'Enable efficient knowledge creation and reuse.'],
];

export const stages = ['Incident ticket', 'AI investigation', 'Human review & verification', 'Resolution & communication', 'Knowledge reuse'];

export const originalCapabilities = [
  ['Incident Investigation', 'Retrieve ticket context and relevant knowledge, identify possible root causes, recommend resolution and verification steps, and investigate follow-up questions in chat.'],
  ['Customer Communication', 'Retrieve customer details, suggest contact times across time zones, and generate email drafts for consultants to review and edit.'],
  ['Ticket Management', 'Select tickets and update their status after consultant confirmation.'],
  ['Knowledge Management', 'Capture verified resolutions and generate knowledge drafts for human review and approval before reuse.'],
];

export const metrics = [
  ['A+', 'Graduation project evaluation'], ['25', 'Incident scenarios'], ['8', 'Enterprise systems'], ['4', 'Functional modules'],
];

export const originalLearnings = [
  ['AI Agents & Automation', 'Built context-aware workflows with human review and approval.'],
  ['Business Analysis & Systems Thinking', 'Translated operational problems into requirements, process flows, and system architecture.'],
  ['AI-Assisted Product Development', 'Used Codex and Antigravity to build and test a functional prototype iteratively.'],
];

export const originalOverview = 'Enterprise L2 support teams rely heavily on manual investigation, customer communication, and knowledge retrieval to resolve incidents. AI Ticket Agent is a prototype designed to streamline these workflows while maintaining human oversight. The project explores how AI agents can improve operational efficiency and knowledge reuse in enterprise support systems.';
