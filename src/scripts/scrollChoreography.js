import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

function animateSplitChars(el, opts = {}) {
  if (!el) return;
  if (!el._pxSplit) {
    el._pxSplit = SplitText.create(el, {
      type: 'chars,words',
      mask: 'words',
    });
  }
  gsap.killTweensOf(el._pxSplit.chars);
  gsap.fromTo(
    el._pxSplit.chars,
    { y: opts.y ?? '105%', opacity: 0 },
    {
      y: '0%',
      opacity: 1,
      duration: opts.duration ?? 0.62,
      stagger: opts.stagger ?? 0.014,
      ease: opts.ease ?? 'power3.out',
      overwrite: true,
    }
  );
}

export function initScrollChoreography(gl, outroCtrl) {
  const lenis = new Lenis({
    smoothWheel: true,
    lerp: 0.068,
    wheelMultiplier: 0.92,
  });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  // Header auto-hide on scroll down
  const header = document.getElementById('site-header');
  let lastY = window.scrollY || 0;
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY || 0;
      const delta = y - lastY;
      if (y > 100 && delta > 8) {
        header?.classList.add('is-hidden');
      } else if (delta < -6 || y <= 80) {
        header?.classList.remove('is-hidden');
      }
      lastY = y;
    },
    { passive: true }
  );

  // Mobile side menu
  const hamburger = document.getElementById('hamburger-btn');
  const sideMenu = document.getElementById('side-menu');
  const sideClose = document.getElementById('side-menu-close');
  const sideBackdrop = document.getElementById('side-menu-backdrop');

  function toggleMenu(open) {
    if (!sideMenu || !hamburger) return;
    sideMenu.classList.toggle('is-open', open);
    sideMenu.setAttribute('aria-hidden', String(!open));
    hamburger.setAttribute('aria-expanded', String(open));
  }

  hamburger?.addEventListener('click', () => toggleMenu(true));
  sideClose?.addEventListener('click', () => toggleMenu(false));
  sideBackdrop?.addEventListener('click', () => toggleMenu(false));

  // Rail navigation clicks
  const rail = document.getElementById('chapter-rail');
  const railItems = Array.from(document.querySelectorAll('.rail__item'));

  railItems.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (targetEl) {
        lenis.scrollTo(targetEl, { offset: 20, duration: 1.3 });
      }
    });
  });

  function setActiveChapter(chapter, progress = 1) {
    railItems.forEach((item) => {
      const isMatch = item.getAttribute('data-chapter') === chapter;
      item.classList.toggle('is-active', isMatch);
      const barFill = item.querySelector('.rail__bar i');
      if (barFill) {
        barFill.style.width = isMatch ? `${Math.round(Math.min(1, Math.max(0.12, progress)) * 100)}%` : '0%';
      }
    });
  }

  function setRailHidden(hidden) {
    rail?.setAttribute('data-hidden', String(hidden));
  }

  // Overlays
  const kvOverlay = document.getElementById('overlay-kv');
  const heroOverlay = document.getElementById('overlay-hero');
  const stakesOverlay = document.getElementById('overlay-stakes');
  const worksOverlay = document.getElementById('overlay-works');
  const missionOverlay = document.getElementById('overlay-mission');
  const calcOverlay = document.getElementById('overlay-calc');
  const visionOverlay = document.getElementById('overlay-vision');
  const serviceOverlay = document.getElementById('overlay-service');
  const cognexaOverlay = document.getElementById('overlay-cognexa');

  const workItems = Array.from(document.querySelectorAll('.works-item'));
  const serviceItems = Array.from(document.querySelectorAll('.service-item'));

  const allOverlays = [
    kvOverlay,
    heroOverlay,
    stakesOverlay,
    worksOverlay,
    missionOverlay,
    calcOverlay,
    visionOverlay,
    serviceOverlay,
    cognexaOverlay,
  ];

  function showOnly(...active) {
    allOverlays.forEach((el) => {
      if (!el) return;
      el.classList.toggle('is-visible', active.includes(el));
    });
  }

  let activeWorkIndex = -1;
  let activeServiceIndex = -1;
  let heroClaimAnimated = false;
  let stakesAnimated = false;

  showOnly(kvOverlay);
  setRailHidden(true);

  document.fonts.ready.then(() => {
    animateSplitChars(document.querySelector('.kv-intro__title'), {
      duration: 0.78,
      stagger: 0.025,
    });
  });

  // 1. KV Runway
  ScrollTrigger.create({
    trigger: '#runway-kv',
    start: 'top top',
    end: 'bottom top',
    scrub: true,
    onUpdate(self) {
      if (gl) {
        gl.state.kvProgress = self.progress;
        gl.state.prismSplit = 0;
      }
      if (self.progress < 0.72) {
        document.body.setAttribute('data-section', 'kv');
        document.body.setAttribute('data-light', 'false');
        showOnly(kvOverlay);
        setRailHidden(true);
      }
    },
  });

  // 2. Works Intro (Hero Claim -> Stakes)
  ScrollTrigger.create({
    trigger: '#runway-works-intro',
    start: 'top 60%',
    end: 'bottom top',
    scrub: true,
    onUpdate(self) {
      const p = self.progress;
      document.body.setAttribute('data-section', 'demand');
      document.body.setAttribute('data-light', 'false');
      setRailHidden(false);
      setActiveChapter('demand', p);
      if (gl) {
        gl.state.kvProgress = 1;
        gl.state.worksOpacity = 0;
        gl.state.missionMix = 0;
        gl.state.serviceMix = 0;
        gl.state.hideMissionOutline = 0;
      }
      if (p < 0.46) {
        showOnly(heroOverlay);
        if (!heroClaimAnimated) {
          heroClaimAnimated = true;
          stakesAnimated = false;
          animateSplitChars(document.querySelector('.hero__claim'), {
            duration: 0.62,
            stagger: 0.012,
          });
        }
      } else {
        showOnly(stakesOverlay);
        if (!stakesAnimated) {
          stakesAnimated = true;
          heroClaimAnimated = false;
          gsap.fromTo(
            '.stakes__line',
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.12, duration: 0.58, ease: 'power3.out' }
          );
        }
      }
    },
  });

  // 3. Selected Works Carousel (7 items with GSAP SplitText title reveal)
  ScrollTrigger.create({
    trigger: '#runway-works',
    start: 'top 50%',
    end: 'bottom 50%',
    scrub: true,
    onUpdate(self) {
      const p = self.progress;
      document.body.setAttribute('data-section', 'proof');
      document.body.setAttribute('data-light', 'false');
      setRailHidden(false);
      setActiveChapter('proof', p);
      showOnly(worksOverlay);

      const idx = Math.min(6, Math.max(0, Math.round(p * 6)));
      if (idx !== activeWorkIndex) {
        activeWorkIndex = idx;
        workItems.forEach((item, i) => {
          const isMatch = i === idx;
          item.classList.toggle('is-active', isMatch);
          if (isMatch) {
            animateSplitChars(item.querySelector('.works-item__title'), {
              duration: 0.5,
              stagger: 0.015,
            });
          }
        });
      }

      if (gl) {
        gl.state.worksOpacity = 1;
        gl.state.worksProgress = p * 6;
        gl.state.missionMix = 0;
        gl.state.serviceMix = 0;
        gl.state.hideMissionOutline = 0;
      }
    },
  });

  // 4. Works Outro -> Mission In (Diagonal Light Wipe)
  ScrollTrigger.create({
    trigger: '#runway-works-outro',
    start: 'top 50%',
    end: 'bottom top',
    scrub: true,
    onUpdate(self) {
      const p = self.progress;
      if (gl) {
        gl.state.worksOpacity = Math.max(0, 1 - p * 2.4);
      }
      if (p > 0.45) showOnly();
    },
  });

  ScrollTrigger.create({
    trigger: '#runway-mission-in',
    start: 'top 70%',
    end: 'bottom 30%',
    scrub: true,
    onUpdate(self) {
      const p = self.progress;
      if (gl) {
        gl.state.worksOpacity = 0;
        gl.state.missionMix = p;
        gl.state.serviceMix = 0;
        gl.state.hideMissionOutline = 0;
      }
      document.body.setAttribute('data-light', p > 0.5 ? 'true' : 'false');
      if (missionOverlay) {
        missionOverlay.style.setProperty('--mask-height', `${Math.round(p * 100)}%`);
      }
    },
  });

  // 5. Position Zero (Light Blueprint)
  ScrollTrigger.create({
    trigger: '#runway-mission',
    start: 'top 45%',
    end: 'bottom 50%',
    scrub: true,
    onUpdate(self) {
      const p = self.progress;
      document.body.setAttribute('data-section', 'position-zero');
      document.body.setAttribute('data-light', 'true');
      setRailHidden(false);
      setActiveChapter('position-zero', p);
      showOnly(missionOverlay);

      if (gl) {
        gl.state.missionMix = 1;
        gl.state.serviceMix = 0;
        gl.state.hideMissionOutline = 0;
      }
      if (missionOverlay) {
        missionOverlay.style.setProperty('--mask-height', '100%');
        const dash = Math.max(0, 650 * (1 - Math.min(p * 3.4, 1)));
        const fill = Math.min(Math.max((p - 0.25) / 0.35, 0), 1);
        missionOverlay.style.setProperty('--title-dash', `${dash}`);
        missionOverlay.style.setProperty('--title-fill', `${fill}`);
      }
    },
  });

  // 6. Interactive Revenue Calculator
  ScrollTrigger.create({
    trigger: '#runway-calc',
    start: 'top 45%',
    end: 'bottom 50%',
    scrub: true,
    onUpdate(self) {
      document.body.setAttribute('data-section', 'calculator');
      document.body.setAttribute('data-light', 'true');
      setRailHidden(false);
      setActiveChapter('calculator', self.progress);
      showOnly(calcOverlay);

      if (gl) {
        gl.state.missionMix = 1;
        gl.state.serviceMix = 0;
        gl.state.hideMissionOutline = 1;
      }
    },
  });

  // 7. Method / The First 90 Days
  ScrollTrigger.create({
    trigger: '#runway-vision',
    start: 'top 45%',
    end: 'bottom 50%',
    scrub: true,
    onUpdate(self) {
      const p = self.progress;
      document.body.setAttribute('data-section', 'method');
      document.body.setAttribute('data-light', 'true');
      setRailHidden(false);
      setActiveChapter('method', p);
      showOnly(visionOverlay);

      if (gl) {
        gl.state.missionMix = 1;
        gl.state.serviceMix = 0;
        gl.state.hideMissionOutline = 0;
      }
      if (visionOverlay) {
        visionOverlay.style.setProperty('--mask-height', '100%');
        const dash = Math.max(0, 650 * (1 - Math.min(p * 3.4, 1)));
        const fill = Math.min(Math.max((p - 0.25) / 0.35, 0), 1);
        visionOverlay.style.setProperty('--title-dash', `${dash}`);
        visionOverlay.style.setProperty('--title-fill', `${fill}`);
      }
    },
  });

  // 8. Vision Out -> Service In (Prism parts open!)
  ScrollTrigger.create({
    trigger: '#runway-service-in',
    start: 'top 70%',
    end: 'bottom 30%',
    scrub: true,
    onUpdate(self) {
      const p = self.progress;
      if (gl) {
        gl.state.serviceMix = p;
        gl.state.prismSplit = p;
        gl.state.hideMissionOutline = 0;
      }
      document.body.setAttribute('data-light', p > 0.45 ? 'false' : 'true');
      if (p > 0.35) showOnly();
    },
  });

  // 9. Services (2 slides with SplitText title reveal)
  ScrollTrigger.create({
    trigger: '#runway-service',
    start: 'top 45%',
    end: 'bottom 50%',
    scrub: true,
    onUpdate(self) {
      const p = self.progress;
      document.body.setAttribute('data-section', 'services');
      document.body.setAttribute('data-light', 'false');
      setRailHidden(false);
      setActiveChapter('services', p);
      showOnly(serviceOverlay);

      const idx = p < 0.5 ? 0 : 1;
      if (idx !== activeServiceIndex) {
        activeServiceIndex = idx;
        serviceItems.forEach((item, i) => {
          const isMatch = i === idx;
          item.classList.toggle('is-active', isMatch);
          if (isMatch) {
            animateSplitChars(item.querySelector('.service-item__title'), {
              duration: 0.52,
              stagger: 0.015,
            });
          }
        });
      }

      if (gl) {
        gl.state.serviceMix = 1;
        gl.state.serviceIndex = idx;
      }
    },
  });

  // 10. Cognexa Frame
  ScrollTrigger.create({
    trigger: '#runway-cognexa',
    start: 'top 50%',
    end: 'bottom 45%',
    scrub: true,
    onUpdate(self) {
      const p = self.progress;
      document.body.setAttribute('data-section', 'cognexa');
      document.body.setAttribute('data-light', 'false');
      setRailHidden(true);
      showOnly(cognexaOverlay);

      if (cognexaOverlay) {
        cognexaOverlay.style.setProperty('--progress', `${Math.min(Math.max(p * 1.4, 0), 1)}`);
      }
    },
    onLeave() {
      showOnly();
    },
  });

  // 11. Ledger Scroll Stagger Reveals + Foolproof Scroll-Jump Guard
  const ledgerEl = document.getElementById('ledger');
  ScrollTrigger.create({
    trigger: '#ledger',
    start: 'top 60%',
    end: 'bottom bottom',
    onEnter() {
      document.body.setAttribute('data-section', 'ledger');
      document.body.setAttribute('data-light', 'false');
      setRailHidden(true);
      showOnly();
    },
    onEnterBack() {
      document.body.setAttribute('data-section', 'ledger');
      document.body.setAttribute('data-light', 'false');
      setRailHidden(true);
      showOnly();
    },
    onUpdate() {
      // Guarantees no fixed overlay (e.g. .cognexa) can ever linger after a large scroll jump
      if (document.body.getAttribute('data-section') !== 'footer') {
        document.body.setAttribute('data-section', 'ledger');
      }
      document.body.setAttribute('data-light', 'false');
      setRailHidden(true);
      showOnly();
    },
  });

  // Backup native scroll check for instant anchor/scrollbar jumps straight into Ledger/Outro/Footer
  window.addEventListener(
    'scroll',
    () => {
      if (!ledgerEl) return;
      const top = ledgerEl.getBoundingClientRect().top;
      if (top <= window.innerHeight * 0.45) {
        showOnly();
        setRailHidden(true);
        document.body.setAttribute('data-light', 'false');
      }
    },
    { passive: true }
  );

  // Subtle fade-up reveals for ledger sections without ever trapping cards invisible on fast jumps
  gsap.utils.toArray('.ledger__section').forEach((sec) => {
    const targets = sec.querySelectorAll('.ledger__title, .ledger__lede, .ledger-stat__item, .ledger-card, .ledger__founders');
    if (targets.length === 0) return;
    gsap.from(targets, {
      y: 22,
      opacity: 0,
      duration: 0.58,
      stagger: 0.045,
      ease: 'power3.out',
      clearProps: 'opacity,transform',
      scrollTrigger: {
        trigger: sec,
        start: 'top 90%',
        once: true,
      },
    });
  });

  // 12. Outro sticky canvas scroll progress
  const outroMark = document.getElementById('outro-mark');
  ScrollTrigger.create({
    trigger: '#outro',
    start: 'top bottom',
    end: 'bottom bottom',
    scrub: true,
    onUpdate(self) {
      outroCtrl?.setProgress(self.progress);
      if (outroMark) {
        const shiftX = (1 - self.progress) * 48;
        outroMark.style.transform = `translate(${shiftX}px, -50%)`;
      }
    },
  });

  ScrollTrigger.create({
    trigger: '#footer',
    start: 'top 88%',
    end: 'bottom bottom',
    onEnter() {
      document.body.setAttribute('data-section', 'footer');
      setRailHidden(true);
    },
    onLeaveBack() {
      document.body.setAttribute('data-section', 'ledger');
    },
  });
}
