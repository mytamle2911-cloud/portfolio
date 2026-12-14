import { correlations, decisionSteps, maeReduction, models, selectedModel } from '../data/grabmate-evidence';
import layout from './ticket-agent.module.css';
import styles from './grabmate.module.css';

const workflowImage = '/images/grabmate/grabmate_system.png';

const achievements = [
  ['7', 'Team members'], ['4', 'Agile sprints'], ['10', 'Project weeks'],
  ['500', 'Simulated trip samples'], ['0.931', 'Offline cost prediction R²'], [maeReduction + '%', 'Lower MAE vs Dummy baseline'],
];

const challenges = [
  ['First-/last-mile connectivity', 'Transit stops may be too far from a trip’s origin or destination for a door-to-door journey.', 'Match nearby bus and metro stops and propose ride-hailing connections.', 'Make multimodal journeys easier to plan.'],
  ['Fragmented journey planning', 'Travelers compare modes, transfers, and fares across separate services.', 'Compare Grab-only, Grab + Bus, and Grab + Metro in one workflow.', 'Simplify route comparison.'],
  ['Uncertain time–cost trade-offs', 'Fares, durations, and transfer requirements vary by mode.', 'Estimate cost with machine learning and duration with rules, then compare alternatives.', 'Help travelers make a more informed trade-off.'],
];

const routes = [
  ['Grab-only', ['Origin', 'Ride-hailing', 'Destination']],
  ['Grab + Bus', ['Origin', 'Ride-hailing connection', 'Bus journey', 'Final connection', 'Destination']],
  ['Grab + Metro', ['Origin', 'Ride-hailing connection', 'Metro journey', 'Final connection', 'Destination']],
] as const;

const requirements = [
  ['Location input', 'Enter an origin and destination.'],
  ['Location resolution', 'Resolve local aliases or geocode with OpenStreetMap Nominatim.'],
  ['Transit matching', 'Find nearby bus and metro stops using available location data.'],
  ['Route generation', 'Generate supported ride-hailing and transit-assisted alternatives.'],
  ['Cost estimation', 'Estimate cost with Random Forest where available, with a rule-based fallback.'],
  ['Time estimation', 'Estimate duration from distance and travel assumptions.'],
  ['Route comparison', 'Apply prototype selection rules and show suggested routes and transfers.'],
];

const layers = [
  ['Presentation', 'Interactive Python prototype with origin and destination input and a route comparison display.'],
  ['Geospatial Data', 'Local aliases, OpenStreetMap Nominatim, bus and metro stop data, and distance and proximity calculations.'],
  ['Intelligence & Business Logic', 'Candidate generation, Random Forest cost estimation, rule-based time estimation, and recommendation logic.'],
  ['Output', 'Estimated cost and duration, suggested transportation alternatives, and transfer information.'],
];

const roadmap = [
  ['Week 1', 'Project setup', 'Initiation, scope, and planning.'],
  ['Sprint 1 · Weeks 2–3', 'Discovery', 'Problem framing, AI Canvas, market analysis, data inventory, and interface mockups.'],
  ['Sprint 2 · Weeks 4–5', 'Data & baseline', 'EDA, preprocessing, baseline models, and initial evaluation.'],
  ['Sprint 3 · Weeks 6–7', 'Model evaluation', 'Model comparison, SHAP explainability, business case, and deployment planning.'],
  ['Sprint 4 · Weeks 8–9', 'Prototype & demo', 'Interactive MVP, demonstration, presentation, and final report.'],
  ['Week 10', 'Closeout', 'Final documentation, handoff, and lessons learned.'],
];

const artifacts = [
  ['WBS', 'Defined scope and split it into deliverables, milestones, and work packages.'],
  ['RACI', 'Clarified ownership and accountability across workstreams.'],
  ['Sprint Planning', 'Sequenced research, data, modeling, and prototype work.'],
  ['OKRs', 'Documented proposed product and operational success criteria.'],
  ['Risk Management', 'Identified data quality, recommendation accuracy, coverage, and rollout risks.'],
  ['Communication', 'Coordinated team communication and handoffs.'],
  ['Closeout', 'Recorded deliverables and lessons learned.'],
];

const contributions = [
  ['Project Leadership', 'Led a seven-member project team, including herself, coordinating scope, responsibilities, sprint delivery, and collaboration.'],
  ['Business & Product Analysis', 'Turned mobility problems into product requirements and contributed to interface mockups and recommendation workflows.'],
  ['API Integration & Prototype Development', 'Integrated OpenStreetMap Nominatim location processing into the interactive Python prototype.'],
  ['Data Analysis & Model Evaluation', 'Contributed to data preparation, model comparison, explainability, and selection of Random Forest for cost prediction.'],
];

const iconPaths = {
  pin: 'M20 9c0 6-8 12-8 12S4 15 4 9a8 8 0 1 1 16 0zM12 9h.01',
  route: 'M4 6h11a4 4 0 0 1 0 8H9a2 2 0 0 0 0 4h11m-3-3 3 3-3 3',
  chart: 'M3 3v18h18M7 16l4-5 4 2 5-7',
  car: 'M3 13l3-6h12l3 6v5h-3m-12 0H3v-5h18M6 18h12',
  bus: 'M5 18V5h14v13H5zm0-5h14M7 18v3m10-3v3M8 15h.01m8 0h.01',
  rail: 'M5 16V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v11H5zm0-5h14m-9 5-4 5m8-5 4 5',
  list: 'M8 5h13M8 12h13M8 19h13M3 5h.01M3 12h.01M3 19h.01',
};
function Icon({ name }: { name: keyof typeof iconPaths }) {
  return <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={iconPaths[name]} /></svg>;
}

const skills = ['Data Analysis', 'OpenStreetMap', 'API Integration', 'Agile Project Management', 'EDA', 'Python', 'Model Evaluation', 'Data-driven Decision Making', 'SHAP', 'CPMAI', 'Agile / Scrum', 'WBS', 'RACI', 'Risk Management', 'Project Leadership', 'Business Rules Definition', 'Decision Logic', 'Fallback Mechanism Design', 'System Workflow Design'];

function ComparisonBars({ rows, digits }: { rows: ReadonlyArray<readonly [string, number]>; digits: number }) {
  return <ol className={styles.bars}>{rows.map(([name, value]) => (
    <li key={name} data-selected={name === 'Random Forest' || undefined}>
      <div><span>{name}</span><strong>{value.toFixed(digits)}</strong></div>
      <div className={styles.track} aria-hidden="true"><span style={{ width: (value * 100) + '%' }} /></div>
    </li>
  ))}</ol>;
}

function Route({ stops }: { stops: readonly string[] }) {
  return <ol className={styles.route}>{stops.map(stop => <li key={stop}>{stop}</li>)}</ol>;
}

export function GrabMate() {
  return (
    <article id="grabmate" aria-labelledby="grabmate-title" className={styles.project}>
      <div className={layout.content}>
        <header className={styles.hero}>
          <div>
            <p className={styles.label}>05 / AI &amp; Mobility Innovation</p>
            <h2 id="grabmate-title">GrabMate</h2>
            <p className={styles.subtitle}>AI-Assisted Multimodal Route Recommendation</p>
            <p>Connecting the first and last mile through multimodal journey recommendations.</p>
            <dl className={styles.metadata}>
              <div><dt>Role</dt><dd>Project Lead</dd></div>
              <div><dt>Delivery</dt><dd>7 members including the Project Lead · 10 weeks · 2025</dd></div>
              <div><dt>Methodology</dt><dd>CPMAI × Agile</dd></div>
              <div><dt>Technology</dt><dd>Python, OpenStreetMap, Nominatim, Random Forest, SHAP</dd></div>
            </dl>
            <a className={styles.repository} href="https://github.com/mytamle2911-cloud/grabmate-multimodal-route-recommendation">View GitHub repository ↗</a>
          </div>
          <figure className={styles.heroVisual}>
            <svg viewBox="0 0 420 250" role="img" aria-label="Conceptual map with ride-hailing, bus, and metro connections between an origin and destination">
              <defs><pattern id="grabmate-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#224032" strokeWidth="1" /></pattern></defs>
              <rect width="420" height="250" rx="10" fill="url(#grabmate-grid)" />
              <path d="M55 168H115L172 69H266L363 103" fill="none" stroke="#00d16c" strokeWidth="4" strokeLinecap="round" />
              <path d="M55 168H115L169 197H260L363 103" fill="none" stroke="#8bd4b0" strokeWidth="3" strokeDasharray="7 7" />
              <path d="M55 168H115L225 116H300L363 103" fill="none" stroke="#70a98c" strokeWidth="3" />
              <g fill="#10251a" stroke="#00d16c" strokeWidth="3"><circle cx="55" cy="168" r="9" /><circle cx="115" cy="168" r="6" /><circle cx="172" cy="69" r="6" /><circle cx="260" cy="197" r="6" /><circle cx="363" cy="103" r="9" /></g>
              <g fill="#fff" fontSize="13" fontFamily="Arial, sans-serif"><text x="38" y="149">Origin</text><text x="185" y="56">Metro</text><text x="226" y="219">Bus</text><text x="211" y="104">Ride-hailing</text><text x="318" y="84">Destination</text></g>
            </svg>
            <figcaption>Conceptual route connections</figcaption>
          </figure>
        </header>

        <dl className={styles.metrics}>
          {achievements.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <p className={styles.context}>Independent academic Python proof of concept for Ho Chi Minh City. Model metrics come from an offline evaluation on simulated coursework data.</p>

        <section className={layout.section}>
          <h3><span>01</span> Connecting the First &amp; Last Mile</h3>
          <p>What problem are we solving? Around Metro Line 1, the challenge is planning the whole trip, from reaching the first station to comparing transfers and getting to the final destination.</p>
          {challenges.map(([title, cause, solution, value], index) => (
            <div className={styles.mapping} key={title}>
              <div><Icon name={(['pin', 'route', 'chart'] as const)[index]} /><h4>{title}</h4><p>{cause}</p></div>
              <div><p className={styles.label}>Proposed Solution</p><p>{solution}</p></div>
              <div><p className={styles.label}>Expected User Value</p><p>{value}</p></div>
            </div>
          ))}
          <figure className={styles.routes}>
            <figcaption>Three conceptual travel alternatives · Illustrative routes</figcaption>
            {routes.map(([title, stops], index) => <div key={title} className={styles.routeRow} data-route={index}><h4><Icon name={(['car', 'bus', 'rail'] as const)[index]} />{title}</h4><Route stops={stops} /></div>)}
          </figure>
        </section>

        <section className={layout.section}>
          <h3><span>02</span> Understanding Urban Mobility Through Data</h3>
          <p>What can data tell us? The coursework combined public transit and geospatial information with 500 simulated trip samples across a dataset organized into 10 tables.</p>
          <div className={styles.grid}>
            <div><Icon name="rail" /><h5>Transit</h5><p>Bus and metro stations, routes, and fares.</p></div>
            <div><Icon name="car" /><h5>Traffic</h5><p>Simulated congestion, speed, and time patterns.</p></div>
            <div><Icon name="chart" /><h5>Pricing &amp; journeys</h5><p>Pricing rules and multimodal trip samples.</p></div>
          </div>
          <h4 className={styles.subheading}>Data preparation pipeline</h4>
          <Route stops={['Data collection', 'Data cleaning', 'EDA', 'Feature preparation', 'Model evaluation']} />
          <figure className={styles.chart}>
            <figcaption>Correlation between distance and duration · Simulated dataset</figcaption>
            <ComparisonBars rows={correlations} digits={2} />
          </figure>
          <p>Distance was strongly associated with duration in these samples, making it a useful input alongside mode and transfer assumptions. These correlations describe associations in the simulated data.</p>
        </section>

        <section className={layout.section}>
          <h3><span>03</span> Making Evidence-based Decisions</h3>
          <p>Which model works best? Random Forest led on all four offline cost metrics across the five evaluated models.</p>
          <figure className={styles.chart}>
            <figcaption>Offline cost prediction R² · 80/20 coursework holdout</figcaption>
            <ComparisonBars rows={models.map(({ name, r2 }) => [name, r2])} digits={3} />
          </figure>
          <dl className={styles.modelMetrics}>
            {[[selectedModel.r2.toFixed(3), 'R²'], [selectedModel.mae + ' VND', 'MAE'], [selectedModel.mape + '%', 'MAPE'], [selectedModel.rmse + ' VND', 'RMSE'], [maeReduction + '%', 'Lower MAE vs Dummy']].map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          <details className={styles.requirements}>
            <summary>View detailed offline model evaluation</summary>
            <div className={styles.tableScroll} tabIndex={0} role="region" aria-label="Offline model metrics">
              <table><thead><tr><th scope="col">Model</th><th scope="col">MAE (VND)</th><th scope="col">MAPE</th><th scope="col">RMSE (VND)</th><th scope="col">R²</th></tr></thead>
                <tbody>{models.map(({ name, mae, mape, rmse, r2 }) => <tr key={name}><th scope="row">{name}</th><td>{mae}</td><td>{mape.toFixed(2)}%</td><td>{rmse.toFixed(2)}</td><td>{r2.toFixed(3)}</td></tr>)}</tbody>
              </table>
            </div>
          </details>
        </section>

        <section className={layout.section}>
          <h3><span>04</span> Connecting Data, APIs &amp; Business Logic</h3>
          <p>How does data become a product? The Python prototype translates user locations into comparable journey options.</p>
          <h4 className={styles.subheading}>OpenStreetMap Integration &amp; Data Flow</h4>
          <ol className={styles.dataFlow}>
            <li>Origin &amp; destination</li><li>OpenStreetMap location resolution</li><li>Transit stop matching</li>
            <li>Eligible alternatives<small>Grab-only · Grab + Bus · Grab + Metro</small></li>
            <li>Parallel estimation<small>Cost · Random Forest or fallback<br />Time · Distance and mode rules</small></li>
            <li>Route comparison &amp; recommendation</li>
          </ol>
          <h4 className={styles.subheading} id="grabmate-workflow">System Workflow</h4>
          <figure className={styles.workflowFigure}>
            <a href={workflowImage} target="_blank" rel="noreferrer" aria-label="Open full-size GrabMate system workflow">
              <img src={workflowImage} width="1920" height="1080" alt="GrabMate system flowchart showing location resolution, model prediction and fallback, and route selection." loading="lazy" />
            </a>
            <figcaption><a className={layout.link} href={workflowImage} target="_blank" rel="noreferrer">View Full Size ↗</a></figcaption>
          </figure>
          <details className={styles.requirements}>
            <summary>Read workflow as text</summary>
            <ol className={styles.workflowSteps}>{decisionSteps.map(step => <li key={step}>{step}</li>)}</ol>
          </details>
          <div className={styles.two}>
            <div><Icon name="route" /><h4>Fallback Mechanism</h4><p>Use rule-based cost estimation when the model pipeline is unavailable or prediction fails.</p></div>
            <div><Icon name="list" /><h4>Recommendation Priority</h4><p>Choose the lowest estimated cost. If costs tie, choose the shortest estimated travel time.</p></div>
          </div>
          <details className={styles.requirements}>
            <summary>Functional requirements and system layers</summary>
            <ul className={styles.grid}>{layers.map(([title, detail]) => <li key={title}><h5>{title}</h5><p>{detail}</p></li>)}</ul>
            <ol className={styles.grid}>
              {requirements.map(([title, detail], index) => <li key={title}><h5>FR-0{index + 1} · {title}</h5><p>{detail}</p></li>)}
            </ol>
          </details>
        </section>

        <section className={layout.section}>
          <h3><span>05</span> Leading an AI Project in 10 Weeks</h3>
          <p>How did we deliver it? The documented plan paired CPMAI for the AI lifecycle with four two-week Agile development sprints between setup and closeout.</p>
          <ol className={styles.roadmap}>
            {roadmap.map(([weeks, title, detail]) => <li key={weeks}><p className={styles.label}>{weeks}</p><h4>{title}</h4><p>{detail}</p></li>)}
          </ol>
          <h4 className={styles.subheading}>Project Management Artifacts</h4>
          <div className={styles.grid}>
            <div><Icon name="list" /><h5>Progress Tracking</h5><p>Tracked sprint progress in Notion.</p></div>
            {artifacts.map(([title, detail]) => <div key={title}><Icon name="list" /><h5>{title}</h5><p>{detail}</p></div>)}
          </div>
        </section>

        <section className={layout.section}>
          <h3><span>06</span> Ownership, Outcomes &amp; Learnings</h3>
          <div className={styles.two}>
            {contributions.map(([title, detail], index) => <div key={title}><Icon name={(['list', 'route', 'pin', 'chart'] as const)[index]} /><h4>{title}</h4><p>{detail}</p></div>)}
          </div>
          <h4 className={styles.subheading}>Project Outcomes</h4>
          <p>The team produced a Python proof of concept with three route alternatives, a comparative evaluation of five cost models, and structured project management documentation.</p>
          <ul className={styles.tags} aria-label="Competencies">{skills.map(skill => <li key={skill}>{skill}</li>)}</ul>
        </section>
      </div>
    </article>
  );
}
