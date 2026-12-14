import { projectIndex } from '../data/project-index';
import styles from './project-summary.module.css';

const details: Record<string, { summary: string; image?: string }> = {
  'ai-ticket-agent': {
    summary: 'AI-assisted investigation for L2 support teams.',
    image: '/images/ai-ticket-agent/screenshot-1.png',
  },
  'ca-phue': {
    summary: 'Find cafés by seating preference and request a reservation.',
    image: '/images/ca-phue/screenshot1.png',
  },
  'lc-foods': {
    summary: 'Supply chain traceability and ESG reporting for food exports.',
    image: '/images/lc-foods/facility.webp',
  },
  schaeffler: {
    summary: 'An innovation strategy for the EV aftermarket.',
    image: '/images/schaeffler/e-guard.png',
  },
  grabmate: {
    summary: 'Compare multimodal routes by travel time and cost.',
  },
  digi: {
    summary: 'Gamified digital and AI literacy for students aged 11–18.',
    image: '/images/digi/mockups.png',
  },
};

export function ProjectSummary() {
  return (
    <section id="project-summary" className={styles.section} aria-labelledby="project-summary-title">
      <h2 id="project-summary-title">Projects at a glance</h2>
      <ul className={styles.cards}>
        {projectIndex.map(({ id, title }) => {
          const { summary, image } = details[id];
          return (
            <li key={id} className={styles.card} data-project={id}>
              <a href={'#' + id}>
                {image ? <img src={image} alt="" loading="lazy" decoding="async" /> : (
                  <span className={styles.route} aria-hidden="true"><i /><i /><i /></span>
                )}
                <h3>{title}</h3>
                <p>{summary}</p>
                <span className={styles.arrow} aria-hidden="true">↗</span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
