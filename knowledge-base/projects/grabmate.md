# GrabMate — Multimodal Route Recommendation

## 1. Project identity
- Role: Project Lead; seven-member team including My Tam.
- Context: Academic Python proof of concept.
- Delivery: Ten-week project, four Agile sprints.
- Core positioning: Data-driven Product Development, API Integration, Agile Project Management and Evidence-based Decision Making.

## 2. Business context and problem
Urban journey planning can be fragmented across ride-hailing and public transport options. Users may need to compare routes, estimated travel times and costs across different services. GrabMate explored how a single recommendation workflow could make comparison easier.

The product objective was to compare ride-hailing and public transit combinations and recommend an option using estimated cost and travel time. This was an academic proof of concept, not a live transport booking or production routing platform.

## 3. Problem-to-requirement mapping
| Problem | Product requirement | Solution approach |
|---|---|---|
| Fragmented journey information | Compare route alternatives in one workflow | Ride-hailing and public transit route comparison |
| Inconsistent location input | Normalize and resolve locations | Known aliases and coordinates or OpenStreetMap/Nominatim geocoding |
| Difficulty estimating cost | Generate comparable price estimates | Random Forest cost prediction with rule-based fallback |
| Difficulty comparing time | Provide travel-time estimates | Rule-based travel-time calculation |
| Ambiguous recommendation | Define a consistent selection rule | Lowest estimated cost, then shortest estimated time if tied |

## 4. My Tam's contribution
My Tam led the seven-member team and coordinated the ten-week plan, four Agile sprints, WBS, RACI, deliverables and responsibilities. She contributed to comparative model evaluation and the Python proof of concept. Her positioning is Project Lead with product and data literacy, not Machine Learning Engineer. Do not attribute all model development or code to her alone.

## 5. Project delivery approach
The team combined CPMAI-inspired AI project phases with Agile delivery planning.
| Period | Planned focus |
|---|---|
| Week 1 | Setup and planning |
| Weeks 2–3 | Discovery and problem definition |
| Weeks 4–5 | Data preparation and baseline comparison |
| Weeks 6–7 | Model evaluation |
| Weeks 8–9 | Prototype and demonstration |
| Week 10 | Closeout |

WBS helped break the project into deliverables; RACI supported ownership and role clarity. Notion and team coordination supported progress tracking and risk management. The above is a planning summary rather than proof that every scheduled activity was completed on time. Final sprint velocity and incomplete sprint tracking data should not be invented.

## 6. Data and analytical methodology
The academic dataset contained 500 simulated trips. The team used exploratory data analysis and compared five models for cost estimation. The report discussed ten data tables; verify the exact table inventory against the source before enumerating them.

Travel time was estimated using rules, not the Random Forest cost model. Distinguish simulated data, offline evaluation, and actual transport service data. No live fare accuracy or production prediction reliability is established.

The case-study data labels the distance-duration correlations as 0.91 for Grab-only duration, 0.89 for Grab + Bus duration, and 0.84 for recommended journey duration. These are descriptive coursework correlations; they do not establish causation.

## 7. Model comparison and selection
| Cost model | MAE | MAPE (%) | RMSE | R² |
|---|---:|---:|---:|---:|
| Dummy baseline | 784.17 | 8.54 | 2173.43 | 0.000 |
| Linear Regression | 564.35 | 6.94 | 866.33 | 0.841 |
| Ridge | 562.58 | 6.93 | 860.35 | 0.843 |
| Decision Tree | 958.25 | 11.06 | 1958.15 | 0.188 |
| Random Forest | 495.68 | 6.74 | 569.65 | 0.931 |

Random Forest was selected based on the offline cost-model comparison. Its MAE was approximately 36.8% lower than the Dummy baseline. R² = 0.931 relates to cost estimation, not travel time, accuracy percentage, or live user outcomes. The published results summary and case-study data agree at the precision shown above. MAE and RMSE are in VND. The repository reports an 80/20 holdout for recommended total cost. The training workbook and fitted pipeline are absent; no rerun is claimed.

## 8. Product workflow and business rules
1. Receive origin and destination input.
2. Normalize location strings.
3. Resolve known aliases to coordinates; otherwise use OpenStreetMap-based Nominatim geocoding.
4. Construct eligible alternatives: Grab-only, Grab + Bus, and Grab + Metro.
5. Attempt to load the Random Forest cost prediction pipeline.
6. When the pipeline is available, build the required features and attempt prediction. If loading or prediction fails, estimate cost with rules.
7. Estimate travel time using rules.
8. Compare estimated costs across alternatives; prefer the lowest cost, then shortest time when costs tie.
9. Present the selected option and relevant comparison information.

This is the documented design shown in the approved system diagram and its text companion, not independent verification of production execution. Do not claim routing APIs beyond the documented OSM/Nominatim use, live availability, confirmed fares or booking integration.

## 9. Product decisions and rationale
- Compare alternatives to address fragmented journey planning.
- Use geocoding to resolve location inputs rather than rely solely on fixed text matching.
- Compare models against a baseline to support selection with evidence.
- Use rule-based time estimates separately from ML cost prediction.
- Provide a fallback to avoid making the cost workflow entirely dependent on model execution.
- Define a deterministic recommendation rule rather than allow the model to decide product priorities without constraints.

## 10. Recruitment keyword mapping
| Competency | Related JD keywords | Evidence |
|---|---|---|
| Agile Project Management | Sprint Planning, Agile Delivery, Project Coordination, Delivery Tracking | Ten-week plan, four sprints, team leadership |
| WBS and RACI | Task Breakdown, Responsibility Allocation, Stakeholder Coordination | Project planning and team ownership |
| Data Analysis | EDA, Quantitative Analysis, Data Interpretation | Simulated trip dataset and comparative analysis |
| Model Evaluation | Predictive Analytics, Baseline Comparison, MAE, RMSE, R² | Five-model comparison and selection |
| API Integration | Geocoding, System Integration, Third-party API | OpenStreetMap/Nominatim |
| Business Rules | Functional Logic, Decision Rules, Fallback Logic | Cost ranking, time tie-breaker, cost fallback |
| Product Development | Proof of Concept, Prototyping, Evidence-based Decision Making | Python route comparison prototype |
| Leadership | Team Coordination, Risk Management, Deliverable Tracking | Seven-member team including My Tam |

**Rendered tag coverage:** Data Analysis, OpenStreetMap, API Integration, Agile Project Management, EDA, Python, Model Evaluation, Data-driven Decision Making, SHAP, CPMAI, Agile / Scrum, WBS, RACI, Risk Management, Project Leadership, Business Rules Definition, Decision Logic, Fallback Mechanism Design, System Workflow Design. CPMAI and Agile are documented delivery methods. SHAP appears in the planned model-evaluation sprint and the case study supports explainability exposure; individual implementation depth is unverified. System Workflow Design and Fallback Mechanism Design map to the location resolution, conditional cost prediction and ranking rules. The case study also records Notion progress tracking, AI Canvas, risk planning and closeout documentation.

## 11. Recruiter questions
**Why Random Forest?** It performed best on the documented offline cost-model comparison, including R² 0.931 and roughly 36.8% lower MAE than the Dummy baseline. These are academic simulated-data results.

**What if the prediction model fails?** The documented workflow includes rule-based cost fallback if model loading or prediction fails. Travel-time estimation is rule-based independently of the cost model.

**How was the project managed?** My Tam led a seven-member team using a ten-week plan, four Agile sprints, WBS and RACI to coordinate responsibilities and deliverables.

**What demonstrates Product Owner skills?** The project connects a user problem to requirements, comparison criteria, technical feasibility, model evidence and a deterministic recommendation rule.

## 12. Evidence boundaries
- Academic proof of concept; no verified production deployment, live booking integration, commercial adoption or measured user impact.
- Dataset: 500 simulated trips; offline results cannot establish real-world fare performance.
- R² 0.931 is for cost prediction; travel time is rule-based.
- Do not claim advanced ML engineering, formal Scrum certification or exclusive ownership of all technical work.
- Do not invent sprint velocity, completed sprint metrics, external API endpoints or undocumented model specifications.
- Cross-reference 04-competency-mapping.md and 05-role-fit.md.

### Source checks and owner review

- Checked the rendered case study and approved system workflow image, `data/grabmate-evidence.ts`, existing knowledge-base evidence, and the project repository's model evaluation and evidence reconciliation notes. The attachment rounded two RMSE values; the file now uses the published precision.
- The approved count is seven total including My Tam. The older repository notes describe a “Six-person team and project lead”; confirm whether the six excludes the lead before reusing that wording.
- Model figures match the published offline table. The original notebook file in the available repository copy is unpopulated, and the training workbook is absent. Independent model reproduction, real-world fare performance, live transit/booking and commercial results remain unverified. The original closeout and report used different financial assumptions; neither establishes realized ROI.

