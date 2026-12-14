import { expansion, financials, personas, phases } from '../data/schaeffler-strategy';
import layout from './ticket-agent.module.css';
import styles from './schaeffler.module.css';

const images = '/images/schaeffler/';

const metrics = [
  ['9', 'Total team members'],
  ['2', 'Industry representatives'],
  ['8.5/10', 'Project evaluation'],
];

const challenges = [
  ['Home-charging protection', 'Abnormal conditions are hard to see', 'Monitoring, risk detection and proposed intervention', 'Potentially better charging visibility and protection'],
  ['Charging visibility', 'Status and energy use are hard to check', 'Mobile alerts, energy and estimated cost tracking', 'More informed charging decisions'],
  ['Consumer-facing brand visibility', 'Limited direct value for EV owners', 'Branded adapter, app and partner distribution', 'Potential engagement and differentiation'],
];

const market = [
  ['market', 'EV Aftermarket', 'Electrification reshapes aftermarket products and services.'],
  ['car', 'Vietnam’s EV Transition', 'Explore how suppliers and service partners could support local EV owners.'],
  ['bolt', 'Home Charging & Support', 'Investigate where owners need more visibility and technical support.'],
] as const;

const hardware = ['Electrical monitoring', 'Risk detection', 'Automatic power cut-off', 'Visual status indicator'];

const contributions = [
  ['market', 'Market & Industry Research', 'Analyzed the EV aftermarket and home-charging opportunities.'],
  ['bolt', 'Product Innovation', 'Translated three challenges into adapter and app requirements.'],
  ['route', 'Business Strategy', 'Developed the proposed B2B2C model and positioning.'],
  ['people', 'Leadership & Stakeholder Engagement', 'Led a nine-member team and presented the proposal to industry representatives.'],
] as const;

const heroSkills = ['Market Research', 'Product Innovation', 'Go-to-Market Strategy', 'Business Model Design', 'Commercial Feasibility', 'Project Leadership'];
const competencies = ['Market Research', 'Customer Segmentation', 'Customer Personas', 'Innovation Strategy', 'Product Concept Development', 'Business Model Design', 'B2B2C Strategy', 'Go-to-Market Strategy', 'Channel Strategy', 'KPI Planning', 'Commercial Feasibility', 'Stakeholder Engagement', 'Project Leadership'];

const iconPaths = {
  market: 'M3 3v18h18M7 16l4-5 4 2 5-7',
  car: 'M5 17H3v-5l3-6h12l3 6v5h-2M5 17v2m14-2v2M3 12h18M8 17h8',
  bolt: 'M13 2 4 14h7l-1 8 10-12h-7z',
  route: 'M6 6h9a4 4 0 0 1 0 8h-5a2 2 0 0 0 0 4h8M15 15l3 3-3 3M3 6a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0z',
  people: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0zm4-4a4 4 0 0 1 0 8',
};

function Icon({ name }: { name: keyof typeof iconPaths }) {
  return <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={iconPaths[name]} /></svg>;
}

function GoToMarket() {
  return (
    <section className={layout.section}>
      <h3><span>05</span> From Innovation to Market</h3>
      <p>How do we bring it to market? The team proposed building awareness first, then using technical support to help customers move from interest to purchase.</p>
      <figure className={styles.funnel}>
        <figcaption>Proposed GTM funnel · Stage widths are illustrative</figcaption>
        <ol>
          {phases.map(({ name, goal, activities, targets }, index) => (
            <li key={name}>
              <h4><Icon name={(['bolt', 'people', 'route'] as const)[index]} />{name}</h4>
              <p><strong>{goal}</strong></p>
              <p>{activities}</p>
              <ul className={styles.kpis} aria-label={name + ' proposed KPIs'}>
                {targets.map(target => <li key={target}>{target}</li>)}
              </ul>
            </li>
          ))}
        </ol>
      </figure>
      <h4 className={styles.subheading}>Proposed 12-month roadmap</h4>
      <ol className={styles.timeline}>
        {phases.map(({ name, months, duration }) => (
          <li key={name} style={{ flex: duration }}><small>{months}</small><strong>{name}</strong></li>
        ))}
      </ol>

      <h4 className={styles.subheading}>How the proposed channels work together</h4>
      <div className={styles.channels}>
        <div><Icon name="market" /><h5>Digital</h5><p>Facebook, YouTube, TikTok, EV communities, landing page, email and SMS.</p></div>
        <div><Icon name="car" /><h5>Physical</h5><p>Automotive retailers, garages, charging stations, showrooms and technical workshops.</p></div>
      </div>
      <ol className={styles.channelFlow + ' ' + styles.flow} aria-label="Shared path from channel discovery to purchase and referral">
        <li>Lead Generation</li><li>Technical Consultation</li><li>Partner-assisted Purchase</li><li>Customer Reviews &amp; Referrals</li>
      </ol>

      <h4 className={styles.subheading}>Proposed three-year expansion</h4>
      <ol className={styles.expansion + ' ' + styles.three}>
        {expansion.map(([year, name, description]) => (
          <li key={year}><small>{year}</small><h5>{name}</h5><p>{description}</p></li>
        ))}
      </ol>
    </section>
  );
}

function CommercialFeasibility() {
  const { productionCost, distributorPrice, retailRange, initialInvestment, projection } = financials;
  const profit = distributorPrice - productionCost;
  const margin = profit / distributorPrice * 100;
  const format = new Intl.NumberFormat('en');
  const maxUnits = Math.max(...projection.map(({ units }) => units));
  return (
    <section className={layout.section}>
      <h3><span>06</span> Evaluating Commercial Feasibility</h3>
      <p>Can this become a viable business? The team modeled proposed prices and a base revenue scenario to test the commercial assumptions.</p>
      <h4 className={styles.subheading}>Pricing &amp; unit economics</h4>
      <p className={styles.label}>Project financial assumptions</p>
      <dl className={styles.pricing}>
        <div><dt>Proposed distributor price</dt><dd>VND {format.format(distributorPrice)}</dd></div>
        <div><dt>Proposed retail price</dt><dd>VND {retailRange.map(value => format.format(value)).join('–')}</dd></div>
      </dl>
      <div className={styles.splitBar} aria-hidden="true">
        <span style={{ flex: productionCost }} /><span style={{ flex: profit }} />
      </div>
      <dl className={styles.economicsLegend}>
        <div><dt>Estimated production cost</dt><dd>VND {format.format(productionCost)}</dd></div>
        <div><dt>Implied gross profit per unit</dt><dd>VND {format.format(profit)} · {margin.toFixed(1)}% implied gross margin</dd></div>
      </dl>
      <p className={styles.note}>Gross margin uses distributor price less production cost. Operating, distribution, warranty and marketing costs are outside this calculation.</p>
      <figure className={styles.projection}>
        <figcaption><h4>Three-year revenue projection</h4><p>Base scenario · VND billions · At the proposed distributor price</p></figcaption>
        <ol>
          {projection.map(({ year, stage, units }) => (
            <li key={year}>
              <div><strong>{year} · {stage}</strong><span>{format.format(units)} units</span></div>
              <div className={styles.chartTrack}>
                <span aria-hidden="true" style={{ width: (units / maxUnits * 100) + '%' }} />
                <strong>{format.format(units * distributorPrice / 1e9)}</strong>
              </div>
            </li>
          ))}
        </ol>
        <p>Estimated initial investment <strong>VND {initialInvestment} billion</strong></p>
      </figure>
    </section>
  );
}

export function Schaeffler() {
  return (
    <article id="schaeffler" aria-labelledby="schaeffler-title" className={styles.caseStudy}>
      <div className={layout.content}>
        <header className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.label}>04 / Product Innovation &amp; Strategy</p>
            <h2 id="schaeffler-title">Schaeffler</h2>
            <p className={styles.subtitle}>EV Automotive Aftermarket Innovation Strategy</p>
            <p>Exploring how Schaeffler could translate its automotive component expertise into a consumer-facing EV aftermarket product, supported by a B2B2C go-to-market strategy.</p>
            <dl className={styles.meta}>
              <div><dt>Role</dt><dd>Project Lead</dd></div>
              <div><dt>Project type</dt><dd>Industry-focused product innovation</dd></div>
            </dl>
          </div>
          <figure className={styles.heroVisual}>
            <img src={images + 'e-guard.png'} alt="E-Guard adapter concept with an illuminated green indicator" width="1920" height="1080" loading="lazy" />
            <figcaption>Proposed E-Guard product concept</figcaption>
          </figure>
        </header>

        <dl className={styles.metrics}>
          {metrics.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <ul className={styles.tags} aria-label="Project competencies">{heroSkills.map(skill => <li key={skill}>{skill}</li>)}</ul>

        <section className={layout.section}>
          <h3><span>01</span> Discovering the EV Aftermarket</h3>
          <p>Where is the opportunity? Vietnam’s EV transition opens new aftermarket opportunities and raises a question for Schaeffler: how could its B2B component expertise translate into value for EV owners?</p>
          <div className={styles.three}>
            {market.map(([icon, title, description]) => <div key={title}><Icon name={icon} /><h4>{title}</h4><p>{description}</p></div>)}
          </div>
        </section>

        <section className={layout.section}>
          <h3><span>02</span> Understanding Our Customers</h3>
          <p>Who are we building for? The project’s interviews and persona analysis informed two complementary customer profiles.</p>
          <div className={styles.personas}>
            {personas.map(({ segment, title, profile, goals, friction, value }) => (
              <div key={segment}>
                <Icon name={segment === 'B2B' ? 'people' : 'car'} />
                <p className={styles.label}>{segment} persona</p>
                <h4>{title}</h4>
                <p>{profile}</p>
                <dl><div><dt>Goals</dt><dd>{goals}</dd></div><div><dt>Pain points</dt><dd>{friction}</dd></div><div><dt>Proposed value</dt><dd>{value}</dd></div></dl>
              </div>
            ))}
          </div>
          <p className={styles.takeaway}>Retailers need differentiated EV products, while EV owners need greater confidence in home charging.</p>
        </section>

        <section className={layout.section}>
          <h3><span>03</span> Reimagining the Business Model</h3>
          <p>How can Schaeffler create value? The proposed B2B2C model connects its technical expertise with partner access and a product EV owners can use directly.</p>
          <div className={styles.strategy}>
            <div>
              <p className={styles.label}>Existing B2B positioning</p>
              <ol className={styles.flow}><li>Schaeffler</li><li>Business Customers</li></ol>
            </div>
            <div>
              <p className={styles.label}>Proposed B2B2C expansion</p>
              <ol className={styles.flow}>
                <li><strong>Schaeffler</strong><small>Product &amp; brand positioning</small></li>
                <li><strong>Distribution &amp; Service Partners</strong><small>Distribution &amp; market access</small></li>
                <li><strong>EV Owners</strong><small>End-user experience</small></li>
              </ol>
              <p className={styles.feedbackLoop}>↶ Proposed consumer feedback to product development</p>
            </div>
          </div>
          <h4 className={styles.subheading}>Proposed strategic targets</h4>
          <dl className={styles.metrics}>
            <div><dt>EV aftermarket revenue contribution to Vehicle Lifetime Solutions in Vietnam</dt><dd>25%</dd></div>
            <div><dt>Annual EV aftermarket revenue growth</dt><dd>30%</dd></div>
            <div><dt>Physical touchpoints</dt><dd>150</dd></div>
          </dl>
          <div className={styles.splitBar} aria-hidden="true"><span style={{ flex: 50 }} /><span style={{ flex: 100 }} /></div>
          <ul className={styles.networkLegend}><li>50 authorized garages</li><li>100 strategic retailers</li></ul>
        </section>

        <section className={layout.section}>
          <h3><span>04</span> Introducing E-Guard</h3>
          <p>What should we build? The team used the customer needs to connect three market gaps to proposed capabilities.</p>
          <h4 className={styles.subheading}>Three Challenges. One Integrated Solution.</h4>
          <div className={styles.mapping}>
            {challenges.map(([title, problem, solution, value], index) => (
              <div className={styles.challenge} key={title}>
                <h4><Icon name={(['bolt', 'car', 'people'] as const)[index]} />{title}</h4>
                <ol className={styles.flow}>
                  <li><small>Market Gap</small>{problem}</li>
                  <li><small>Proposed Capability</small>{solution}</li>
                  <li><small>Expected Value</small>{value}</li>
                </ol>
              </div>
            ))}
          </div>
          <h4 className={styles.subheading}>Meet E-Guard</h4>
          <p>E-Guard pairs a proposed charging adapter with a mobile app. The concept is intended for EV owners who charge at home and the aftermarket partners who serve them.</p>

          <h4 className={styles.subheading}>Smart EV Adapter</h4>
          <div className={styles.hardware}>
            <a className={styles.imageLink} href={images + 'e-guard.png'} target="_blank" rel="noreferrer" aria-label="View full-size E-Guard adapter concept">
              <img src={images + 'e-guard.png'} alt="Proposed E-Guard adapter and its status indicator" width="1920" height="1080" loading="lazy" />
            </a>
            <ul className={styles.features} aria-label="Conceptual adapter features">
              {hardware.map(feature => <li key={feature}><Icon name="bolt" />{feature}</li>)}
            </ul>
          </div>

          <h4 className={styles.subheading}>Companion Mobile Application</h4>
          <figure>
            <a className={styles.imageLink} href={images + 'companion-app.png'} target="_blank" rel="noreferrer" aria-label="View full-size E-Guard app mockups">
              <img src={images + 'companion-app.png'} alt="Two Vietnamese app mockups showing an emergency alert and an energy dashboard" width="1920" height="1080" loading="lazy" />
            </a>
            <figcaption className={styles.two}>
              <div><h4>01 / Emergency Alert</h4><p>Notify the user when an abnormal charging condition is detected.</p></div>
              <div><h4>02 / Charging &amp; Energy Dashboard</h4><p>Show charging activity, consumption trends, and estimated costs.</p></div>
            </figcaption>
          </figure>
          <p className={styles.note}>Temperatures, energy values, costs, and usage figures shown are illustrative mockup data.</p>

          <h4 className={styles.subheading}>Conceptual Charging Workflow</h4>
          <div className={styles.workflow}>
            <ol className={styles.steps} aria-label="Charging assessment flow">
              <li><Icon name="car" />EV Charging Session</li>
              <li><Icon name="bolt" />Electrical &amp; Thermal Monitoring</li>
              <li><span className={styles.decisionIcon} aria-hidden="true" />Condition Assessment</li>
            </ol>
            <div className={styles.branches}>
              <div><h4>Normal condition</h4><p>Continue monitoring and display charging status.</p></div>
              <div className={styles.alert}><h4>Abnormal condition</h4><p>Trigger proposed protective intervention and notify the user.</p></div>
            </div>
          </div>
          <p className={styles.note}>Automatic power interruption requires engineering validation.</p>
          <p className={styles.takeaway}>The next challenge was not only designing the product, but determining how it could reach the market.</p>
        </section>

        <GoToMarket />
        <CommercialFeasibility />

        <section className={layout.section}>
          <h3><span>07</span> Industry Feedback &amp; Ownership</h3>
          <p>What did we validate and deliver?</p>
          <div className={styles.two}>
            <div><Icon name="people" /><h4>Schaeffler</h4><p>Automotive component supplier perspective.</p></div>
            <div><Icon name="car" /><h4>VinFast</h4><p>EV manufacturer perspective.</p></div>
          </div>
          <p className={styles.note}>Both representatives gave positive feedback on the proposal’s feasibility. This was industry feedback. Formal engineering validation and commercial adoption remain unverified.</p>
          <h4 className={styles.subheading}>My Contributions</h4>
          <div className={styles.two}>
            {contributions.map(([icon, title, description]) => <div key={title}><Icon name={icon} /><h4>{title}</h4><p>{description}</p></div>)}
          </div>
          <h4 className={styles.subheading}>Project Outcomes</h4>
          <p>The team delivered an EV aftermarket opportunity analysis, customer personas, an integrated hardware and mobile product concept, a proposed B2B2C go-to-market strategy, and a scenario-based commercial feasibility assessment. The project received an academic score of <strong>8.5/10</strong>.</p>
          <ul className={styles.tags} aria-label="Competencies applied">
            {competencies.map(skill => <li key={skill}>{skill}</li>)}
          </ul>
        </section>
      </div>
    </article>
  );
}
