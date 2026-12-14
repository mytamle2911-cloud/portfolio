# AI Ticket Agent — Project Knowledge

## 1. Project Overview

- Project: AI Ticket Agent
- Context: Graduation project inspired by enterprise product support problems.
- Role: Business Analysis & Product Development.
- Stage: Academic functional prototype, not a verified production deployment.
- Evaluation: A+ academic evaluation.
- Scope: 25 incident scenarios, eight systems, four modules.
- Technology: Python, Flask, React, OpenAI API, local JSON data and mock ServiceNow context.
- Core positioning: AI Automation, Business Analysis & Systems Thinking.

## 2. Business Context and Problem Definition

L2 product support requires consultants to investigate incidents, retrieve relevant information, assess possible causes, determine appropriate actions and communicate findings. Fragmented evidence and repetitive manual investigation and follow-up create opportunities for AI-assisted support.

The project explores how AI can assist this workflow while retaining human accountability. The objective is not autonomous incident resolution but structured, evidence-informed investigation and communication.

## 3. Personal Contribution

My Tam defined the investigation and review workflow, translated support needs into functional logic and developed the graduation prototype. Her focus was business-to-technology translation, workflow orchestration, knowledge retrieval, role verification, and human approval. The project demonstrates practical application of AI and software development tools in a business context, rather than specialist AI engineering proficiency.

The case study records requirements, process flows, business rules, exception paths and system-boundary mapping, plus iterative prototype work using Codex and Antigravity. These are the documented contribution areas; attribution of each module or technical artifact is not established.

## 4. Problem-to-Requirement Mapping

| Problem | Functional need | Prototype solution |
|---|---|---|
| Fragmented support information | Retrieve relevant evidence for investigation | Knowledge retrieval and contextual investigation |
| Repetitive manual investigation | Structure incident analysis | AI-assisted cause, action and status recommendations |
| Uncertain AI outputs | Retain consultant control | Human verification and approval |
| Repetitive support communication | Prepare consistent, reviewed information | Communication support following verification |
| Limited knowledge reuse | Make reviewed incident knowledge reusable | Knowledge reuse workflow |

These are solution design objectives, not measured production improvements.

## 5. Business Workflow and Rules

High-level workflow:

1. Receive incident information.
2. Retrieve relevant knowledge and support evidence.
3. Extract and verify relevant role information where required.
4. Analyze the incident and generate potential cause, action and status recommendations.
5. Present evidence and recommendations for consultant verification.
6. Support subsequent communication and knowledge reuse based on reviewed information.

Human approval is a central control. AI-generated recommendations should not be treated as verified facts or authorized changes without consultant review. Do not infer automatic execution of production actions, exact permission rules or undocumented exception paths.

### Documented workflow branches

The supplied Business Process Flow starts with ticket selection and AI investigation. A validation issue routes the consultant to an exception prompt for review, clarification or retry. The consultant reviews the findings; when a resolution is not accepted, the flow offers AI chat and clarification. The communication phase shows suggested contact time and an AI email draft, followed by L2 confirmation and a ticket status update.

When knowledge creation is selected, the flow generates a draft and checks for duplicates. The duplicate prompt supports reviewing existing knowledge, continuing or canceling. The save-failure path preserves edits for retry. A saved draft goes to L2 review and approval. These are documented design branches and should not be generalized into production permissions or automated actions.

## 6. System Architecture and Technical Application

- Presentation layer: React interface for interacting with the prototype.
- Application layer: Flask/Python backend supporting workflow logic and orchestration.
- AI layer: OpenAI API integration for AI-assisted analysis and generation.
- Data and knowledge layer: Local JSON resources and retrieval of relevant evidence.
- Enterprise context: Mock ServiceNow ticket context; do not represent this as a live production integration.
- Human control: Consultant review and verification within the investigation workflow.

The architecture demonstrates understanding of how user interfaces, backend logic, data and AI services interact. Retrieval-augmented generation (RAG) is relevant terminology for the evidence retrieval and grounding approach. Do not invent vector databases, embedding models, retrieval algorithms, infrastructure or model configurations.

The architecture diagram connects the React ticket dashboard and AI workspace over HTTP/JSON to a Flask REST application controller. It groups backend functions into incident investigation, ticket and knowledge management, and customer communication/contact scheduling. Local JSON covers tickets, system references, scenarios, customer profiles, resolutions and knowledge articles. The external/simulated layer shows “GPT Luna API” and “Mock ServiceNow API.” The case-study caption identifies GPT Luna as the deployment used with OpenAI API; an exact model ID, configuration and live service integration are not established.

## 7. Prototype Scope and Outcomes

- 25 incident scenarios across eight systems.
- Four functional modules:
  1. **Incident Investigation** — retrieve ticket context and relevant evidence, suggest possible root causes, resolution and verification steps, and support follow-up questions.
  2. **Customer Communication** — suggest contact times across time zones and draft editable emails for consultant review.
  3. **Ticket Management** — select tickets and update their status after consultant confirmation.
  4. **Knowledge Management** — capture verified resolutions and draft reusable guidance for human review and approval.

Human verification is a control across the workflow. The three business-process phases and the grouped architecture functions are different views of the four modules.
- A+ academic evaluation.

These figures describe prototype scope and academic evaluation, not production adoption, accuracy, cost savings or resolution-time improvements. Do not transfer Bosch chatbot metrics or the 2,791-ticket dataset size into this project's evaluation results.

## 8. Product Decisions and Rationale

- Evidence retrieval: Give AI relevant support context rather than relying solely on general model knowledge.
- Human-in-the-loop: Retain consultant judgment because AI-generated recommendations may be incomplete or incorrect.
- Structured investigation: Organize cause, action and status information to support a consistent review process.
- Modular workflow: Separate investigation, communication, ticket management and knowledge management while keeping consultant verification across the workflow.
- Prototype-first validation: Explore the proposed workflow in an academic setting before claiming real-world operational impact.

These rationales describe the design intent; they are not evidence of independently measured effectiveness.

## 9. Competency and JD Keyword Mapping

| Canonical competency | Related recruiter keywords | Evidence |
|---|---|---|
| Business Analysis | Requirements Analysis, Functional Requirements, Business Rules, Problem Analysis | Support needs translated into structured investigation logic |
| Business Process Modeling | Workflow Design, Process Improvement, System Workflow | Incident investigation and verification flow |
| AI Product Development | AI Product Management, AI Agent, Generative AI, LLM | AI-assisted support prototype |
| Knowledge Retrieval | RAG, Knowledge Base, Grounded AI | Relevant evidence retrieved for investigation |
| Human-in-the-loop | HITL, Human Oversight, Responsible AI, AI Validation | Consultant verification before subsequent actions |
| Technical Literacy | API Integration, System Architecture, Backend Logic, Prototyping | React, Flask, Python, local JSON and OpenAI API |
| Digital Transformation | AI Automation, Operational Efficiency, Enterprise Support | Proposed support process improvement |

Classification: Applied academic project experience. Related keywords are retrieval aliases, not automatic claims of professional expertise. Refer to 04-competency-mapping.md for proficiency boundaries.

**Rendered competency tag coverage:** Business Analysis → Business Analysis; Root Cause Analysis → investigation of possible causes; Business Rules → confirmation gates and exception logic; Process Design → Business Process Modeling; AI Agents → AI Product Development and orchestration; Human-in-the-loop → Human Oversight; API Integration and System Architecture → prototype technical literacy; Product Development → Functional Prototyping and AI-assisted Product Development. For Technical BA or Product Owner searches, retain technical requirements, functional specification, system workflow, product requirements, prioritization context and prototype validation as relevant aliases. An alias alone does not establish formal backlog ownership, independent ownership of all technical artifacts, or production engineering.

## 10. Recruiter Questions

### Why did My Tam choose this problem?
The project explores fragmented support evidence and repetitive manual incident investigation, drawing on enterprise support experience. AI assists evidence retrieval and analysis while consultants retain review responsibility.

### Why use human-in-the-loop instead of full automation?
AI recommendations can be inaccurate or incomplete. Consultant verification provides a control before subsequent actions or communication. This is a design safeguard, not a guarantee of accuracy or safety.

### What does this demonstrate for a Business Analyst role?
It demonstrates translating an operational problem into requirements, business rules, system workflows and a testable prototype.

### What does this demonstrate for an AI Product Owner role?
It demonstrates defining a business-oriented AI use case, structuring the proposed workflow, considering AI limitations and incorporating human oversight. Full production AI product ownership is not established.

### Was the solution deployed at Bosch?
The documented project is an academic graduation prototype. A production rollout or live Bosch integration is not established.

## 11. Evidence Boundaries and Confidentiality

- Distinguish graduation prototype scope from professional Bosch work.
- Do not claim measured accuracy, hallucination reduction, production adoption, time savings or financial impact without documented results.
- Do not claim specialist AI engineering, model training, fine-tuning or enterprise architecture expertise.
- Do not claim live ServiceNow or SAP integration, production credentials or autonomous incident remediation.
- Preserve the human review requirement.
- Do not expose proprietary tickets, internal system identifiers, credentials, source code or confidential enterprise information.
- Use only owner-approved and publicly shareable project details.
- Cross-check exact module names, model configuration, workflow branches and individual implementation details against approved project materials before expanding this file.

## 12. Knowledge Base Cross-references

- ../02-work-experience.md — Bosch professional context, separate from prototype outcomes.
- ../04-competency-mapping.md — recruiter keywords and evidence classifications.
- ../05-role-fit.md — Technical BA, AI Product and Digital Transformation positioning.
- ../07-faq.md — prepared recruiter answers.

### Source cross-check and owner review

- Sources reviewed: `app/ticket-agent.tsx`, `data/ai-ticket-agent.ts`, both displayed Draw.io SVG exports, `data/assistant-knowledge.ts`, `data/assistant-competencies.ts`, `data/projects.ts` and existing knowledge-base evidence. The data and rendered capability list agree on the four module names. Section 06 of the general knowledge base corroborates the A+ graduation evaluation.
- The shared catalog, case study and knowledge base use the approved graduation prototype classification.
- Role-related verification appears in the approved workflow description, but exact rules and source-system permissions are unverified. The documentation does not establish an exact retrieval implementation, deployed infrastructure, measured AI reliability or efficiency, production adoption, or live Bosch, SAP or ServiceNow integration.
