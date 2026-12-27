(() => {
  const slot = document.querySelector('.build-word');
  if (!slot || !window.gsap) return;

  const palette = ['#a855f7', '#f9e880', '#ff6b69', '#64dfac', '#92a4ff', '#ffac74'];
  const wordTexts = [
    'AI/ML systems',
    'AI agents',
    'LLM apps',
    'AI copilots',
    'RAG pipelines',
    'semantic search',
    'ML models',
    'neural networks',
    'vision models',
    'OCR tools',
    'explainable AI',
    'fraud detectors',
    'edge AI apps',
    'federated AI',
    'data pipelines',
    'IoT solutions',
    'web apps',
    'games'
  ];
  const phrases = wordTexts.map((text, i) => [text, palette[i % palette.length]]);

  const motion = gsap.matchMedia();
  motion.add('(prefers-reduced-motion: no-preference)', () => {
    const line = slot.parentElement;
    const words = phrases.map(([text]) => {
      const word = document.createElement('span');
      for (const char of text) {
        const letter = document.createElement('span');
        letter.textContent = char;
        word.append(letter);
      }
      return word;
    });
    slot.setAttribute('aria-hidden', 'true');
    line.setAttribute('role', 'img');
    line.setAttribute('aria-label', 'I build ' + phrases.map(([text]) => text).join(', '));
    slot.replaceChildren(...words);
    gsap.set(words.slice(1).flatMap(word => [...word.children]), {yPercent: 115});

    let widths = words.map(() => 0);
    let loop = null;
    let inView = false;
    let covered = !!document.querySelector('#tv-intro');

    const sync = () => loop?.paused(covered || !inView || document.hidden);

    const measure = () => {
      const csSlot = getComputedStyle(slot);
      const padX = (parseFloat(csSlot.paddingLeft) || 0) + (parseFloat(csSlot.paddingRight) || 0);
      widths = words.map(w => Math.ceil(w.getBoundingClientRect().width + padX + 2));

      // Lock total line width to the widest word so "I build" never shifts horizontally.
      let leadW = 0;
      if (line.firstChild && line.firstChild.nodeType === 3) {
        const range = document.createRange();
        const trimmedLen = line.firstChild.textContent.trimEnd().length;
        range.setStart(line.firstChild, 0);
        range.setEnd(line.firstChild, trimmedLen);
        leadW = range.getBoundingClientRect().width;
      }
      const gap = parseFloat(getComputedStyle(line).columnGap || getComputedStyle(line).gap) || 0;
      const maxW = Math.max(...widths);
      const targetLineW = Math.ceil(leadW + gap + maxW);
      if (targetLineW > 0) line.style.width = `${targetLineW}px`;
    };

    const buildTimeline = () => {
      const resumeAt = loop ? loop.time() : 0;
      loop?.kill();
      measure();

      // Clear any stale inline props before rebuilding from current word metrics.
      words.forEach((word, i) => {
        gsap.set(word.children, {yPercent: i === 0 ? 0 : 115});
      });
      gsap.set(slot, {backgroundColor: phrases[0][1], width: widths[0]});

      loop = gsap.timeline({repeat: -1, paused: true});
      const stagger = {each: .025, from: 'end'};
      words.forEach((word, i) => {
        const next = (i + 1) % words.length;
        const at = i * 2 + 1.3;
        loop.to(word.children, {yPercent: -115, duration: .45, ease: 'power2.inOut', stagger}, at)
          .to(slot, {backgroundColor: phrases[next][1], width: widths[next], duration: .5, ease: 'power2.inOut'}, at)
          .fromTo(words[next].children, {yPercent: 115},
            {yPercent: 0, duration: .45, ease: 'power2.inOut', stagger, immediateRender: false}, at);
      });
      loop.set(slot, {backgroundColor: phrases[0][1], width: widths[0]}, words.length * 2);

      if (resumeAt > 0) loop.time(resumeAt % loop.duration());
      sync();
    };

    buildTimeline();
    let metricsReady = true;
    document.fonts?.ready?.then(() => {
      if (metricsReady) buildTimeline();
    });

    const ro = new ResizeObserver(() => buildTimeline());
    ro.observe(line.parentElement || line);

    const reveal = () => { covered = false; sync(); };
    if (covered) window.addEventListener('hero-enter', reveal, {once: true});
    document.addEventListener('visibilitychange', sync);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(slot);

    return () => {
      metricsReady = false;
      ro.disconnect();
      observer.disconnect();
      loop?.kill();
      line.style.removeProperty('width');
      slot.style.removeProperty('width');
      slot.style.removeProperty('backgroundColor');
      window.removeEventListener('hero-enter', reveal);
      document.removeEventListener('visibilitychange', sync);
      slot.textContent = phrases[0][0];
      slot.removeAttribute('aria-hidden');
      line.removeAttribute('role');
      line.removeAttribute('aria-label');
    };
  });
})();
