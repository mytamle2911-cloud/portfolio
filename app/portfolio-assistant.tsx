'use client';

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import type { Answer } from '../data/assistant-links';
import { projectIndex } from '../data/project-index';
import { contextualQuestions } from '../data/assistant-questions';
import { isJDAssessmentView } from './assistant-response';
import { renderAssistantMarkdown } from './assistant-markdown';
import styles from './portfolio-assistant.module.css';

type Message = { question: string; mode: 'question' | 'jd'; answer?: Answer; error?: string };

const welcomePrompts = [
  { label: 'Who is My Tam?', question: 'Who is My Tam?' },
  { label: 'What roles is My Tam targeting?', question: 'What roles is My Tam looking for?' },
  { label: "What are My Tam's key strengths?", question: "What are My Tam's strengths?" },
  { label: 'Which projects best show her BA skills?', question: 'Which projects best demonstrate My Tam’s Business Analyst skills, and what evidence supports them?' },
  { label: 'Which projects best show her PO capabilities?', question: 'Which projects best demonstrate My Tam’s Product Owner capabilities, and what evidence supports them?' },
  { label: 'How did My Tam improve the Bosch AI chatbot?', question: 'How did My Tam improve the Bosch AI chatbot?' },
];

function ChatIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6.5A7.5 7.5 0 1 1 20 11.5Z" /><path d="M8 11h8M8 14h5" /></svg>;
}

function SendIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m21 3-7.2 18-3.3-7.5L3 10.2 21 3Z" /><path d="m10.5 13.5 4-4" /></svg>;
}

function CopyIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></svg>;
}

function ResetIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7v5h-5" /><path d="M19 12a7 7 0 1 1-2-5l3 5" /></svg>;
}

function MinimizeIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg>;
}

function CloseIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>;
}

const statusLabel: Record<string, string> = {
  demonstrated: 'Demonstrated',
  'partially demonstrated': 'Partially demonstrated',
  foundational: 'Foundational',
  'not documented': 'Not documented',
  'not met': 'Not met',
};

const statusIcon: Record<string, string> = {
  demonstrated: '✓',
  'partially demonstrated': '◷',
  foundational: '◦',
  'not documented': '—',
  'not met': '×',
};

function JDAssessmentCard({ result, sources }: { result: NonNullable<Answer['jdAssessment']>; sources: Answer['sources'] }) {
  const mandatory = result.requirements.filter(item => item.importance === 'mandatory');
  const mandatoryGaps = mandatory.filter(item => item.assessment !== 'demonstrated');
  const sourceFor = (id: string) => sources.find(source => source.href.replace(/^#/, '') === id);
  const recommendedProjects = result.relevantProjects
    .map(id => projectIndex.find(project => project.id === id))
    .filter((project): project is typeof projectIndex[number] => !!project)
    .slice(0, 3);

  return <section className={styles.jdResult} aria-label="Job description match result">
    <p className={styles.jdEyebrow}>JD MATCHING</p>
    <div className={styles.jdOverview}>
      <div className={styles.scoreRing} style={result.score === null ? undefined : { background: `conic-gradient(#111 ${result.score}%, #e5e5e5 ${result.score}%)` }} role="img" aria-label={result.score === null ? 'No match score calculated' : `${result.score}% portfolio evidence-based match`}>
        <span>{result.score === null ? '—' : `${Number.isInteger(result.score) ? result.score.toFixed(0) : result.score.toFixed(1)}%`}</span>
      </div>
      <div className={styles.jdSummary}>
        <h3>{result.label}</h3>
        <p>{result.demonstratedCount} of {result.totalRequirements} requirements demonstrated</p>
      </div>
    </div>

    {mandatoryGaps.length > 0 ? <aside className={styles.mandatoryNotice} aria-label="Mandatory requirement gaps">
      <strong>Mandatory requirements need attention</strong>
      <ul>
        {mandatoryGaps.map(item => <li key={item.requirement}>
          <b>{item.requirement}</b> — {item.assessment === 'not met' ? 'Not met' : item.assessment === 'not documented' ? 'Not verified' : statusLabel[item.assessment]}.
        </li>)}
      </ul>
    </aside> : mandatory.length > 0 ? <p className={styles.mandatoryOkay}>All mandatory requirements are demonstrated.</p> : null}

    <section className={styles.requirementSection} aria-labelledby="jd-requirements-heading">
      <h4 id="jd-requirements-heading">Requirement breakdown</h4>
      <div className={styles.requirementList}>
        {result.requirements.map((item, index) => <details className={styles.requirementRow} key={`${index}-${item.requirement}`}>
          <summary>
            <span className={styles.statusIcon} aria-hidden="true">{statusIcon[item.assessment]}</span>
            <span className={styles.requirementCopy}>
              <span className={styles.requirementName}>{item.requirement}</span>
              <span className={styles.assessmentStatus}>{statusLabel[item.assessment]}</span>
            </span>
            <span className={styles.requirementChevron} aria-hidden="true" />
          </summary>
          <div className={styles.requirementEvidence}>
            {item.evidence.length ? <ul>
              {item.evidence.map((quote, quoteIndex) => <li key={`${quoteIndex}-${quote}`}>{quote}</li>)}
            </ul> : <p>No supporting evidence was cited for this requirement.</p>}
            {item.sourceIds.map(id => sourceFor(id)).filter((source): source is Answer['sources'][number] => !!source)
              .filter((source, sourceIndex, all) => all.findIndex(itemSource => itemSource.href === source.href) === sourceIndex)
              .map(source => <a key={source.href} href={source.href} className={styles.evidenceSource}>{source.title} ↗</a>)}
          </div>
        </details>)}
      </div>
    </section>

    {recommendedProjects.length > 0 && <section className={styles.relevantProjects} aria-labelledby="jd-projects-heading">
      <h4 id="jd-projects-heading">Relevant projects</h4>
      <ul>{recommendedProjects.map(project => <li key={project.id}><a href={`#${project.id}`}>{project.title}<span aria-hidden="true"> ↗</span></a></li>)}</ul>
    </section>}

    <details className={styles.scoringDetails}>
      <summary>View scoring methodology</summary>
      <div>
        <p><strong>Calculation:</strong> {result.scoring.calculation}</p>
        <p><strong>Requirement weights:</strong> {Object.entries(result.scoring.requirementWeights).map(([key, value]) => `${key} ${value}`).join(' · ')}.</p>
        <p><strong>Assessment values:</strong> {Object.entries(result.scoring.assessmentValues).map(([key, value]) => `${statusLabel[key]} ${value.toFixed(2)}`).join(' · ')}.</p>
        <p><strong>Mandatory requirements:</strong> {result.mandatoryStatus}</p>
      </div>
    </details>

    <p className={styles.jdDisclaimer}>Portfolio evidence-based assessment, not an official ATS score or hiring probability.</p>
  </section>;
}

export function PortfolioAssistant() {
  const [open, setOpen] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [mode, setMode] = useState<Message['mode']>('question');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [copiedMessage, setCopiedMessage] = useState<number | null>(null);
  const [context, setContext] = useState('');
  const launcher = useRef<HTMLButtonElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const pending = useRef<AbortController | null>(null);
  const wasOpen = useRef(false);
  const stickToLatest = useRef(true);

  useEffect(() => {
    try {
      if (sessionStorage.getItem('portfolio-assistant-intro-seen')) return;
    } catch { /* Continue without session storage. */ }
    const timer = window.setTimeout(() => {
      if (wasOpen.current) return;
      setNudge(true);
      try { sessionStorage.setItem('portfolio-assistant-intro-seen', '1'); } catch { /* Optional persistence. */ }
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) {
      if (wasOpen.current) {
        wasOpen.current = false;
        launcher.current?.focus();
      }
      return;
    }
    wasOpen.current = true;
    setNudge(false);
    try { sessionStorage.setItem('portfolio-assistant-intro-seen', '1'); } catch { /* Optional persistence. */ }

    const sections = projectIndex.map(({ id }) => document.getElementById(id));
    let frame = 0;
    function update() {
      frame = 0;
      const center = innerHeight * 0.35;
      const current = sections.find(section => {
        if (!section) return false;
        const rect = section.getBoundingClientRect();
        return rect.top <= center && rect.bottom > center;
      });
      const hash = location.hash.slice(1);
      setContext(current?.id ?? (Object.hasOwn(contextualQuestions, hash) ? hash : ''));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    composer.current?.focus({ preventScroll: true });
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('hashchange', schedule);
    return () => {
      removeEventListener('scroll', schedule);
      removeEventListener('hashchange', schedule);
      cancelAnimationFrame(frame);
    };
  }, [open]);

  useEffect(() => {
    if (!stickToLatest.current || !transcript.current) return;
    transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [messages]);

  useEffect(() => {
    const field = composer.current;
    if (!field) return;
    field.style.height = 'auto';
    field.style.height = `${Math.min(field.scrollHeight, 120)}px`;
  }, [input, mode, open]);

  function reset() {
    pending.current?.abort();
    pending.current = null;
    setMessages([]);
    setInput('');
    setMode('question');
    stickToLatest.current = true;
    composer.current?.focus();
  }

  async function send(question: string, kind: Message['mode'], retry?: number) {
    const trimmed = question.trim();
    if (!trimmed || pending.current || trimmed.length > (kind === 'jd' ? 4200 : 600)) return;
    const controller = new AbortController();
    pending.current = controller;
    const index = retry ?? messages.length;
    const prior = messages.slice(0, index).findLast(message => message.mode === 'question' && message.answer);
    setInput('');
    stickToLatest.current = true;
    setMessages(items => {
      const next = [...items];
      next[index] = { question: trimmed, mode: kind };
      return next;
    });
    try {
      const response = await fetch('/api/portfolio-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: kind,
          question: trimmed,
          context,
          previous: prior?.question,
          history: kind === 'question' ? messages.slice(0, index).filter(message => message.mode === 'question' && message.answer).slice(-5).map(message => ({ question: message.question, answer: message.answer?.text.slice(0, 1200) })) : undefined,
        }),
        signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to answer right now.');
      if (typeof result.text !== 'string') throw new Error('The assistant returned an unreadable response.');
      const answer: Answer = {
        text: result.text,
        sources: Array.isArray(result.sources) ? result.sources.filter((source: unknown) =>
          !!source && typeof source === 'object' && typeof (source as { title?: unknown }).title === 'string' &&
          typeof (source as { href?: unknown }).href === 'string' && /^#[a-z0-9_-]+$/i.test((source as { href: string }).href)) : [],
        ...(isJDAssessmentView(result.jdAssessment) ? { jdAssessment: result.jdAssessment } : {}),
      };
      if (pending.current === controller) {
        setMessages(items => items.map((item, i) => i === index ? { ...item, answer } : item));
      }
    } catch (error) {
      if (pending.current === controller) {
        const message = error instanceof Error && error.name !== 'SyntaxError' ? error.message : 'Unable to answer right now.';
        setMessages(items => items.map((item, i) => i === index ? { ...item, error: message } : item));
      }
    } finally {
      if (pending.current === controller) pending.current = null;
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void send(input, mode);
  }

  function submitOnEnter(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  async function copyResponse(index: number, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMessage(index);
      window.setTimeout(() => setCopiedMessage(current => current === index ? null : current), 1400);
    } catch { setCopiedMessage(null); }
  }

  const busy = messages.some(message => !message.answer && !message.error);
  const maxLength = mode === 'jd' ? 4200 : 600;
  const openAssistant = () => { setNudge(false); setOpen(true); };

  return (
    <div className={styles.widget}>
      {open && (
        <section id="portfolio-assistant" className={styles.panel} aria-labelledby="assistant-title" role="dialog" aria-modal="false" onKeyDown={event => {
          if (event.key === 'Escape') setOpen(false);
        }}>
          <header className={styles.header}>
            <div className={styles.heading}>
              <h2 id="assistant-title">Get to know My Tam</h2>
              <p>Your interactive portfolio guide</p>
            </div>
            <div className={styles.controls}>
              <button type="button" onClick={reset} aria-label="Reset conversation" title="Reset conversation"><ResetIcon /></button>
              <button type="button" onClick={() => setOpen(false)} aria-label="Minimize assistant" title="Minimize"><MinimizeIcon /></button>
              <button type="button" onClick={() => { reset(); setOpen(false); }} aria-label="Close and clear conversation" title="Close and clear"><CloseIcon /></button>
            </div>
          </header>

          <div className={styles.transcript} ref={transcript} role="log" aria-label="Conversation" aria-live="polite" onScroll={event => {
            const node = event.currentTarget;
            stickToLatest.current = node.scrollHeight - node.scrollTop - node.clientHeight < 48;
          }}>
            {messages.length === 0 ? (
              <div className={styles.welcomeState}>
                <p className={styles.welcome}>Hi! I'm My Tam's portfolio assistant. Ask me about her experience, projects, skills, or job fit.</p>
                <div className={styles.suggestions} aria-label="Suggested questions">
                  {welcomePrompts.map(({ label, question }) => <button type="button" key={label} disabled={busy} onClick={() => void send(question, 'question')}>{label}</button>)}
                </div>
              </div>
            ) : messages.map((message, index) => (
              <div className={styles.exchange} key={index}>
                <p className={styles.question}><span className="sr-only">You: </span>{message.question}</p>
                {message.answer && <div className={styles.answer}>
                  {isJDAssessmentView(message.answer.jdAssessment)
                    ? <JDAssessmentCard result={message.answer.jdAssessment} sources={message.answer.sources} />
                    : <div className={styles.markdown}>{renderAssistantMarkdown(message.answer.text)}</div>}
                  {!!message.answer.sources.length && <ul className={styles.sources} aria-label="Portfolio sources">
                    {message.answer.sources.map(source => <li key={source.href}><a href={source.href} onClick={() => setOpen(false)}>{source.title} ↗</a></li>)}
                  </ul>}
                  <div className={styles.answerTools}>
                    <button type="button" onClick={() => void copyResponse(index, message.answer!.text)} aria-label={copiedMessage === index ? 'Response copied' : 'Copy response'} title={copiedMessage === index ? 'Copied' : 'Copy response'}>
                      <CopyIcon /> {copiedMessage === index ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>}
                {message.error && <div className={styles.error}>
                  <p>{message.error}</p>
                  <button type="button" disabled={busy} onClick={() => void send(message.question, message.mode, index)}>Retry</button>
                </div>}
                {!message.answer && !message.error && <p className={styles.loading} role="status" aria-label="Looking through the portfolio"><span /><span /><span /></p>}
              </div>
            ))}
          </div>

          <div className={styles.composerArea}>
            <form className={styles.composer} onSubmit={submit}>
              <label className="sr-only" htmlFor="assistant-input">{mode === 'jd' ? 'Job description' : 'Portfolio question'}</label>
              <textarea id="assistant-input" ref={composer} value={input} maxLength={maxLength} rows={1}
                placeholder={mode === 'jd' ? 'Paste a job description…' : 'Ask about My Tam...'}
                onChange={event => setInput(event.target.value)} onKeyDown={submitOnEnter} />
              <button type="submit" aria-label={mode === 'jd' ? 'Analyze job description' : 'Send message'} disabled={busy || !input.trim()} title={mode === 'jd' ? 'Analyze job description' : 'Send message'}>
                <SendIcon />
              </button>
            </form>
            <button type="button" className={styles.modeAction} onClick={() => { setMode(mode === 'jd' ? 'question' : 'jd'); setInput(''); composer.current?.focus(); }}>
              <span className={styles.documentIcon} aria-hidden="true">▤</span>
              {mode === 'jd' ? 'Ask a question' : 'Match a job description'}
            </button>
          </div>
        </section>
      )}

      {!open && <>
        {nudge && <button type="button" className={styles.nudge} onClick={openAssistant}>Ask me anything about My Tam!</button>}
        <button ref={launcher} className={styles.launcher} type="button" aria-expanded={open} aria-controls="portfolio-assistant" aria-label="Open portfolio assistant" onClick={openAssistant}>
          <ChatIcon />
        </button>
      </>}
    </div>
  );
}
