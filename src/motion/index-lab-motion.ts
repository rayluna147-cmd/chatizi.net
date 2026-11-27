/**
 * CHAtizi INDEX LAB — Motion Controller (GSAP + ScrollTrigger)
 * Handles kinetic typography, reading progress, magnetic buttons,
 * scroll-triggered reveals, and reduced-motion toggling.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let activeCleanup: Array<() => void> = [];

export function initIndexLabMotion() {
  cleanupIndexLabMotion();

  const reduced =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.classList.contains('reduced-motion');

  // 1. Reading progress bar
  const progressBar = document.querySelector<HTMLElement>('.reading-progress');
  if (progressBar) {
    const updateProgress = () => {
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop || document.body.scrollTop;
      const height = doc.scrollHeight - doc.clientHeight;
      const pct = height > 0 ? Math.min(100, (scrollTop / height) * 100) : 0;
      progressBar.style.width = `${pct}%`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
    activeCleanup.push(() => window.removeEventListener('scroll', updateProgress));
  }

  if (reduced) return;

  // 2. Kinetic Hero Lines
  const heroLines = document.querySelectorAll<HTMLElement>('.kinetic-line__inner');
  if (heroLines.length) {
    gsap.fromTo(
      heroLines,
      { yPercent: 105, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.72,
        stagger: 0.08,
        ease: 'power4.out',
        clearProps: 'transform',
      }
    );
  }

  // 3. Scroll-driven section reveals (non-blocking, keeps content visible on failure)
  const revealBlocks = document.querySelectorAll<HTMLElement>('[data-lab-reveal]');
  revealBlocks.forEach((el) => {
    const tween = gsap.fromTo(
      el,
      { y: 26, opacity: 0.01 },
      {
        y: 0,
        opacity: 1,
        duration: 0.62,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      }
    );
    activeCleanup.push(() => {
      tween.scrollTrigger?.kill();
      tween.kill();
    });
  });

  // 4. Magnetic buttons (desktop pointer only)
  if (window.matchMedia('(pointer: fine)').matches) {
    const magnets = document.querySelectorAll<HTMLElement>('[data-magnetic]');
    magnets.forEach((btn) => {
      const onMove = (e: MouseEvent) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.16;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.16;
        gsap.to(btn, { x, y, duration: 0.22, ease: 'power2.out' });
      };
      const onLeave = () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.35, ease: 'elastic.out(1, 0.5)' });
      };
      btn.addEventListener('mousemove', onMove);
      btn.addEventListener('mouseleave', onLeave);
      activeCleanup.push(() => {
        btn.removeEventListener('mousemove', onMove);
        btn.removeEventListener('mouseleave', onLeave);
      });
    });
  }
}

export function cleanupIndexLabMotion() {
  activeCleanup.forEach((fn) => fn());
  activeCleanup = [];
  ScrollTrigger.getAll().forEach((st) => st.kill());
}
