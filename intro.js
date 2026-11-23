// Opening animation. A block of public-domain French prose drains like sand: the letters fall
// through a V-shaped crater, run down in a thin stream and pile up in a cone, while the app name
// appears. Any key, click or scroll skips it. ?nointro (tests) or reduced motion: no intro.
(() => {
  if (/[?&]nointro\b/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Short famous passages, repeated to fill the block (like the lyrics of the reference poster).
  // Quoted from memory: worth a check against Wikisource.
  const PASSAGES = [
    { author: 'Victor Hugo', work: 'Les Misérables', text: 'En 1815, M. Charles-François-Bienvenu Myriel était évêque de Digne. C’était un vieillard d’environ soixante-quinze ans ; il occupait le siège de Digne depuis 1806.' },
    { author: 'Jean-Jacques Rousseau', work: 'Les Rêveries du promeneur solitaire', text: 'Me voici donc seul sur la terre, n’ayant plus de frère, de prochain, d’ami, de société que moi-même. Le plus sociable et le plus aimant des humains en a été proscrit par un accord unanime.' },
    { author: 'Jean-Jacques Rousseau', work: 'Les Confessions', text: 'Je forme une entreprise qui n’eut jamais d’exemple, et dont l’exécution n’aura point d’imitateur. Je veux montrer à mes semblables un homme dans toute la vérité de la nature ; et cet homme, ce sera moi.' },
    { author: 'Marcel Proust', work: 'Du côté de chez Swann', text: 'Longtemps, je me suis couché de bonne heure. Parfois, à peine ma bougie éteinte, mes yeux se fermaient si vite que je n’avais pas le temps de me dire : « Je m’endors. »' },
    { author: 'Gustave Flaubert', work: 'Madame Bovary', text: 'Nous étions à l’Étude, quand le Proviseur entra, suivi d’un nouveau habillé en bourgeois et d’un garçon de classe qui portait un grand pupitre. Ceux qui dormaient se réveillèrent, et chacun se leva comme surpris dans son travail.' },
    { author: 'Charles Baudelaire', work: 'Le Spleen de Paris', text: 'Il faut être toujours ivre. Tout est là : c’est l’unique question. Pour ne pas sentir l’horrible fardeau du Temps qui brise vos épaules et vous penche vers la terre, il faut vous enivrer sans trêve. Mais de quoi ? De vin, de poésie ou de vertu, à votre guise. Mais enivrez-vous.' },
    { author: 'Voltaire', work: 'Candide', text: 'Cela est bien dit, répondit Candide, mais il faut cultiver notre jardin.' },
    { author: 'Michel de Montaigne', work: 'Essais', text: 'Si on me presse de dire pourquoi je l’aimais, je sens que cela ne se peut exprimer qu’en répondant : Parce que c’était lui ; parce que c’était moi.' },
    { author: 'Guy de Maupassant', work: 'Bel-Ami', text: 'Quand la caissière lui eut rendu la monnaie de sa pièce de cent sous, Georges Duroy sortit du restaurant.' },
    { author: 'Stendhal', work: 'Le Rouge et le Noir', text: 'La petite ville de Verrières peut passer pour l’une des plus jolies de la Franche-Comté. Ses maisons blanches avec leurs toits pointus de tuiles rouges s’étendent sur la pente d’une colline, dont des touffes de vigoureux châtaigniers marquent les moindres sinuosités.' },
  ];

  // colours and font of the current theme, so the intro looks like the app
  const root = getComputedStyle(document.documentElement), C = k => root.getPropertyValue('--' + k).trim();
  const PAPER = C('paper'), INK = C('ink'), FAINT = C('faint');
  const FONT = getComputedStyle(document.getElementById('page')).fontFamily;

  // the overlay goes up right away (paper colour) so the editor doesn't flash before the animation
  const cv = document.createElement('canvas');
  const W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = W * dpr; cv.height = H * dpr;
  cv.style.cssText = `position:fixed;inset:0;width:${W}px;height:${H}px;z-index:100;background:${PAPER};transition:opacity .8s ease`;
  cv.addEventListener('mousedown', e => e.preventDefault()); // keep the focus on the text
  document.body.append(cv);
  const g = cv.getContext('2d'); g.scale(dpr, dpr);

  let done = false;
  const skip = () => finish(true);
  function finish(fast) {
    if (done) return; done = true;
    cv.style.transition = `opacity ${fast ? .25 : .8}s ease`; cv.style.opacity = '0';
    setTimeout(() => cv.remove(), fast ? 260 : 820);
    removeEventListener('keydown', skip, true); removeEventListener('pointerdown', skip, true); removeEventListener('wheel', skip, true);
  }
  addEventListener('keydown', skip, true); addEventListener('pointerdown', skip, true);
  addEventListener('wheel', skip, { capture: true, passive: true });

  const fontReady = Promise.race([document.fonts.load(`16px ${FONT}`), new Promise(r => setTimeout(r, 1000))]);
  fontReady.then(() => { if (!done) start(); }, () => { if (!done) start(); });

  function start() {
    const P = PASSAGES[Math.floor(Math.random() * PASSAGES.length)];
    const fs = Math.max(11, Math.min(16, W / 62));
    g.font = `${fs}px ${FONT}`;
    const cw = g.measureText('M').width, lh = fs * 1.45;
    const cols = Math.max(22, Math.min(48, Math.floor((W - 48) / cw)));
    const rows = Math.max(8, Math.min(18, Math.floor(H * .4 / lh)));

    // wrap the passage again and again until the block is full
    const words = P.text.split(/\s+/), lines = [];
    for (let line = '', i = 0; lines.length < rows; i++) {
      const w = words[i % words.length];
      if (!line) line = w; else if (line.length + 1 + w.length <= cols) line += ' ' + w; else { lines.push(justify(line)); line = w; }
    }
    // justified like the poster: the missing columns go into the gaps between words, round-robin
    function justify(line) {
      const ws = line.split(' '); if (ws.length < 2) return line;
      const gaps = Array(ws.length - 1).fill(1);
      for (let extra = cols - line.length, i = 0; extra > 0; extra--, i++) gaps[i % gaps.length]++;
      return ws.map((w, i) => w + (i < gaps.length ? ' '.repeat(gaps[i]) : '')).join('');
    }
    const bx = (W - cols * cw) / 2, by = Math.max(70, H * .11) + lh, cx = W / 2, holeY = by + rows * lh - lh * .3;

    // every letter is a particle. Fall delay: the crater opens in the middle and widens toward
    // the top (the V of the poster); the outer bottom corners go last.
    const half = (cols - 1) / 2, parts = [];
    lines.forEach((line, r) => [...line].forEach((ch, c) => {
      if (ch === ' ') return;
      parts.push({ ch, x0: bx + c * cw, y0: by + r * lh, state: 0,
        delay: .45 + 2.5 * Math.abs(c - half) / half + .55 * r / rows + Math.random() * .08,
        spin: (Math.random() - .5) * 7, a: 0 });
    }));

    // the pile: a heightmap of columns; a landing letter rolls toward any lower neighbour (sand),
    // which keeps the slope around 35°, a mound rather than a spike
    const cellW = cw * .95, cellH = lh * .3, base = H - 34, heights = new Float32Array(Math.ceil(W / cellW) + 2);
    const center = Math.round(cx / cellW);
    function land() {
      let c = center + Math.round((Math.random() - .5) * 2);
      for (let k = 0; k < 400; k++) {
        const h = heights[c], L = heights[c - 1] <= h - 1, R = heights[c + 1] <= h - 1;
        if (L && R) c += Math.random() < .5 ? -1 : 1; else if (L) c--; else if (R) c++; else break;
      }
      const y = base - heights[c] * cellH; heights[c]++;
      return [c * cellW + (Math.random() - .5) * cw * .4, y];
    }

    const G = 2600, t0 = performance.now(), name = document.title, total = parts.length;
    let fallen = 0, resting = 0, restAt = 0;
    const ease = k => k * k;

    function frame(now) {
      if (!cv.isConnected) return;
      const t = (now - t0) / 1000;
      g.clearRect(0, 0, W, H);
      g.textBaseline = 'alphabetic';

      // header, like the poster: the work spaced in capitals, the author below
      g.fillStyle = FAINT; g.textAlign = 'center';
      g.font = `${fs * .82}px ${FONT}`; if ('letterSpacing' in g) g.letterSpacing = `${fs * .35}px`;
      g.fillText(P.work.toUpperCase(), cx, by - lh * 2.1);
      g.font = `italic ${fs * .78}px ${FONT}`; if ('letterSpacing' in g) g.letterSpacing = '0px';
      g.fillText(P.author.toLowerCase(), cx, by - lh * 1.15);

      // the name rises in the space the letters leave
      const share = fallen / total, k = Math.min(1, Math.max(0, (share - .15) / .6));
      if (k > 0) {
        g.globalAlpha = k * k * (3 - 2 * k);
        const ns = Math.min(W / 9, fs * 4.2);
        g.fillStyle = INK; g.font = `${ns}px ${FONT}`;
        if ('letterSpacing' in g) g.letterSpacing = `${ns * .12}px`;
        g.fillText(name, cx + ns * .06, by + rows * lh * .55);
        if ('letterSpacing' in g) g.letterSpacing = '0px';
        g.globalAlpha = 1;
      }

      g.font = `${fs}px ${FONT}`; g.textAlign = 'left'; g.fillStyle = INK;
      for (const p of parts) {
        let x = p.x0, y = p.y0;
        if (p.state === 0 && t >= p.delay) {
          p.state = 1; p.t1 = p.delay; p.slide = .3 + Math.hypot(cx - p.x0, holeY - p.y0) / 1100; fallen++;
          p.cx1 = p.x0 + (cx - p.x0) * .55; p.cy1 = p.y0 + (holeY - p.y0) * .75;
        }
        if (p.state === 1) { // slide down the crater wall toward the opening
          const u = Math.min(1, (t - p.t1) / p.slide), e = ease(u), m = 1 - e;
          x = m * m * p.x0 + 2 * m * e * p.cx1 + e * e * cx; y = m * m * p.y0 + 2 * m * e * p.cy1 + e * e * holeY;
          p.a = p.spin * (t - p.t1) * .4;
          if (u >= 1) { p.state = 2; p.t2 = t; [p.tx, p.ty] = land(); p.fall = Math.sqrt(2 * Math.max(1, p.ty - holeY) / G); p.jx = (Math.random() - .5) * 3; }
        }
        if (p.state === 2) { // the stream: gravity, stays narrow, spreads only near the pile
          const u = Math.min(1, (t - p.t2) / p.fall);
          y = holeY + (p.ty - holeY) * u * u; x = cx + p.jx + (p.tx - cx - p.jx) * u * u * u;
          p.a += p.spin * .016;
          if (u >= 1) { p.state = 3; p.a = (Math.random() - .5) * 2.4; if (++resting === total) restAt = t; }
        }
        if (p.state === 3) { x = p.tx; y = p.ty; }
        if (p.state === 0) { g.fillText(p.ch, x, y); continue; }
        g.save(); g.translate(x + cw / 2, y - fs * .35); g.rotate(p.a); g.fillText(p.ch, -cw / 2, fs * .35); g.restore();
      }

      if (restAt && t > restAt + .9) finish(false);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
})();
