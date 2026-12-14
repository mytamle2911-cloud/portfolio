import type { ReactNode } from 'react';
import { causes, learnings, reservationRule, sqlUses } from '../data/ca-phue';
import layout from './ticket-agent.module.css';
import styles from './ca-phue.module.css';

const liveProduct = 'https://cafe-one-gules.vercel.app/';
const repository = 'https://github.com/mytamle2911-cloud/ai-cafe-finder';
const images = '/images/ca-phue/';

const paths = {
  search: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM15 15l6 6',
  seat: 'M5 12V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7M3 12h18v5H3zM5 17v4m14-4v4',
  message: 'M3 4h18v13H8l-5 4zM7 9h10m-10 4h6',
  person: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2',
  layers: 'm12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5',
  shop: 'M3 9l2-5h14l2 5v3H3zM5 12v8h14v-8m-9 8v-5h4v5',
  data: 'M4 6a8 3 0 1 0 16 0A8 3 0 1 0 4 6zM4 6v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
  spark: 'M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8z',
} as const;

type Icon = keyof typeof paths;

function Glyph({ name }: { name: Icon }) {
  return <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}

function IconBlock({ icon, title, children }: { icon: Icon; title: string; children: ReactNode }) {
  return <div className={styles.block}><Glyph name={icon} /><h4>{title}</h4>{children}</div>;
}

function Visual({ file, title, caption, width, height, tags }: {
  file: string;
  title: string;
  caption?: string;
  width: number;
  height: number;
  tags?: string[];
}) {
  const url = images + file;
  return <figure className={styles.visual}>
    <a href={url} target="_blank" rel="noreferrer" aria-label={'Open full-size ' + title}>
      <img src={url} alt={title} width={width} height={height} loading="lazy" />
    </a>
    <figcaption><strong>{title}</strong><a className={layout.link} href={url} target="_blank" rel="noreferrer">View full size ↗</a></figcaption>
    {caption && <p className={styles.note}>{caption}</p>}
    {tags && <ul className={styles.tags}>{tags.map(tag => <li key={tag}>{tag}</li>)}</ul>}
  </figure>;
}

const current = ['Need a suitable café', 'Search maps or social media', 'Select a café', 'Call or message about seating', 'Seating unsuitable or unavailable', 'Restart the search'];
const proposed = ['Need a suitable café', 'Search by purpose, area and preferences', 'Check seating and amenities', 'Select a table option', 'Submit a reservation request', 'Partner reviews the request', 'Receive confirmation or an update'];

const journey = [
  { title: 'Discover need', icon: 'person', action: 'Plan a visit', pain: 'Generic listings', opportunity: 'Search by purpose' },
  { title: 'Search cafés', icon: 'search', action: 'Browse cafés', pain: 'Scattered information', opportunity: 'Filters and natural-language search' },
  { title: 'Compare options', icon: 'layers', action: 'Shortlist branches', pain: 'Inconsistent amenity details', opportunity: 'Structured branch details' },
  { title: 'Check suitable seating', icon: 'seat', action: 'Check tables and amenities', pain: 'Call to check seating', opportunity: 'Table-level demo availability' },
  { title: 'Submit request', icon: 'message', action: 'Request a table', pain: 'Contact each café manually', opportunity: 'Eligibility check and pending request' },
  { title: 'Wait for confirmation', icon: 'shop', action: 'Wait for a reply', pain: 'Uncertain reply timing', opportunity: 'Track status while partner reviews' },
] satisfies { title: string; icon: Icon; action: string; pain: string; opportunity: string }[];

const curves = [
  { id: 'current', label: 'Current experience', positions: [94, 104, 122, 151, 164, 176] },
  { id: 'proposed', label: 'Proposed experience', positions: [94, 71, 56, 41, 54, 82] },
] as const;
const stageX = (index: number) => index * 150 + 75;

function EmotionFace({ x, y, mood }: { x: number; y: number; mood: 'smile' | 'neutral' | 'frown' }) {
  return <g transform={`translate(${x} ${y})`} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
    <circle r="10" fill="#0d1213" />
    <path d="M-3 -2h.1m5.8 0h.1" strokeWidth="2.3" />
    <path d={mood === 'smile' ? 'M-4 2q4 6 8 0' : mood === 'frown' ? 'M-4 5q4-6 8 0' : 'M-3 4h6'} />
  </g>;
}

function JourneyMap() {
  return (
    <figure className={styles.journeyMap} aria-labelledby="cafe-journey-title">
      <figcaption>
        <h4 id="cafe-journey-title" className={styles.subheading}>Customer Journey Map</h4>
        <p className={styles.note}>Illustrative experience hypotheses. The curves do not represent measured customer satisfaction.</p>
      </figcaption>
      <ul className={styles.journeyLegend} aria-label="Emotion curve legend">
        {curves.map(curve => <li key={curve.id} className={styles[curve.id]}><span aria-hidden="true" />{curve.label}</li>)}
      </ul>
      <p id="cafe-journey-scroll" className={styles.journeyHint}>Scroll sideways to explore all six stages.</p>
      <div className={styles.journeyScroll} tabIndex={0} role="region" aria-label="Scrollable customer journey map" aria-describedby="cafe-journey-scroll">
        <table className={styles.journeyTable} aria-label="Journey stages and experience layers">
          <colgroup><col className={styles.rowLabels} /><col span={6} /></colgroup>
          <thead><tr><th scope="col">Journey stage</th>
            {journey.map(stage => <th key={stage.title} scope="col" className={styles.stage}>
              <span className={styles.stageIcon}><Glyph name={stage.icon} /></span>
              <span>{stage.title}</span>
            </th>)}
          </tr></thead>
          <tbody>
            <tr><th scope="row">User action</th>{journey.map(stage => <td key={stage.title}>{stage.action}</td>)}</tr>
            <tr className={styles.emotionRow}>
              <th scope="row"><div className={styles.emotionAxis}><span>At ease</span><strong>Emotion</strong><span>More friction</span></div></th>
              <td colSpan={6}>
                <svg className={styles.curveChart} viewBox="0 0 900 208" role="img" aria-labelledby="cafe-curve-title cafe-curve-desc">
                  <title id="cafe-curve-title">Illustrative emotional journey curves</title>
                  <desc id="cafe-curve-desc">Current experience grows more frustrating when customers check seating, contact cafés and wait for a reply. The proposed experience eases discovery and seating checks, then dips as customers wait for partner confirmation.</desc>
                  {journey.map((stage, index) => <line className={styles.guide} key={stage.title} x1={stageX(index)} x2={stageX(index)} y1="9" y2="199" />)}
                  {curves.map(curve => {
                    const line = curve.positions.slice(1).reduce((path, y, i) => {
                      const midpoint = (stageX(i) + stageX(i + 1)) / 2;
                      return `${path} C${midpoint},${curve.positions[i]} ${midpoint},${y} ${stageX(i + 1)},${y}`;
                    }, `M${stageX(0)},${curve.positions[0]}`);
                    return <g key={curve.id} className={styles[curve.id]}>
                      <path className={styles.curve} d={line} />
                      {curve.positions.map((y, index) => <circle key={index} className={styles.marker} cx={stageX(index)} cy={y} r="5" />)}
                    </g>;
                  })}
                  <g className={styles.proposed}><EmotionFace x={525} y={19} mood="smile" /><EmotionFace x={825} y={58} mood="neutral" /></g>
                  <g className={styles.current}><EmotionFace x={825} y={198} mood="frown" /></g>
                </svg>
              </td>
            </tr>
            <tr className={styles.painRow}><th scope="row">Current pain point</th>{journey.map(stage => <td key={stage.title}>{stage.pain}</td>)}</tr>
            <tr className={styles.opportunityRow}><th scope="row">Product opportunity</th>{journey.map(stage => <td key={stage.title}>{stage.opportunity}</td>)}</tr>
          </tbody>
        </table>
      </div>
    </figure>
  );
}

const opportunities = [
  'Show table-level status before contact.',
  'Filter seating by the needs of the visit.',
  'Connect discovery, selection, and requests.',
];

const tags = ['Product Discovery', 'User Journey', 'Requirements Analysis', 'SQL', 'PostgreSQL', 'Supabase', 'Data Modeling', 'Reservation Logic', 'Product Ownership', 'Self-learning', 'AI-assisted Development'];

export function CaPhue() {
  return <article id="ca-phue" aria-labelledby="ca-phue-title" className={styles.caseStudy}>
    <div className={layout.content}>
      <header className={`${layout.projectInfo} ${styles.header}`}>
        <p className={layout.kicker}>Personal Project</p>
        <h2 id="ca-phue-title" className={layout.title}>cà phuê</h2>
        <p className={layout.subtitle}>Café Discovery &amp; Reservation Platform</p>
        <dl className={layout.metadata}>
          <div><dt>Role</dt><dd>Product Owner &amp; Product Developer</dd></div>
          <div><dt>Methodology</dt><dd>Design Thinking</dd></div>
          <div><dt>Focus</dt><dd>Product Discovery, Solution Design, SQL &amp; Data Modeling</dd></div>
          <div><dt>Tools &amp; Technologies</dt><dd>Next.js, PostgreSQL, Supabase, OpenAI API, Codex</dd></div>
        </dl>
        <div className={styles.links}><a className={styles.live} href={liveProduct}>View Live Product ↗</a><a className={layout.link} href={repository}>View GitHub repository ↗</a></div>
      </header>

      <dl className={styles.metrics}>
        {[['25','Café branches'],['13','Café brands'],['198','Simulated tables'],['2','User sides']].map(([number,label]) => <div key={label}><dt>{label}</dt><dd>{number}</dd></div>)}
      </dl>
      <p className={styles.note}>The demo uses real café information with simulated seating, partner accounts, and reservation workflows.</p>

      <section className={layout.section}>
        <h3><span>01</span> Overview</h3>
        <p>Finding a café that fits a visit often takes searches across several channels and a separate seating check. cà phuê brings discovery, table preferences, and reservation requests into one two-sided demo. I used Design Thinking, SQL and relational data modeling, and AI-assisted development to build it.</p>
      </section>

      <section className={layout.section}>
        <h3><span>02</span> Problem Discovery &amp; User Journey</h3>
        <div className={styles.comparison}>
          {([['Current experience', current], ['Proposed experience', proposed]] as const).map(([title, steps]) => <div key={title}>
            <h4>{title}</h4>
            <ol>{steps.map(step => <li key={step}>{step}</li>)}</ol>
          </div>)}
        </div>
        <JourneyMap />
      </section>

      <section className={layout.section}>
        <h3><span>03</span> Problem Definition</h3>
        <div className={styles.blocks}>
          {causes.map(([title, pain, cause], index) => <IconBlock key={title} icon={(['search','seat','message'] as const)[index]} title={title}>
            <p>{pain}</p><p>{cause}</p><strong>{opportunities[index]}</strong>
          </IconBlock>)}
        </div>
        <blockquote className={styles.callout}>How might we help customers discover and request suitable café seating without repeatedly contacting individual cafés?</blockquote>
      </section>

      <section className={layout.section}>
        <h3><span>04</span> Solution</h3>
        <div className={styles.blocks}>
          <IconBlock icon="person" title="Customer"><p>Search by location and purpose, select suitable seating, and track requests.</p></IconBlock>
          <IconBlock icon="layers" title="Shared platform logic"><p>Interpret preferences, match demo inventory, check eligibility, and record and update requests.</p></IconBlock>
          <IconBlock icon="shop" title="Café partner"><p>Manage branch profiles and inventory. Review, accept or reject requests and update demo availability.</p></IconBlock>
        </div>
        <h4 className={styles.subheading}>Proposed Reservation Flow</h4>
        <ol className={styles.flow}>
          {['Discover a branch', 'Choose eligible seating', 'Submit a pending request', 'Partner confirms or declines'].map(step => <li key={step}>{step}</li>)}
        </ol>
        <p className={styles.callout}>{reservationRule}</p>
      </section>

      <section className={layout.section}>
        <h3><span>05</span> From Business Requirements to Data Design</h3>
        <Visual file="erd.svg" title="cà phuê entity relationship diagram" width={666} height={754} caption="Five application tables link café branches, seating, reservations, and account access through Supabase Auth." />
        <div className={`${styles.blocks} ${styles.four}`}>
          {sqlUses.map(([title, description], index) => <IconBlock key={title} icon={(['shop','search','seat','layers'] as const)[index]} title={title}><p>{description}</p></IconBlock>)}
        </div>
        <p className={styles.note}><a className={layout.link} href={repository + '/tree/HEAD/database/migrations'}>Database migration files ↗</a></p>
      </section>

      <section className={layout.section}>
        <h3><span>06</span> Product Showcase</h3>
        <div id="ca-phue-discovery">
          <h4 className={styles.subheading}>Discover Cafés</h4>
          <Visual file="screenshot1.png" title="Café Discovery" width={2048} height={1153} />
          <Visual file="screenshot2.png" title="Preference-Based & AI-Assisted Search" width={1814} height={804} tags={['Location and purpose','Filters','Natural-language search']} />
        </div>
        <h4 className={styles.subheading}>Select Suitable Seating</h4>
        <Visual file="screenshot3.png" title="Suitable Seating & Reservation" width={2048} height={1320} tags={['Branch details','Table preferences','Reservation request']} />
        <h4 className={styles.subheading}>Manage Availability as a Partner</h4>
        <Visual file="screenshot4.png" title="Partner Dashboard" width={2048} height={1158} tags={['Demo inventory','Table status','Pending requests']} />
      </section>

      <section className={layout.section}>
        <h3><span>07</span> Achievement &amp; Key Learnings</h3>
        <p>I built a working two-sided demo linking café discovery, seating data, and reservation requests.</p>
        <div className={styles.blocks}>
          {learnings.map(([title, description], index) => <IconBlock key={title} icon={(['data','person','spark'] as const)[index]} title={title}><p>{description}</p></IconBlock>)}
        </div>
        <ul className={styles.tags} aria-label="Competencies">{tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
        <a className={styles.live} href={liveProduct}>View Live Product ↗</a>
      </section>
    </div>
  </article>;
}
