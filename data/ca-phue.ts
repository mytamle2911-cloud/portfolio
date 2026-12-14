export const causes = [
  ['Availability uncertainty', 'Customers can’t tell whether a café has room.', 'Table-level availability is rarely visible or up to date.'],
  ['Seating suitability', 'A café listing doesn’t show whether a specific table fits the visit.', 'Capacity, purpose, location, and amenities are rarely described at table level.'],
  ['Repeated manual contact', 'Customers message or call cafés individually.', 'Discovery and seating confirmation happen in separate channels.'],
];

export const phases = [
  ['Discovery', 'Search using filters or a natural-language description, then choose a branch.', 'Interpret preferences and retrieve matching branches and seating information.', 'Maintain branch profiles and availability.'],
  ['Table selection', 'Specify group size, purpose, and preferences. Select a suitable table or try another café.', 'Filter seating records by capacity, attributes, and availability. If nothing matches, return to discovery or adjust preferences.', 'Keep table attributes and status up to date.'],
  ['Reservation request', 'Review details and submit a request. If the table is no longer eligible, select another.', 'Recheck eligibility. Record a pending request only if the table is still eligible.', 'Receive the pending request.'],
  ['Partner confirmation', 'Check status. If the request is rejected, select another option.', 'Update status and inform the customer of the decision.', 'Review the request and accept or reject it.'],
];

export const sqlUses = [
  ['Café & Seating Relationships', 'Connect each seating record to a café branch so customers and partners work with the same inventory.'],
  ['Preference-Based Discovery', 'Store capacity, purpose, amenities, and availability as structured fields so tables can be filtered.'],
  ['Reservation Management', 'Connect the customer and selected table to a record that tracks party size, arrival time, and request status.'],
  ['Role-Based Data Access', 'Use Supabase Row-Level Security policies to control data access for customers, partners, and administrators.'],
];

export const learnings = [
  ['SQL & Relational Database Design', 'Applied SQL and PostgreSQL to model relationships, structured attributes, and access policies.'],
  ['Product Thinking & Ownership', 'Used Design Thinking to identify needs, prioritize the core journey, and design for both customers and partners.'],
  ['AI-Assisted Product Development', 'Used Codex to translate product requirements into working customer and partner features.'],
];

export const originalOverview = 'Finding a suitable café often means checking several sources and contacting cafés individually about seating. cà phuê connects customers and café partners through preference-based discovery, table availability, and reservation requests. I used Design Thinking, relational data modeling, and AI-assisted development to turn that everyday problem into a functional product.';
export const reservationRule = 'A submitted request awaits partner confirmation and does not guarantee a physical table is held.';
