import layout from './ticket-agent.module.css';
import styles from './digi.module.css';

const assets = '/images/digi/';

const participants = { students: 52, parents: 15 };
const totalParticipants = participants.students + participants.parents;
const achievements = [
  ['Top 4', 'UII Sandbox 2025'],
  [5, 'Project team members'],
  [totalParticipants, 'Validation participants'],
];

const iconPaths = {
  access: 'M3 19h18M6 19V9h12v10M4 9l8-6 8 6M10 19v-5h4v5',
  play: 'M6 4l14 8-14 8z',
  skill: 'M4 5h16v11H4zm4 15h8m-4-4v4m-3-9 2 2 4-4',
  people: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0zm4-4a4 4 0 0 1 0 8',
  book: 'M12 6v14M3 4h5c2 0 4 2 4 3 0-1 2-3 4-3h5v14h-5c-2 0-4 1-4 2-1-1-2-2-4-2H3z',
  chart: 'M3 3v18h18M7 16l4-5 4 2 5-7',
  route: 'M4 6h11a4 4 0 0 1 0 8H9a2 2 0 0 0 0 4h11m-3-3 3 3-3 3',
};

type IconName = keyof typeof iconPaths;

function Icon({ name }: { name: IconName }) {
  return <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={iconPaths[name]} /></svg>;
}

const alternatives = [
  ['Online learning', 'Coursera, Udemy, edX, Khan Academy'],
  ['Technology education', 'MindX, FUNiX'],
  ['Gamified learning', 'Duolingo, ELSA, Vuihoc, Monkey Junior'],
];

const requirements = [
  ['access', 'Unequal access', 'Uneven access across schools and costly extras.', 'Accessible learning', 'Mobile-first lessons', 'MVP foundation'],
  ['play', 'Low engagement', 'Long, theory-heavy or fragmented resources.', 'Short, engaging activities', 'Bite-sized lessons and gamified quizzes', 'MVP focus'],
  ['skill', 'Limited practical skills', 'Few chances to apply digital concepts.', 'Practice in context', 'Interactive activities and everyday scenarios', 'Product concept'],
  ['chart', 'Limited progress visibility', 'Lesson counts obscure what learners can do.', 'Meaningful progress information', 'Skill tracking and parent summaries', 'Proposed iteration'],
] as const;

const validation = [
  ['Considered the content suitable', 85.7, '12/14'],
  ['Recognized their child’s digital-skills gap', 71.4, '10/14'],
  ['Agreed DIGI offered an engaging approach', 78.6, '11/14'],
  ['Would let their child continue after completion', 64.3, '9/14'],
] as const;

const betaDecisions = [
  ['Unclear starting point', 'Guided onboarding'],
  ['Repeat engagement', 'Daily challenges'],
  ['Limited progress visibility', 'Skill-based tracking'],
  ['Parent confidence', 'Learning summaries'],
] as const;

const roadmap = [
  { title: 'MVP', completed: true, detail: 'Tested short lessons and quizzes with students and parents.' },
  { title: 'Beta', completed: false, detail: 'Use MVP feedback to prioritize the next release.', decisions: betaDecisions },
  { title: 'Launch', completed: false, detail: 'Assess readiness, acquisition channels, and subscription interest.' },
  { title: 'Expansion', completed: false, detail: 'Extend learning paths and explore school partnerships.' },
];

const contributions = [
  ['book', 'Product Discovery', 'Researched learning alternatives and separated student needs from parent buying criteria.'],
  ['route', 'Product Strategy', 'Defined positioning, prioritized the MVP, and explored subscription and distribution options.'],
  ['chart', 'Product Validation', 'Tested the MVP and translated early feedback into proposed roadmap priorities.'],
  ['people', 'Product Leadership', 'Led the five-member team across research, delivery, testing, and the Sandbox presentation.'],
] as const;

const skills = [
  'Product Discovery', 'Product Strategy', 'Customer Segmentation', 'Business Model', 'MVP Prioritization',
  'User Testing', 'Product Roadmapping', 'Go-to-Market Strategy', 'Team Leadership',
];

function Flow({ steps, label }: { steps: ReadonlyArray<readonly [IconName, string]>; label: string }) {
  return <ol className={styles.flow} aria-label={label}>{steps.map(([icon, step]) => (
    <li key={step}><Icon name={icon} /><span>{step}</span></li>
  ))}</ol>;
}

export function Digi() {
  return (
    <article id="digi" className={styles.project} aria-labelledby="digi-title">
      <figure className="slide">
        <img className="slide-image" src={assets + 'hero.png?v=2'} width="1920" height="1080"
          alt="DIGI logo and mascots on a red sofa with the Vietnamese tagline Học kỹ năng số hả? Dễ lắm!" loading="lazy" />
      </figure>
      <div className={layout.content}>
        <header className={styles.header}>
          <p className={styles.label}>06 / Startup &amp; Product Innovation</p>
          <h2 id="digi-title">DIGI</h2>
          <p className={styles.subtitle}>Digital &amp; AI Literacy EdTech Startup</p>
          <p>From identifying Vietnam’s digital literacy gap to building and validating a playful learning experience for students.</p>
          <dl className={styles.metadata}>
            <div><dt>Role</dt><dd>Co-founder &amp; Project Lead</dd></div>
            <div><dt>Project type</dt><dd>EdTech Startup</dd></div>
            <div><dt>Product stage</dt><dd>MVP &amp; Early Market Validation</dd></div>
          </dl>
        </header>

        <dl className={styles.metrics}>
          {achievements.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>

        <section className={layout.section}>
          <h3><span>01</span> Discovering the Opportunity</h3>
          <p>DIGI explored practical, age-appropriate digital and AI literacy for Vietnamese students who were already encountering these tools.</p>
          <div className={styles.profiles}>
            <div><Icon name="book" /><h4>Students · Ages 11–18</h4><p>End users who need approachable, hands-on learning.</p></div>
            <div><Icon name="people" /><h4>Parents</h4><p>Potential buyers who value age-appropriate content and clear outcomes.</p></div>
          </div>
          <h4 className={styles.subheading}>Competitive Positioning</h4>
          <dl className={styles.alternatives}>
            {alternatives.map(([title, examples]) => <div key={title}><dt>{title}</dt><dd>{examples}</dd></div>)}
          </dl>
          <p className={styles.note}>The team saw room for Vietnamese-localized, mobile-first lessons built around play and practical skills.</p>
        </section>

        <section className={layout.section}>
          <h3><span>02</span> From Problems to Product</h3>
          <ul className={styles.requirements} aria-label="Problems, root causes, requirements and solutions">
            {requirements.map(([icon, problem, cause, requirement, solution, status]) => (
              <li className={styles.mapping} key={problem}>
                <div className={styles.problem}><Icon name={icon} /><div><h4>{problem}</h4><p>{cause}</p></div></div>
                <div><p className={styles.label}>Requirement</p><p>{requirement}</p></div>
                <div className={styles.decision}><p className={styles.label}>{status}</p><p>{solution}</p></div>
              </li>
            ))}
          </ul>
          <p className={styles.takeaway}><strong>MVP priority</strong> · Test a repeatable learning loop with short lessons and quizzes before expanding practice and progress features.</p>
          <div className={styles.learningShowcase}>
            <figure className={styles.showcase}>
              <a href={assets + 'mockups.png?v=2'} target="_blank" rel="noreferrer" aria-label="Open full-size DIGI product mockups">
                <img src={assets + 'mockups.png?v=2'} width="1920" height="1080" alt="Original DIGI smartphone mockups showing learning activities, quizzes, and progress screens" loading="lazy" />
              </a>
              <figcaption>Original product mockups · Concept features include structured paths, gamification, scenario practice, feedback, and progress. <a className={layout.link} href={assets + 'mockups.png?v=2'} target="_blank" rel="noreferrer">View full size ↗</a></figcaption>
            </figure>
            <div className={styles.learningPath}>
              <h4 className={styles.subheading}>Conceptual Learning Journey</h4>
              <Flow label="Conceptual learning journey" steps={[['book', 'Choose a topic'], ['play', 'Explore a short lesson'], ['skill', 'Complete an activity'], ['chart', 'Try a quiz or scenario'], ['people', 'Receive feedback'], ['route', 'Continue learning']]} />
              <p className={styles.loop}>↶ Return to topic selection</p>
            </div>
          </div>
        </section>

        <section className={layout.section}>
          <h3><span>03</span> Validating the Product</h3>
          <figure className={styles.participants}>
            <figcaption>Validation Participant Breakdown</figcaption>
            <div className={styles.split} aria-hidden="true"><span style={{ flex: participants.students }} /><span style={{ flex: participants.parents }} /></div>
            <div className={styles.splitLabels}><span>{participants.students} students</span><span>{participants.parents} parents</span></div>
          </figure>
          <figure className={styles.chart}>
            <figcaption>What We Learned from Parents</figcaption>
            <ul>
              {validation.map(([label, value, count], index) => (
                <li key={label} className={index === 0 || index === 3 ? styles.highlight : undefined}>
                  <div className={styles.result}><strong>{label}</strong><span>{value}% · {count}</span></div>
                  <div className={styles.track} aria-hidden="true"><div style={{ width: value + '%' }} /></div>
                </li>
              ))}
            </ul>
          </figure>
          <ul className={styles.insights}>
            <li>Initial survey: 14 parent responses. Total parent participation later reached 15.</li>
            <li>Content suitability and an engaging approach drew positive early feedback.</li>
            <li>The 64.3% continuation result records stated intention.</li>
          </ul>
        </section>

        <section className={layout.section}>
          <h3><span>04</span> From MVP to Business Strategy</h3>
          <Flow label="Proposed business model" steps={[['people', 'Parents · Potential subscribers'], ['book', 'DIGI · Localized learning platform'], ['skill', 'Students · Practice digital skills']]} />
          <p className={styles.note}><strong>Subscription hypothesis</strong> · Monthly or annual access, with premium learning features.</p>
          <p className={styles.note}><strong>Proposed go-to-market</strong> · Start with students and parents, validate subscription demand, then explore school licensing and B2B or B2B2C distribution.</p>
          <h4 className={styles.subheading}>Feedback-driven Product Roadmap</h4>
          <ol className={styles.roadmap}>
            {roadmap.map(({ title, completed, detail, decisions }) => (
              <li key={title} data-completed={completed || undefined} data-beta={decisions ? true : undefined}>
                <p className={styles.label}>{completed ? 'Completed' : 'Proposed'}</p>
                <h4>{title}</h4>
                <p>{detail}</p>
                {decisions && <ul className={styles.betaDecisions} aria-label="Proposed Beta improvements from testing">
                  {decisions.map(([observation, improvement]) => <li key={observation}>{observation} <span aria-hidden="true">→</span> <strong>{improvement}</strong></li>)}
                </ul>}
              </li>
            ))}
          </ol>
        </section>

        <section className={layout.section}>
          <h3><span>05</span> Product Ownership &amp; Outcomes</h3>
          <div className={styles.contributions}>
            {contributions.map(([icon, title, detail]) => (
              <div key={title}><Icon name={icon} /><h4>{title}</h4><p>{detail}</p></div>
            ))}
          </div>
          <p className={styles.note}><strong>Team outcome</strong> · Delivered and tested a mobile-first MVP and earned Top 4 recognition at UII Sandbox 2025.</p>
          <ul className={styles.skills} aria-label="Competencies">{skills.map(skill => <li key={skill}>{skill}</li>)}</ul>
        </section>
      </div>
    </article>
  );
}
