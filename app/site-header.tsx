'use client';

import { useEffect, useRef, useState } from 'react';

import { projectIndex } from '../data/project-index';

export function SiteHeader() {
  const [active, setActive] = useState('cover');
  const menu = useRef<HTMLDetailsElement>(null);
  const header = useRef<HTMLElement>(null);
  const progress = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const stops = ['cover', 'cv', 'projects', 'project-summary', ...projectIndex.map(({ id }) => id), 'contact']
      .map(id => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);

    let frame = 0;
    function update() {
      frame = 0;
      const maxScroll = document.documentElement.scrollHeight - innerHeight;
      const line = (header.current?.offsetHeight ?? 0) + Math.min(120, innerHeight * 0.15);
      const current = stops.findLast(element => element.getBoundingClientRect().top <= line);
      setActive(maxScroll > 0 && scrollY >= maxScroll - 2 ? 'contact' : (current?.id ?? 'cover'));
      progress.current?.style.setProperty('--scroll-progress', String(maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0));
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function closeOnOutsideClick(event: PointerEvent) {
      if (menu.current?.open && event.target instanceof Node && !menu.current.contains(event.target)) {
        menu.current.open = false;
      }
    }

    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(document.body);
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    document.addEventListener('pointerdown', closeOnOutsideClick);
    update();

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const reveal = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) {
          if (!motion.matches) target.classList.add('enter-view');
          reveal.unobserve(target);
        }
      }
    }, { threshold: 0.12 });
    document.querySelectorAll('main > .slide .slide-image, main > article h3, main > article > .slide .slide-image')
      .forEach(element => reveal.observe(element));

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      reveal.disconnect();
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
      document.removeEventListener('pointerdown', closeOnOutsideClick);
    };
  }, []);

  const projectsActive = active === 'projects' || active === 'project-summary' || projectIndex.some(({ id }) => id === active);

  function closeProjects() {
    if (menu.current) menu.current.open = false;
  }

  return (
    <header ref={header} className="site-header">
      <nav className="site-nav" aria-label="Portfolio navigation">
        <a className="site-brand" href="#cover" aria-label="Le Thi My Tam, portfolio home" aria-current={active === 'cover' ? 'location' : undefined}>Le Thi My Tam</a>
        <div className="site-nav-links">
          <a className="site-nav-item" href="#cv" aria-current={active === 'cv' ? 'location' : undefined}>CV</a>
          <details className="site-projects" ref={menu}
            onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) closeProjects();
            }}
            onKeyDown={event => {
              if (event.key === 'Escape' && menu.current?.open) {
                closeProjects();
                menu.current.querySelector('summary')?.focus();
              }
            }}>
            <summary className="site-nav-item" data-active={projectsActive || undefined}>Projects <span aria-hidden="true" /></summary>
            <div className="site-project-sidebar" role="navigation" aria-label="Project menu">
              <p className="site-project-sidebar-title">Projects</p>
              <ul className="site-project-links">
              <li><a href="#project-summary" aria-current={active === 'project-summary' ? 'location' : undefined} onClick={closeProjects}>Project overview</a></li>
              {projectIndex.map(({ id, title }) => <li key={id}><a href={'#' + id} aria-current={active === id ? 'location' : undefined} onClick={closeProjects}>{title}</a></li>)}
              </ul>
            </div>
          </details>
          <a className="site-nav-item" href="#contact" aria-current={active === 'contact' ? 'location' : undefined}>Contact</a>
        </div>
      </nav>
      <span ref={progress} className="site-scroll-progress" aria-hidden="true" />
    </header>
  );
}
