import type { CSSProperties, ReactNode } from 'react';
import layout from './ticket-agent.module.css';
import styles from './lc-foods.module.css';
import { caseNotes, metrics } from '../data/lc-foods';

const assets = '/images/lc-foods/';

const paths = {
  shipment: 'M3 7h12v10H3z M15 10h3l3 4v3h-6 M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  trace: 'M12 22s7-5 7-12a7 7 0 0 0-14 0c0 7 7 12 7 12z M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  search: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M15 15l6 6',
  chart: 'M3 3v18h18 M7 15l4-4 3 3 6-7 M16 7h4v4',
  document: 'M6 3h9l4 4v14H6z M14 3v5h5 M9 12h7 M9 16h7',
  cloud: 'M6 18h12a4 4 0 0 0 0-8 6 6 0 1 0-11 5 M12 13v7 M9 17l3 3 3-3',
  flask: 'M9 3h6 M10 3v7l-6 9a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-9V3 M8 15h8',
  check: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M7 12l3 3 7-7',
  server: 'M4 4h16v6H4z M4 14h16v6H4z M7 7h1 M7 17h1',
  qr: 'M3 3h6v6H3z M15 3h6v6h-6z M3 15h6v6H3z M15 15h2v2h-2z M21 15v6h-6',
  people: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-4 M16 3a4 4 0 0 1 0 8',
  flow: 'M3 3h6v6H3z M15 15h6v6h-6z M6 9v9h9 M15 6h6 M18 3v6',
} as const;

type Icon = keyof typeof paths;
type Step = readonly [Icon, string, boolean?];

function Glyph({ name }: { name: Icon }) {
  return <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}

function InfoBlock({ icon, title, children }: { icon: Icon; title: string; children: ReactNode }) {
  return <div className={styles.info}><Glyph name={icon} /><div><h4>{title}</h4><p>{children}</p></div></div>;
}

function StepNode({ step }: { step: Step }) {
  return <li className={step[2] ? styles.highlight : undefined}><span><Glyph name={step[0]} />{step[1]}</span></li>;
}

function Screenshot({ file, title, description, features, frame }: {
  file: string;
  title: string;
  description: string;
  features: string[];
  frame: readonly [number, number, number, number];
}) {
  const url = assets + file;
  const [x, y, width, height] = frame;
  const crop = { '--frame-x': x, '--frame-y': y, '--frame-width': width, '--frame-height': height } as CSSProperties;
  return <figure className={styles.screenshot}>
    <a className={styles.screenshotFrame} href={url} target="_blank" rel="noreferrer" style={crop} aria-label={'View full-size ' + title}>
      <img src={url} width="1920" height="1080" alt={description} loading="lazy" />
    </a>
    <figcaption><strong>{title}</strong><a className={layout.link} href={url} target="_blank" rel="noreferrer">View full size ↗</a></figcaption>
    <ol className={styles.features}>{features.map(feature => <li key={feature}>{feature}</li>)}</ol>
  </figure>;
}

function ArchitectureNode({ icon, title, children }: { icon: Icon; title: string; children?: ReactNode }) {
  return <div className={styles.architectureNode}><Glyph name={icon} /><div><strong>{title}</strong>{children}</div></div>;
}

const current: Step[] = [
  ['shipment', 'Supplier delivers materials and documents'], ['document', 'Procurement receives batch information'],
  ['search', 'Manually verify ESG data', true], ['server', 'Record available data in ERP'],
  ['people', 'Follow up on missing information', true], ['document', 'Manually consolidate export evidence', true],
];
const intake: Step[] = [
  ['cloud', 'Submit batch data via Supplier Portal'], ['document', 'Add origin, certificates and ESG evidence'],
];
const approved: Step[] = [
  ['people', 'Proceed to procurement approval'], ['server', 'Transfer validated data to SAP core', true],
  ['search', 'Review batch and compliance status'], ['qr', 'Generate batch passport and QR code', true], ['trace', 'Retrieve traceability records'],
];
const mapping: [Icon, string, string, string][] = [
  ['trace', 'Raw Material Traceability', 'Unclear Batch Origins', 'Structured Supplier and GPS Origin Records'],
  ['cloud', 'Carbon Emissions Tracking', 'Limited ESG Visibility', 'Centralized Emissions Monitoring'],
  ['flask', 'Packaging Chemical Data', 'Compliance Uncertainty', 'Chemical Data and Compliance Validation'],
];
const tags = ['Gap Analysis', 'Requirements Gathering', 'Business Process Analysis', 'Stakeholder Analysis', 'SAP ERP', 'Digital Transformation', 'Cost–Benefit–Risk Analysis', 'Project Leadership', 'Change Management'];

export function LcFoods() {
  return (
    <article id="lc-foods" aria-labelledby="lc-foods-title" className={styles.caseStudy}>
      <div className={layout.content}>
        <header className={styles.hero}>
          <img src={assets + 'facility.webp'} width="1440" height="810" alt="LC Foods manufacturing facility with loading bays and the LC Foods sign" loading="lazy" />
          <div className={styles.heroCopy}>
            <p className={styles.label}>03 / Digital Transformation</p>
            <h2 id="lc-foods-title">LC Foods</h2>
            <p className={styles.subtitle}>Food Export ESG Transformation</p>
          </div>
        </header>
        <dl className={styles.metadata}>
          <div><dt>Role</dt><dd>Project Lead &amp; Procurement Case Owner</dd></div>
          <div><dt>Project type</dt><dd>Digital Transformation Consulting</dd></div>
          <div><dt>Focus</dt><dd>Business Analysis · SAP · ESG Traceability</dd></div>
        </dl>

        <section className={layout.section}>
          <h3><span>01</span> Business Context &amp; Challenge</h3>
          <p>LC Foods used SAP S/4HANA for procurement and operations. Gaps in ESG data and batch traceability made export evidence harder to prepare.</p>
          <div className={styles.infoGrid}>
            <InfoBlock icon="shipment" title="Export Rejection">Import rejection and recall risks.</InfoBlock>
            <InfoBlock icon="trace" title="Limited Traceability">Delayed regulatory responses.</InfoBlock>
            <InfoBlock icon="search" title="Manual Inspections">Higher operating costs.</InfoBlock>
            <InfoBlock icon="chart" title="Revenue at Risk">Fewer export opportunities.</InfoBlock>
          </div>
        </section>

        <section className={layout.section}>
          <h3><span>02</span> From Business Gaps to System Requirements</h3>
          <ul className={styles.mapping} aria-label="Business gap to impact to proposed requirement">
            {mapping.map(([icon, gap, impact, requirement]) => <li key={gap}>
              <div><Glyph name={icon} /><span><small>Business gap</small>{gap}</span></div>
              <div><span><small>Business impact</small>{impact}</span></div>
              <div><Glyph name="check" /><span><small>Proposed requirement</small>{requirement}</span></div>
            </li>)}
          </ul>
          <div className={styles.infoGrid}>
            <InfoBlock icon="chart" title="Grow Export Revenue"><strong>25%</strong> export revenue growth proposed target.</InfoBlock>
            <InfoBlock icon="document" title="Optimize Operational and Financial Costs">Reduce manual checks and support green credit assessments.</InfoBlock>
          </div>
        </section>

        <section className={layout.section}>
          <h3><span>03</span> Redesigning the Procurement Workflow</h3>
          <div className={styles.processGrid}>
            <div className={styles.current}><h4>AS-IS <small>Conceptual current state</small></h4>
              <ol className={styles.steps}>{current.map(step => <StepNode key={step[1]} step={step} />)}</ol>
            </div>
            <div className={styles.proposed}><h4>TO-BE <small>Proposed future state</small></h4>
              <ol className={styles.steps}>{intake.map(step => <StepNode key={step[1]} step={step} />)}
                <li className={styles.branch}>
                  <div className={styles.validate}><Glyph name="check" />Validate against configured rules</div>
                  <span className={styles.down} aria-hidden="true">↓</span>
                  <div className={styles.diamond}>
                    <svg viewBox="0 0 240 94" aria-hidden="true"><path d="M120 1 239 47 120 93 1 47Z" fill="#210e10" stroke="currentColor" /></svg>
                    <strong>Data and documents<br />complete?</strong>
                  </div>
                  <span className={styles.returnConnector} aria-hidden="true" />
                  <div className={styles.loop}>
                    <b>No</b><span>Supplier corrects data</span><small>Back to system validation</small>
                  </div>
                  <div className={styles.yes}>Yes · Approve ↓</div>
                </li>
                {approved.map(step => <StepNode key={step[1]} step={step} />)}
              </ol>
            </div>
          </div>
          <ul className={styles.legend}><li>Manual bottleneck</li><li>Proposed improvement</li></ul>
        </section>

        <section className={layout.section}>
          <h3><span>04</span> A Connected ESG &amp; Traceability Ecosystem</h3>
          <ol className={styles.system} aria-label="Conceptual system data flow">
            <li className={styles.lane}>
              <h4>Supplier intake</h4>
              <ArchitectureNode icon="people" title="Suppliers" />
              <span className={styles.systemArrow} aria-hidden="true" />
              <ArchitectureNode icon="document" title="Supplier Portal"><small>Proposed</small><p>Batch data, GPS origin and certificates.</p></ArchitectureNode>
            </li>
            <li className={styles.lane} data-reverse>
              <h4>Enterprise processing</h4>
              <ArchitectureNode icon="check" title="Validation & Integration"><small>Proposed</small></ArchitectureNode>
              <span className={styles.systemArrow} aria-hidden="true" />
              <div className={styles.sapBoundary}>
                <ArchitectureNode icon="server" title="SAP S/4HANA"><small>Existing ERP</small><p>Procurement and materials.</p></ArchitectureNode>
                <div className={styles.extension}><strong>Proposed ESG extension</strong><p>Monitoring, compliance and reporting.</p></div>
              </div>
            </li>
            <li className={styles.lane}>
              <h4>Traceability access</h4>
              <ArchitectureNode icon="qr" title="Batch Digital Passport"><small>Proposed QR traceability</small><p>Origin and certificates for traceability and recall support.</p></ArchitectureNode>
              <span className={styles.systemArrow} aria-hidden="true" />
              <ArchitectureNode icon="people" title="Authorized Users" />
            </li>
          </ol>
        </section>

        <section className={layout.section}>
          <h3><span>05</span> Product Showcase</h3>
          <Screenshot file="supplier-portal.png" title="Supplier Portal" description="Three prototype states: supplier submission, validation error, and successful validation." frame={[88, 194, 1744, 694]} features={['Batch submission', 'Missing certificate flagged', 'Validated request']} />
          <Screenshot file="control-tower.png" title="Sustainability Control Tower & Batch Digital Passport" description="ESG monitoring dashboard beside a QR-based batch passport, both showing illustrative data." frame={[92, 180, 1704, 665]} features={['ESG monitoring', 'QR batch passport']} />
          <p className={styles.notice}>Prototype data is illustrative.</p>
        </section>

        <section className={layout.section}>
          <h3><span>06</span> Ownership &amp; Outcomes</h3>
          <dl className={styles.metrics}>{metrics.map(([number, label]) => <div key={label}><dt>{label === 'Project evaluation' ? 'Academic project evaluation' : label}</dt><dd>{number}</dd></div>)}</dl>
          <div className={styles.infoGrid}>
            <InfoBlock icon="flow" title="Business Process Analysis">AS-IS / TO-BE mapping and gap identification.</InfoBlock>
            <InfoBlock icon="document" title="Requirements Analysis">Translated business gaps into functional requirements.</InfoBlock>
            <InfoBlock icon="server" title="Solution &amp; Integration Design">Proposed SAP integration and helped build the MVP.</InfoBlock>
            <InfoBlock icon="people" title="Project Leadership">Coordinated the team and aligned project priorities.</InfoBlock>
          </div>
          <p className={styles.notice}><strong>Team outcome.</strong> {caseNotes.outcome}</p>
          <ul className={styles.tags} aria-label="Competencies">{tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
        </section>
      </div>
    </article>
  );
}
