'use client';

import { useState } from 'react';
import { cv } from '../data/cv';
import { TicketAgent } from './ticket-agent';
import { CaPhue } from './ca-phue';
import { LcFoods } from './lc-foods';
import { Schaeffler } from './schaeffler';
import { GrabMate } from './grabmate';
import { Digi } from './digi';
import { ProjectSummary } from './project-summary';
import { SiteHeader } from './site-header';

const works = [
  ['AI Ticket Agent', 'Graduation project'],
  ['Cà phuê', 'Café discovery and reservation platform'],
  ['LC Foods', 'Food export ESG transformation'],
  ['Schaeffler EV', 'EV aftermarket innovation strategy'],
  ['GrabMate', 'Multimodal route recommendation'],
  ['DIGI', 'Digital & AI Literacy EdTech Startup'],
];

export default function Portfolio() {
  const [status, setStatus] = useState('');

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(cv.email);
      setStatus('Email copied');
    } catch {
      setStatus('Copy unavailable. Select the email address to copy it.');
    }
  }

  return (
    <>
      <SiteHeader />
      <main>
        <section id="cover" className="slide" aria-labelledby="cover-title">
          <h1 id="cover-title" className="sr-only">Le Thi My Tam — Product Owner and Business Analyst Portfolio</h1>
          <img className="slide-image" src="/images/birthstone-cover.png" width="1920" height="1080" alt="" fetchPriority="high" />
        </section>

        <section id="cv" className="slide" aria-labelledby="cv-title">
          <h2 id="cv-title" className="sr-only">About me and CV</h2>
          <img className="slide-image" src="/images/birthstone-cv.png" width="1920" height="1080" alt="Open notebook CV for My Tam: Technology & Innovation degree from UEH, GPA 3.74/4.0 with Excellent classification, skills, languages, six months of Bosch Business Analyst experience, and certifications." />
          <a className="slide-full-size" href="/images/birthstone-cv.png">View full-size CV</a>
        </section>

        <section id="projects" className="slide" aria-labelledby="works-title">
          <h2 id="works-title" className="sr-only">Selected Works</h2>
          <img className="slide-image" src="/images/selected-works-crossword.png" width="1920" height="1080" alt="Crossword-style table of contents for six selected works." />
          <ol className="sr-only">
            {works.map(([title, description]) => <li key={title}>{title} — {description}</li>)}
          </ol>
          <a className="slide-full-size" href="/images/selected-works-crossword.png">View full-size project index</a>
        </section>

        <ProjectSummary />

        <TicketAgent />
        <CaPhue />
        <LcFoods />
        <Schaeffler />
        <GrabMate />
        <Digi />

        <footer id="contact" className="contact">
          <h2 className="script">Contact</h2>
          <div className="contact-actions">
            <a href={'mailto:' + cv.email}>{cv.email}</a>
            <button type="button" className="button" onClick={copyEmail}>Copy email</button>
            <a href="tel:+84949266162">{cv.phone}</a>
            <a href={cv.linkedin}>LinkedIn</a>
            <a href={cv.github}>GitHub</a>
          </div>
          <p role="status">{status}</p>
          <a className="back-top" href="#cover">Back to top</a>
        </footer>
      </main>
    </>
  );
}
