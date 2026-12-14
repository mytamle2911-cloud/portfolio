export const metrics = [
  ['10', 'Total team members'],
  ['3', 'ESG compliance gaps identified'],
  ['A+', 'Project evaluation'],
];

export const risks = [
  'Import rejection and potential product recalls',
  'Insufficient traceability for timely regulatory responses',
  'Higher operating costs from manual shipment inspections',
  'Potential revenue loss and fewer export opportunities',
];

export const gaps = [
  ['Raw material traceability', 'Missing GPS coordinates and structured sourcing records.', 'Harder to establish batch origins and answer traceability requests.', 'Record suppliers and sourcing locations, capture GPS coordinates where applicable, and link batches to origin records and supporting certifications.'],
  ['Carbon emissions tracking', 'Limited detail on Scope 1 and Scope 2 emissions.', 'Reduced visibility into environmental performance and readiness for reporting and green financing assessments.', 'Define emissions fields, link relevant data to activities and batches, and centralize sustainability monitoring and reporting.'],
  ['Packaging chemical data', 'Incomplete chemical information, including PFAS-related data where relevant.', 'Increased compliance uncertainty and manual checks before export.', 'Record packaging materials and chemical data, retain supplier declarations, and flag exceptions against applicable PPWR and U.S. state requirements.'],
];

export const currentSteps = [
  'Supplier delivers raw materials and supporting documents.',
  'Procurement receives supplier and batch information.',
  'Procurement manually collects and verifies ESG data.',
  'Available information is recorded in the existing ERP.',
  'Missing information requires supplier follow-up.',
  'Traceability and export records are consolidated manually.',
];

export const architecture = [
  ['01', 'Supplier Portal', 'Proposed supplier interface', 'Capture supplier and batch IDs, material type, quantity, harvest date, origin and GPS coordinates, applicable certifications, and supporting ESG documents.'],
  ['02', 'SAP S/4HANA & ESG Extension', 'Existing ERP · proposed extension', 'Use SAP Materials Management (MM) as the relevant procurement and materials area. The proposed extension connects batch and supplier records with validation, procurement approvals, emissions monitoring, compliance status, and sustainability reporting.'],
  ['03', 'QR Code Traceability', 'Proposed batch digital passport', 'Associate each batch with a QR code so authorized users can retrieve origin, supplier, certification, and environmental records for traceability and mock recall reporting.'],
];

export const contributions = [
  ['Business Process Analysis', 'Mapped procurement and material-information workflows, identified three ESG gaps, and assessed their operational implications.'],
  ['Requirements Analysis', 'Translated gaps into functional requirements for ESG collection, validation, procurement, and traceability.'],
  ['Solution & Integration Design', 'Defined the relationship between the Supplier Portal, the proposed SAP extension, and QR traceability. Helped turn the requirements into an MVP.'],
  ['Project Leadership', 'Led a 10-member team, coordinated deliverables, and used stakeholder and cost–benefit–risk analysis to align decisions with business objectives.'],
];

export const takeaways = [
  ['Business Analysis', 'Gap and stakeholder analysis, requirements gathering, process design, and cost–benefit–risk analysis.'],
  ['Enterprise Systems', 'ERP-driven procurement, material information, and the role of ESG integration in enterprise solution design.'],
  ['Project Leadership', 'Strategic alignment, team coordination, governance, and change management.'],
];


export const caseNotes = {
  context: 'LC Foods uses SAP S/4HANA for finance, inventory, orders, and material flows. Gaps in ESG data collection and supply chain traceability made it harder to prepare evidence for international food exports.',
  objectives: [
    'Improve traceability and compliance readiness to reduce export rejection risk. A 25% increase in export revenue was a proposed target.',
    'Reduce manual verification and make sustainability evidence easier to use in green credit assessments.',
  ],
  proposedWorkflow: [
    'Supplier submits batch information in the Supplier Portal.',
    'Supplier adds origin records, applicable certifications, and ESG data.',
    'The system validates required fields and documents against configured rules.',
    'If data or documents are incomplete, return to the supplier for correction and revalidate. If complete, proceed to procurement approval.',
    'Transfer validated data to the proposed SAP-integrated core.',
    'Procurement and relevant stakeholders review the batch and compliance status.',
    'Generate a digital passport and QR code for the batch.',
    'Retrieve structured traceability records when needed.',
  ],
  bottlenecks: 'Incomplete data at intake, fragmented documents, and limited batch-level traceability.',
  strategy: 'Extend the existing SAP investment by collecting structured data at the supplier and connecting procurement, materials, and compliance information. Centralizing these records supports consistent reporting and future expansion.',
  prototype: [
    'Enter the batch, material, quantity, harvest date, and sourcing details. Missing certification blocks the prototype payment request. Completed certification and GPS data allow it to advance.',
    'The Sustainability Control Tower shows supplier and sourcing data, incoming batch status, emissions, and linked digital passports. The batch-linked QR code exposes origin and other traceability records.',
    'Dashboard values, financing status, compliance and traceability indicators are illustrative prototype data.',
  ],
  outcome: 'The team delivered proposed TO-BE workflows, SAP integration requirements, and an MVP covering supplier data, ESG monitoring, and QR traceability.',
};
