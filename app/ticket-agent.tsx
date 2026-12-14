'use client';

import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import styles from './ticket-agent.module.css';
import visuals from './ticket-agent-visual.module.css';
import { metrics, stages } from '../data/ai-ticket-agent';

const imagePath = '/images/ai-ticket-agent/';

const screenshots = [
  { file: 'screenshot-1.png', width: 2048, height: 1048, title: 'Unified Support Workspace', caption: 'The incident queue, ticket details, and AI-assisted troubleshooting in one workspace.' },
  { file: 'screenshot-2.png', width: 900, height: 982, title: 'AI Investigation & Troubleshooting', caption: 'Evidence-led findings, recommended resolutions, and verification steps for consultant review.' },
  { file: 'screenshot-3.png', width: 936, height: 948, title: 'Customer Communication', caption: 'Customer context, suggested contact times across time zones, and editable AI email drafts.' },
];

const diagrams = [
  { file: 'diagram2.drawio.svg', width: 1292, height: 768, title: 'Business Process Flow', caption: 'Three phases trace incident selection and investigation through resolution, customer communication, and knowledge approval. Validation issues, duplicates, and failed saves have explicit paths.' },
  { file: 'diagram1.drawio.svg', width: 692, height: 737, title: 'System Architecture', caption: 'The React workspace connects over HTTP/JSON to Flask services for investigation, ticket management, and communication. The prototype uses local JSON, the OpenAI API (GPT Luna deployment), and a mock ServiceNow API.' },
];

const branches = [
  ['search', 'Incident Investigation', 'Time-consuming investigation', 'Manual ticket analysis and documentation search', 'No context-aware retrieval across sources', 'Streamline investigation and knowledge retrieval'],
  ['mail', 'Customer Communication', 'Repetitive customer communication', 'Manual message drafting and contact-time coordination', 'No context-aware communication assistance', 'Simplify communication and scheduling'],
  ['book', 'Knowledge Management', 'Limited knowledge capture and reuse', 'Manual documentation of verified resolutions', 'No structured resolution-to-knowledge workflow', 'Enable efficient knowledge creation and reuse'],
] as const;

const capabilities = [
  ['search', 'Incident Investigation', 'Retrieve evidence and suggest checks.'],
  ['mail', 'Customer Communication', 'Suggest contact times and draft editable emails.'],
  ['ticket', 'Ticket Management', 'Update status after consultant confirmation.'],
  ['book', 'Knowledge Management', 'Draft reusable guidance for review.'],
] as const;

const learnings = [
  ['spark', 'AI & Automation', 'Designed AI recommendations around human approval.'],
  ['flow', 'Business Analysis & Systems Thinking', 'Mapped business rules, exceptions, and system boundaries.'],
  ['tool', 'AI-assisted Product Development', 'Built and iterated a functional prototype using Codex and Antigravity.'],
] as const;

const tags = ['Business Analysis', 'Root Cause Analysis', 'Business Rules', 'Process Design', 'AI Agents', 'Human-in-the-loop', 'API Integration', 'System Architecture', 'Product Development'];

const icons = {
  search: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 6 6',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  book: 'M12 5v15M3 4h5a4 4 0 0 1 4 2 4 4 0 0 1 4-2h5v15h-5a4 4 0 0 0-4 2 4 4 0 0 0-4-2H3z',
  ticket: 'M4 3h16v18H4zM8 8h8m-8 4h8m-8 4h4',
  verify: 'M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5zM8 12l3 3 5-6',
  spark: 'M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8z',
  flow: 'M3 3h6v6H3zm12 12h6v6h-6zM6 9v9h9m0-12h6m-3-3v6',
  tool: 'M8 6l-6 6 6 6m8-12 6 6-6 6m-2-15-4 18',
} as const;

function Glyph({ name }: { name: keyof typeof icons }) {
  return <svg className={visuals.glyph} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]} /></svg>;
}

type Visual = (typeof screenshots)[number];

export function TicketAgent() {
  const [expanded, setExpanded] = useState<Visual | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  function openViewer(visual: Visual, button: HTMLButtonElement) {
    trigger.current = button;
    flushSync(() => setExpanded(visual));
    dialog.current?.showModal();
    closeButton.current?.focus();
  }

  function renderVisual(visual: Visual, showCaptionTitle = true, features?: string[]) {
    return (
      <figure className={`${styles.visual} ${visuals.asset}`} key={visual.file}>
        <button type="button" aria-label={'Enlarge ' + visual.title} onClick={event => openViewer(visual, event.currentTarget)}>
          <img src={imagePath + visual.file} width={visual.width} height={visual.height} alt={visual.title} loading="lazy" />
        </button>
        <figcaption>
          {showCaptionTitle && <strong>{visual.title}</strong>}
          <p>{visual.caption}</p>
          {!showCaptionTitle && (
            <button type="button" className={visuals.fullSize} aria-label={'View Full Size: ' + visual.title} onClick={event => openViewer(visual, event.currentTarget)}>
              View Full Size <span aria-hidden="true">↗</span>
            </button>
          )}
          {features && <ul className={visuals.tags}>{features.map(feature => <li key={feature}>{feature}</li>)}</ul>}
        </figcaption>
      </figure>
    );
  }

  return (
    <article id="ai-ticket-agent" aria-labelledby="ticket-agent-title" className={`${styles.caseStudy} ${visuals.caseStudy}`}>
      <div className={styles.content}>
        <header className={styles.projectInfo}>
          <p className={styles.kicker}>Graduation Project</p>
          <h2 id="ticket-agent-title" className={styles.title}>AI Ticket Agent</h2>
          <p className={styles.subtitle}>AI-powered L2 Incident Resolution &amp; Workflow Automation</p>
          <dl className={styles.metadata}>
            <div><dt>Role</dt><dd>Business Analysis &amp; Product Development</dd></div>
            <div><dt>Focus</dt><dd>AI Agents, Business Process Improvement, Systems Thinking</dd></div>
            <div><dt>Technologies</dt><dd>Python, Flask, React, OpenAI API</dd></div>
            <div><dt>Tools</dt><dd>Codex, Antigravity</dd></div>
          </dl>
          <a className={styles.link} href="https://github.com/mytamle2911-cloud/ai-ticket-agent">View GitHub repository ↗</a>
        </header>

        <dl className={`${styles.metrics} ${visuals.metrics}`}>
          {metrics.map(([number, label]) => <div key={label}><dt>{label}</dt><dd>{number}</dd></div>)}
        </dl>
        <p className={visuals.note}>Academic evaluation and prototype scope.</p>
        {renderVisual(screenshots[0])}

        <section className={styles.section}>
          <h3><span>01</span> Overview</h3>
          <p>Fragmented records and manual follow-up slow L2 support. This graduation prototype brings evidence retrieval, resolution suggestions, communication drafts, and knowledge reuse into one workspace. Consultants verify findings and approve changes.</p>
        </section>

        <section className={styles.section}>
          <h3><span>02</span> Problem &amp; Objectives</h3>
          <div className={visuals.branches}>
            {branches.map(([icon, title, ...nodes]) => (
              <div key={title}>
                <Glyph name={icon} />
                <h4>{title}</h4>
                <ol>
                  {nodes.map((node, index) => <li key={node}><strong>{['Pain point', 'Underlying cause', 'Root cause', 'Product objective'][index]}</strong>{node}</li>)}
                </ol>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h3><span>03</span> Solution</h3>
          <ol className={visuals.journey}>
            {stages.map((stage, index) => <li key={stage} className={index === 2 ? visuals.review : undefined}><Glyph name={(['ticket','search','verify','mail','book'] as const)[index]} />{stage}</li>)}
          </ol>
          <p className={visuals.principle}>AI recommends. Humans verify and approve.</p>
          <div className={visuals.blocks}>
            {capabilities.map(([icon, title, description]) => <div key={title}><Glyph name={icon} /><h4>{title}</h4><p>{description}</p></div>)}
          </div>
        </section>

        {diagrams.map((diagram, index) => (
          <section className={`${styles.section} ${visuals.originalDiagram}`} key={diagram.file}>
            <p className={styles.kicker}>System Design</p>
            <h3><span>{index === 0 ? '04A' : '04B'}</span> {diagram.title}</h3>
            {renderVisual(diagram, false)}
          </section>
        ))}

        <section className={styles.section}>
          <h3><span>05</span> Product Showcase</h3>
          <p className={visuals.note}>The workspace uses synthetic demo tickets and customer records.</p>
          <div className={visuals.showcase}>
            {renderVisual(screenshots[1], true, ['Context-aware investigation', 'Root cause identification', 'Recommended resolution', 'Resolution verification'])}
            {renderVisual(screenshots[2], true, ['Customer context retrieval', 'Suggested contact times', 'Time zone coordination', 'Editable AI email drafts'])}
          </div>
        </section>

        <section className={styles.section}>
          <h3><span>06</span> Key Learnings</h3>
          <div className={`${visuals.blocks} ${visuals.learnings}`}>
            {learnings.map(([icon, title, description]) => <div key={title}><Glyph name={icon} /><h4>{title}</h4><p>{description}</p></div>)}
          </div>
          <ul className={visuals.tags} aria-label="Competencies">{tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
        </section>
      </div>

      <dialog className={styles.dialog} ref={dialog} aria-labelledby="ticket-visual-title" onClose={() => trigger.current?.focus()}>
        {expanded && <>
          <div className={styles.dialogHeader}>
            <h3 id="ticket-visual-title">{expanded.title}</h3>
            <a href={imagePath + expanded.file} target="_blank" rel="noreferrer">Open full size ↗</a>
            <button ref={closeButton} type="button" onClick={() => dialog.current?.close()}>Close</button>
          </div>
          <div className={`${styles.dialogImage} ${diagrams.some(({ file }) => file === expanded.file) ? visuals.originalDiagram : ''}`}>
            <img src={imagePath + expanded.file} alt={expanded.title} width={expanded.width} height={expanded.height} />
          </div>
        </>}
      </dialog>
    </article>
  );
}
