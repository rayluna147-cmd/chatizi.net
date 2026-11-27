/**
 * CHAtizi INDEX LAB v2 — Avant-Garde Motion Controller
 * - Precision Reticle Cursor with dynamic context labels
 * - 3D Perspective Tilt Cards with smooth spring return
 * - Magnetic Buttons
 * - Kinetic Hero Typography & ScrollTrigger Reveals
 * - Reading Progress Bar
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
      { yPercent: 112, skewY: 3, opacity: 0 },
      {
        yPercent: 0,
        skewY: 0,
        opacity: 1,
        duration: 0.85,
        stagger: 0.09,
        ease: 'power4.out',
        clearProps: 'transform',
      }
    );
  }

  // 3. Scroll-driven reveals (smooth, non-blocking)
  const revealBlocks = document.querySelectorAll<HTMLElement>('[data-lab-reveal]');
  revealBlocks.forEach((el) => {
    const tween = gsap.fromTo(
      el,
      { y: 36, opacity: 0.01 },
      {
        y: 0,
        opacity: 1,
        duration: 0.72,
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

  // Desktop fine-pointer interactions
  if (window.matchMedia('(pointer: fine)').matches) {
    // 4. Precision Reticle Cursor
    const cursorEl = document.getElementById('lab-cursor');
    const cursorLabel = document.getElementById('lab-cursor-label');
    if (cursorEl) {
      let cx = -100;
      let cy = -100;
      let tx = -100;
      let ty = -100;
      let cursorRaf = 0;

      const onMove = (e: PointerEvent) => {
        tx = e.clientX;
        ty = e.clientY;
        const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
          'a, button, input, select, [data-cursor]'
        );
        if (target) {
          cursorEl.classList.add('is-hover');
          const lbl = target.dataset.cursor || '';
          if (lbl && cursorLabel) {
            cursorLabel.textContent = lbl;
            cursorEl.classList.add('has-label');
          } else {
            cursorEl.classList.remove('has-label');
          }
        } else {
          cursorEl.classList.remove('is-hover', 'has-label');
        }
      };

      const tick = () => {
        cursorRaf = requestAnimationFrame(tick);
        cx += (tx - cx) * 0.22;
        cy += (ty - cy) * 0.22;
        cursorEl.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      };

      window.addEventListener('pointermove', onMove, { passive: true });
      tick();
      activeCleanup.push(() => {
        cancelAnimationFrame(cursorRaf);
        window.removeEventListener('pointermove', onMove);
      });
    }

    // 5. Magnetic buttons
    const magnets = document.querySelectorAll<HTMLElement>('[data-magnetic]');
    magnets.forEach((btn) => {
      const onMove = (e: MouseEvent) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.22;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.22;
        gsap.to(btn, { x, y, duration: 0.22, ease: 'power2.out' });
      };
      const onLeave = () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.45, ease: 'elastic.out(1, 0.45)' });
      };
      btn.addEventListener('mousemove', onMove);
      btn.addEventListener('mouseleave', onLeave);
      activeCleanup.push(() => {
        btn.removeEventListener('mousemove', onMove);
        btn.removeEventListener('mouseleave', onLeave);
      });
    });

    // 6. 3D Perspective Tilt Cards
    const tiltCards = document.querySelectorAll<HTMLElement>('[data-tilt-card]');
    tiltCards.forEach((card) => {
      const onMove = (e: MouseEvent) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        gsap.to(card, {
          rotateY: px * 10,
          rotateX: -py * 10,
          transformPerspective: 900,
          duration: 0.28,
          ease: 'power2.out',
        });
      };
      const onLeave = () => {
        gsap.to(card, {
          rotateY: 0,
          rotateX: 0,
          duration: 0.55,
          ease: 'elastic.out(1, 0.5)',
        });
      };
      card.addEventListener('mousemove', onMove);
      card.addEventListener('mouseleave', onLeave);
      activeCleanup.push(() => {
        card.removeEventListener('mousemove', onMove);
        card.removeEventListener('mouseleave', onLeave);
      });
    });
  }
}

export function cleanupIndexLabMotion() {
  activeCleanup.forEach((fn) => fn());
  activeCleanup = [];
  ScrollTrigger.getAll().forEach((st) => st.kill());
}
