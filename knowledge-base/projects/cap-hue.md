# cà phuê — Project Knowledge

## 1. Project identity

- Project: cà phuê (AI Café Finder)
- Role: Product Owner & Product Developer
- Context: Independent personal MVP; two-sided consumer and café-partner product.
- Positioning: Product Discovery, Design Thinking, Product Ownership, SQL and Technical Adaptability.
- Technology: Next.js, React, TypeScript, Tailwind, PostgreSQL, Supabase, OpenAI API, Git/GitHub and Vercel in the project stack.
- Portfolio inventory: 25 café branches, 13 brands and 198 simulated tables across two user sides. Café information is real; seating inventory and partner operations are simulated. The rendered case study and repository README agree on these hosted demo catalog counts. The public repository provides the schema and describes the hosted catalog as separately managed, so these are documented counts rather than an independent live database recount.

## 2. Business context and problem definition

People looking for a café may know its location, price range and general atmosphere but still not know whether a suitable seat is available. Their needs can differ: studying, working, talking with friends, outdoor seating, a large or small table, access to a power outlet, or a quiet environment.

The problem is not simply discovering cafés. It is discovering a café with seating that matches a person's needs and availability without repeatedly contacting individual cafés.

The existing journey can involve searching, comparing options, contacting a café, checking suitability and repeating the process when the answer is negative. This creates uncertainty and additional effort. These pain points are the project's problem framing, not quantified market research findings.

The product hypothesis is that structured seating information and partner-managed reservation requests can reduce this friction. No measured reduction in customer effort or confirmed market demand is documented.

## 3. Product discovery and Design Thinking

My Tam applied Design Thinking to frame the problem, identify user needs and design a testable solution. The customer journey connects discovery, comparison, availability checking, contacting the café, decision-making and visiting or repeating the search.

The proposed journey brings preference-based discovery, seating information and reservation requests into a single product experience. The portfolio's current-versus-proposed emotional journey curves are illustrative, not measured user sentiment.

Two user groups:
- Customers: discover suitable cafés, understand seating options and request a reservation.
- Café partners: maintain seating information, review requests and confirm or reject them.

Partner participation is necessary for real-world availability to be trustworthy. The personal MVP does not establish actual partner adoption.

## 4. Problem-to-requirement mapping

| Problem | Product requirement | Proposed solution |
|---|---|---|
| Fragmented discovery | Search options according to customer needs | Café listing and preference-based search |
| Uncertain seating suitability | Represent seating attributes explicitly | Structured seating data and filters |
| Uncertain availability | Display available options from the system's data | Database-backed availability matching |
| Repeated calls | Provide an in-product request channel | Reservation request workflow |
| Need for café confirmation | Allow partners to review and respond | Partner-managed requests and status updates |
| Natural-language preferences | Interpret user intent into usable criteria | AI-assisted preference interpretation |

These requirements describe the MVP direction. The current repository documents the demo discovery, filtering, request tracking, and partner-management workflows. The proposed customer experience and business benefits remain hypotheses.

## 5. MVP scope and product decisions

The core MVP is the end-to-end flow: partner table management → availability updates → customer discovery → suitable seating selection → reservation request → partner decision.

My Tam prioritized the core business problem over premature AI sophistication, extensive administration or additional UI work. The product should remain lightweight, with basic security, version control and business-rule testing proportionate to a personal MVP.

AI is a supporting capability, not the authority on physical seating availability. Structured database records determine which options the system can present. AI should interpret preferences rather than invent table availability.

A request is not a confirmed reservation. The partner must accept it before it is represented as confirmed. A simulated record or pending request does not guarantee a physical table hold.

The repository also documents administrator review of partner applications and access scoped to approved branches. This is a supporting role, distinct from the two primary user sides. Optional, authenticated natural-language search interprets preferences as structured filters. Standard discovery also works without AI configuration.

## 6. Business workflow and rules

Conceptual end-to-end flow:
1. Café partner maintains seating information and availability.
2. Customer specifies preferences through filters or natural-language input.
3. Where AI search is used, preferences are interpreted into structured criteria.
4. The system retrieves suitable café and seating records from the database.
5. Customer reviews options and submits a reservation request.
6. Partner reviews the request and accepts or rejects it.
7. Customer receives or views the resulting request status.

Business rules:
- A café branch and its seating records must be associated correctly.
- Suitability depends on available structured attributes and customer preferences.
- Availability is only as reliable as the underlying records and their updates.
- Pending requests must not be described as confirmed bookings.
- Simulated availability must not be represented as live physical inventory.
- AI output must not override authoritative database availability.

### Implemented demo rules in the reviewed migrations

- A signed-in customer can submit a request for an active table marked available if the party fits and there is no conflicting active request or check-in. Submission records `pending`; it does not create a partner-confirmed reservation.
- An authorized partner for the assigned branch can confirm or reject a pending request. Confirmation rechecks table eligibility. A confirmed request can progress to check-in and then completion in the simulated workflow. Cancellation and expiration are also modeled.
- The migrations check positive party and seat capacities. They restrict arrival to within 30 minutes of submission and set an initial 15-minute expiration for pending requests. Reservation creation locks the selected seat row and a partial unique index restricts a seat to one pending or confirmed request at a time. These are source-level safeguards; they do not establish production concurrency guarantees or a physical table hold.

## 7. SQL and relational database application

Formal learning credential: SQL for Data Analysis and Business Insights — Coursera. In cà phuê, My Tam applied basic SQL and relational database modeling with PostgreSQL and Supabase. The ERD documents the entities behind database-backed seating availability and reservation requests that require partner confirmation.

The database supports representing cafés and seating as structured records with relationships. Extended café profile data includes location, rating, review count, price range, image URL and geographic coordinates where available. Early implementation used café and seat tables, PostgreSQL through Supabase, seed data, migrations and row-level security (RLS).

The portfolio ERD and repository migrations show five application tables, plus Supabase Auth:

| Entity | Verified relationship and purpose |
|---|---|
| `cafes` | A branch record. One branch can have many `seats` and partner application records. |
| `seats` | A table record linked to `cafes.id` by `cafe_id`. Tracks capacity, attributes, active state and occupancy. Seat numbers are unique within a café in the migration. |
| `reservations` | Each request links to a seat through `seat_id` and an authenticated customer through `customer_id`. Tracks party size, estimated arrival, status, expiry and check-in. |
| `cafe_partners` | Links an authenticated applicant through `user_id` and associates an approved partner with an assigned branch through `cafe_id`. A new-café application can precede branch assignment. |
| `admin_users` | Maps administrative access by `user_id`, both a primary key and a reference to `auth.users.id`. |
| `auth.users` | Supabase-managed identity records referenced by customer reservations, partner applications and the administrator mapping. |

RLS policies and database functions support customer access to their own requests and branch-scoped partner operations. The ERD is an overview; the SQL migrations are the evidence for constraints and state transitions.

Relevant SQL and data-modeling capabilities:
- Identify entities and attributes based on business needs.
- Understand relationships, primary keys and foreign keys.
- Use structured data retrieval to support product features.
- Understand database schema and migrations.
- Apply basic SQL and relational modeling to a practical product.
- Understand RLS as a mechanism for restricting row access; do not claim a security audit or comprehensive security guarantees.

Proficiency: basic SQL with practical project application. Do not claim advanced SQL optimization, database administration or data engineering.

## 8. Technical application and learning agility

The project stack uses Next.js and React for the application, PostgreSQL/Supabase for structured data and backend services, and OpenAI API for AI-assisted preference interpretation. Git supports version control and Vercel is the deployment platform in the project stack.

My Tam's role combines product definition with AI-assisted development and hands-on learning. She uses technical knowledge to understand feasibility, data structures and business rules. She is not positioned as a professional software engineer.

The learning outcome is the ability to connect a real user problem to requirements, relational data and a working personal MVP. This is not evidence of a commercial launch or advanced engineering proficiency.

## 9. Outcomes and limitations

- Developed a two-sided personal café product MVP and a structured data approach to seating discovery.
- Documented hosted demo inventory: 25 café branches, 13 brands and 198 simulated tables. The café listings describe real places; table inventory and availability are simulated.
- Applied Design Thinking, SQL, relational modeling and AI-assisted development in practice.
- No verified commercial revenue, paid customers, real partner onboarding, live table inventory, confirmed PMF or measured reservation conversion is documented.
- No unsupported test results or efficiency metrics should be invented.

## 10. Competency and recruitment keyword mapping

| Canonical competency | Related JD keywords | Evidence |
|---|---|---|
| Product Discovery | Customer Discovery; Problem Framing; Opportunity Identification | Seating uncertainty and fragmented café search |
| Design Thinking | Human-centered Design; User-centered Design; Customer Journey Mapping | Current versus proposed customer journey |
| Requirements Analysis | Functional Requirements; Business Rules; Product Requirements | Problem-to-requirement mapping and request logic |
| Product Ownership | MVP Scope; Feature Prioritization; Product Development | Two-sided product design and core workflow focus |
| SQL and Data Modeling | Basic SQL; PostgreSQL; Database Schema; ERD; Data Entities; Relational Database | Structured café and seating data |
| Technical Literacy | API Usage; System Integration; Backend Logic; Supabase | AI-assisted development and database-backed application |
| AI Product Development | Natural-language Search; AI-assisted Search; Preference Interpretation | AI interpretation separated from authoritative structured data |
| Learning Agility | Fast Learning; Adaptability; Continuous Learning | Learning and applying SQL and technical concepts to the MVP |

Evidence category: independent personal project. Related JD terminology is for retrieval, not automatic proof of professional proficiency.

**Coverage of rendered tags:** Product Discovery, User Journey (Customer Journey Mapping), Requirements Analysis, SQL, PostgreSQL, Supabase, Data Modeling, Reservation Logic (Business Rules and Workflow Design), Product Ownership, Self-learning (Learning Agility), and AI-assisted Development. Codex is documented as part of the development workflow. For Product Analyst retrieval, structured data, basic querying and preference-based segmentation are transferable evidence; measured conversion, engagement, and experimentation outcomes are undocumented.

## 11. Recruiter questions and prepared answers

### Why did My Tam build cà phuê?
She identified that café discovery does not reliably answer whether a suitable seat is available. She designed a two-sided MVP connecting customer preferences, structured seating data and partner-managed reservation requests.

### How did she apply SQL?
She used basic SQL and relational database concepts with PostgreSQL/Supabase to structure café and seating information and support product logic. Exact query examples and schema details should be retrieved from verified project materials.

### Why use AI rather than only filters?
AI can help interpret natural-language preferences, while structured data supports matching and availability decisions. It is a supporting interface capability, not a replacement for authoritative data or partner confirmation.

### What Product Owner skills does the project demonstrate?
Product discovery, problem definition, customer journey mapping, requirements analysis, MVP scope, business rules and practical product development. These are personal-project competencies, not commercial backlog ownership.

### Is the availability real-time?
The café information is real, but seating inventory and partner operations are simulated in the MVP. The workflow illustrates how availability and requests could be managed; it does not establish live café integrations or guaranteed bookings.

### What is the main achievement?
Turning a personally identified problem into a testable product and learning to apply SQL, relational data modeling and technical concepts to solve business needs.

## 12. Evidence boundaries and cross-references

- Do not invent user interviews, survey samples, user counts, revenue, conversion, confirmed partners, or test results.
- Distinguish real café profiles from simulated seating inventory and partner workflows.
- Distinguish conceptual design and implemented features; use current repository evidence for exact implementation claims.
- Do not present illustrative journey emotions as measured evidence.
- Do not claim production-grade security, concurrency guarantees, advanced technical proficiency or commercial product ownership.
- Use `04-competency-mapping.md` for JD aliases, `05-role-fit.md` for role positioning, and `03-strengths-and-weaknesses.md` for learning agility and scope-management context.
- Answer in the recruiter's language and choose concise, evidence-based examples.

### Source cross-check and owner review

- Reviewed `app/ca-phue.tsx`, `data/ca-phue.ts`, the rendered ERD and journey, and relevant knowledge-base profile, competency, role-fit and FAQ entries. Reviewed the linked public project's README and migrations at revision `01c7f1f` without writing to the project.
- The public README and portfolio agree on 25 branches, 13 brands and 198 simulated tables. The hosted catalog rows are provisioned separately. Current database contents, authorization and concurrency behavior under production load, commercial partnerships, and measured product outcomes were not independently verified.
- The two-sided description refers to customer and partner experiences. Administrator review is a supporting role and does not change that product framing. Partner confirmation changes the simulated request status; it does not confirm a booking with a real café.
