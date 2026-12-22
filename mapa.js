/* Mundo 2D ilustrado. Coordenadas referentes à arte de 1536 × 1024. */
(() => {
  'use strict';
  const W = 1536, H = 1024;
  const SITES = {
    school: { label: [970, 106], box: [595, 25, 1330, 265], node: 'school' },
    home: { label: [165, 400], box: [24, 355, 285, 590], node: 'home' },
    ubs: { label: [466, 391], box: [351, 340, 594, 595], node: 'ubs' },
    caps: { label: [780, 365], box: [650, 322, 952, 596], node: 'caps' },
    hospital: { label: [1241, 320], box: [1006, 267, 1520, 598], node: 'hospital' },
    pharmacy: { label: [279, 702], box: [150, 668, 398, 882], node: 'pharmacy' },
    regulation: { label: [955, 657], box: [776, 605, 1155, 884], node: 'regulation' },
    samu: { label: [1365, 681], box: [1198, 623, 1515, 881], node: 'samu' }
  };
  // Eixos de circulação desenhados sobre as ruas visíveis na ilustração.
  // Cada conexão corresponde a um trecho de rua, sem atravessar os prédios.
  const N = {
    tL: [332, 296], tMid: [360, 296], tC: [619, 296], school: [944, 296], tR: [966, 297],
    vL: [331, 419], vC: [618, 451], vR: [952, 422],
    home: [166, 606], mL: [315, 606], mBL: [397, 606], ubs: [468, 606], mC: [616, 606], mBC: [735, 606], caps: [781, 606], mR: [995, 606], mBR: [1157, 606], hospital: [1253, 606],
    bVL: [432, 770], bVC: [744, 769], bVR: [1174, 770],
    pharmacy: [276, 912], bL: [414, 912], bC: [744, 912], regulation: [958, 912], bR: [1195, 912], samu: [1392, 912]
  };
  // Portas de chegada nas calçadas. O jogador sai da rua para o acesso do serviço.
  const DOCKS = {
    home: [166, 585], ubs: [468, 578], caps: [781, 586], hospital: [1253, 589],
    school: [944, 273], pharmacy: [276, 871], regulation: [958, 875], samu: [1392, 879]
  };
  // Trajetos ambientais ao longo das calçadas, sem depender do usuário.
  const PEDESTRIANS = [
    { kind: 0, from: [670, 272], to: [902, 272], speed: 21, phase: .08, scale: 50 },
    { kind: 1, from: [365, 584], to: [568, 584], speed: 24, phase: .58, scale: 54 },
    { kind: 2, from: [667, 585], to: [916, 585], speed: 17, phase: .25, scale: 48 },
    { kind: 0, from: [1111, 588], to: [1312, 588], speed: 23, phase: .78, scale: 52 },
    { kind: 1, from: [113, 871], to: [372, 871], speed: 22, phase: .33, scale: 53 },
    { kind: 2, from: [488, 872], to: [686, 872], speed: 17, phase: .68, scale: 47 },
    { kind: 0, from: [806, 874], to: [1117, 874], speed: 24, phase: .44, scale: 51 },
    { kind: 1, from: [1242, 878], to: [1491, 878], speed: 20, phase: .92, scale: 53 }
  ];
  const groups = [
    ['tL', 'tMid', 'tC', 'school', 'tR'],
    ['tL', 'vL', 'mL'], ['tC', 'vC', 'mC'], ['tR', 'vR', 'mR'],
    ['home', 'mL', 'mBL', 'ubs', 'mC', 'mBC', 'caps', 'mR', 'mBR', 'hospital'],
    ['mBL', 'bVL', 'bL'], ['mBC', 'bVC', 'bC'], ['mBR', 'bVR', 'bR'],
    ['pharmacy', 'bL', 'bC', 'regulation', 'bR', 'samu']
  ];
  const adj = {}; for (const n of Object.keys(N)) adj[n] = [];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  for (const row of groups) for (let i = 1; i < row.length; i++) { let a = row[i - 1], b = row[i], d = dist(N[a], N[b]); adj[a].push([b, d]); adj[b].push([a, d]) }
  function route(from, to) { if (!SITES[from] || !SITES[to]) throw Error('Local inválido'); const start = SITES[from].node, goal = SITES[to].node, score = { [start]: 0 }, prev = {}, open = new Set(Object.keys(N)); while (open.size) { let a = [...open].sort((x, y) => (score[x] ?? Infinity) - (score[y] ?? Infinity))[0]; if (!Number.isFinite(score[a])) break; open.delete(a); if (a === goal) break; for (const [b, cost] of adj[a]) { if (open.has(b) && (score[b] ?? Infinity) > score[a] + cost) { score[b] = score[a] + cost; prev[b] = a } } } if (!Number.isFinite(score[goal])) throw Error('Caminho indisponível'); let nodes = [goal]; while (nodes[0] !== start) nodes.unshift(prev[nodes[0]]); return nodes.map(n => N[n].slice()) }
  function pathMeasure(path) { let distances = [0]; for (let i = 1; i < path.length; i++)distances.push(distances[i - 1] + dist(path[i - 1], path[i])); return { distances, total: distances.at(-1) } }
  function pointAt(path, measure, len) { if (path.length === 1) return path[0].slice(); let i = 1; while (i < measure.distances.length - 1 && measure.distances[i] < len) i++; const a = path[i - 1], b = path[i], d = measure.distances[i] - measure.distances[i - 1], t = d ? (len - measure.distances[i - 1]) / d : 0; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] }
  // Arredonda o traçado e a trajetória do personagem usando o mesmo conjunto de
  // pontos. O recuo é limitado para não cortar as esquinas dos quarteirões.
  function smoothRoute(raw, radius = 15) {
    const path = raw.filter((p, i) => !i || dist(raw[i - 1], p) > .01);
    if (path.length < 3) return path.map(p => p.slice());
    const result = [path[0].slice()];
    for (let i = 1; i < path.length - 1; i++) {
      const a = path[i - 1], b = path[i], c = path[i + 1], ab = dist(a, b), bc = dist(b, c);
      const u = [(b[0] - a[0]) / ab, (b[1] - a[1]) / ab], v = [(c[0] - b[0]) / bc, (c[1] - b[1]) / bc];
      const dot = u[0] * v[0] + u[1] * v[1];
      if (dot > .998 || dot < -.95) { result.push(b.slice()); continue }
      const r = Math.min(radius, ab * .36, bc * .36);
      const before = [b[0] - u[0] * r, b[1] - u[1] * r], after = [b[0] + v[0] * r, b[1] + v[1] * r];
      result.push(before);
      for (let j = 1; j <= 8; j++) {
        const t = j / 8, k = 1 - t;
        result.push([k * k * before[0] + 2 * k * t * b[0] + t * t * after[0], k * k * before[1] + 2 * k * t * b[1] + t * t * after[1]]);
      }
    }
    result.push(path.at(-1).slice()); return result;
  }
  function travelRoute(from, to) {
    const streets = route(from, to);
    if (from === to) return [DOCKS[from].slice()];
    return smoothRoute([DOCKS[from], ...streets, DOCKS[to]]);
  }
  function routeSegment(path, measure, start, end) {
    start = Math.max(0, Math.min(measure.total, start)); end = Math.max(start, Math.min(measure.total, end));
    const out = [pointAt(path, measure, start)];
    for (let i = 1; i < path.length - 1; i++)if (measure.distances[i] > start && measure.distances[i] < end) out.push(path[i]);
    if (end > start) out.push(pointAt(path, measure, end));
    return out;
  }
  function pedestrianState(p, seconds) {
    const length = dist(p.from, p.to), travel = length / p.speed, rest = 1.5, cycle = 2 * (travel + rest);
    const t = ((seconds + p.phase * cycle) % cycle + cycle) % cycle;
    const reverse = t >= travel + rest, q = reverse ? t - travel - rest : t;
    const moving = q < travel, f = Math.min(1, q / travel), progress = reverse ? 1 - f : f;
    return {
      x: p.from[0] + (p.to[0] - p.from[0]) * progress, y: p.from[1] + (p.to[1] - p.from[1]) * progress,
      reverse, moving
    };
  }
  function attach(viewport, places, { start = 'home', role = 'citizen', allowHome = false, onSelect = () => { }, onPosition = () => { } } = {}) {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false; let current = start, position = DOCKS[start].slice(), busy = false, locked = false, disposed = false, frame = 0, level = 1, follows = true, base = 1080, zoomWidth = 1080, drag = null, dragging = false, selected = null, pedFrame = 0;
    viewport.innerHTML = '<div class="world-map" id="world-map"><img class="city-img" src="assets/cidade.webp" alt="Cidade virtual ilustrada com unidades de saúde, hospital, escola e residências" draggable="false"><canvas class="route-canvas" width="' + W + '" height="' + H + '" aria-hidden="true"></canvas><div class="ambient-layer" aria-hidden="true"><span class="river-shimmer"></span><span class="bird bird-a"></span><span class="bird bird-b"></span><span class="traffic red-car car-a"></span><span class="traffic blue-car car-b"></span><span class="traffic ambulance car-c"></span><span class="traffic blue-car car-d"></span><div class="pedestrian-layer">' + PEDESTRIANS.map((p, i) => '<span class="pedestrian" style="--npc-row:' + (p.kind * 50) + '%;--npc-height:' + (p.scale / H * 100) + '%;--npc-delay:' + (-i * .16) + 's"><span class="pedestrian-sprite"></span></span>').join('') + '</div></div><div class="avatar-map" aria-label="Personagem"><span class="avatar-sprite ' + (role === 'agent' ? 'agent' : 'citizen') + '" aria-hidden="true"></span></div>' + places.map(p => { const s = SITES[p.id]; return '<button class="map-pin ' + (p.id === 'home' ? 'home-pin' : '') + '" data-site="' + p.id + '" style="left:' + s.label[0] / W * 100 + '%;top:' + s.label[1] / H * 100 + '%" title="' + p.name + '" aria-label="' + p.name + '" ' + (p.id === 'home' && !allowHome ? 'disabled' : '') + '><span class="pin-dot" aria-hidden="true"></span>' + p.name + '</button>' }).join('') + '</div>';
    const world = viewport.querySelector('.world-map'), canvas = viewport.querySelector('.route-canvas'), ctx = canvas.getContext('2d'), avatar = viewport.querySelector('.avatar-map'), pins = [...viewport.querySelectorAll('.map-pin')], pedNodes = [...viewport.querySelectorAll('.pedestrian')];
    const initialTime = performance.now(); let lastPedPaint = -Infinity;
    function animatePedestrians(now) {
      if (disposed) return;
      if (now - lastPedPaint >= 33) {
        const seconds = reduced ? 0 : (now - initialTime) / 1000;
        PEDESTRIANS.forEach((ped, i) => { const q = pedestrianState(ped, seconds), el = pedNodes[i]; if (!el) return; el.style.left = q.x / W * 100 + '%'; el.style.top = q.y / H * 100 + '%'; el.classList.toggle('facing-left', q.reverse); el.classList.toggle('walking', q.moving && !reduced) });
        lastPedPaint = now;
      }
      if (!reduced) pedFrame = requestAnimationFrame(animatePedestrians);
    }
    function paintAvatar() { avatar.style.left = position[0] / W * 100 + '%'; avatar.style.top = position[1] / H * 100 + '%'; onPosition(position.slice()) }
    function center(pos = position) { if (disposed || level === 0) return; viewport.scrollLeft = Math.max(0, pos[0] / W * world.clientWidth - viewport.clientWidth / 2); viewport.scrollTop = Math.max(0, pos[1] / H * world.clientHeight - viewport.clientHeight * .55) }
    function widthFor(l) { let vw = viewport.clientWidth || 390, vh = viewport.clientHeight || 400; const tablet = window.matchMedia?.("(min-width:600px) and (max-width:1199px), (min-width:1200px) and (max-width:1400px) and (pointer:coarse)")?.matches ?? false; base = Math.max(tablet ? 1240 : 1080, Math.round(vw * (tablet ? 1.18 : 1.12)), Math.round(vh * 1.45)); return l === 0 ? Math.min(vw, vh * W / H) : base * (1 + (l - 1) * .32) }
    function setZoom(next, focus = false) { if (disposed) return; const oldW = world.clientWidth || zoomWidth, oldH = world.clientHeight || oldW * H / W, relative = [(viewport.scrollLeft + viewport.clientWidth / 2 - world.offsetLeft) / oldW, (viewport.scrollTop + viewport.clientHeight / 2 - world.offsetTop) / oldH]; level = Math.max(0, Math.min(3, next)); zoomWidth = Math.round(widthFor(level)); world.style.width = zoomWidth + 'px'; world.style.marginLeft = Math.max(0, (viewport.clientWidth - zoomWidth) / 2) + 'px'; world.style.marginTop = Math.max(0, (viewport.clientHeight - zoomWidth * H / W) / 2) + 'px'; world.classList.toggle('overview-small', level === 0 && zoomWidth < 660); const tablet = window.matchMedia?.("(min-width:600px) and (max-width:1199px), (min-width:1200px) and (max-width:1400px) and (pointer:coarse)")?.matches ?? false; const size = Math.max(22, Math.min(tablet ? 125 : 92, zoomWidth * (tablet ? .075 : .059))); avatar.style.height = size + 'px'; avatar.style.width = (size * .75) + 'px'; if (level === 0) { viewport.scrollLeft = 0; viewport.scrollTop = 0 } else if (focus) { center() } else { viewport.scrollLeft = Math.max(0, relative[0] * world.clientWidth - viewport.clientWidth / 2); viewport.scrollTop = Math.max(0, relative[1] * world.clientHeight - viewport.clientHeight / 2) } }
    function highlight(site) { selected = site; pins.forEach(p => p.classList.toggle('selected', p.dataset.site === site)) }
    // Traço de navegação: contorno suave, trecho caminhado discreto, trecho
    // futuro dourado, setas orientadas e alvo de chegada. Tudo no mesmo canvas.
    function drawPath(path, measure, covered = 0, elapsed = 0, arrived = false) {
      if (!ctx) return;
      ctx.clearRect(0, 0, W, H);
      const total = measure.total, goal = path.at(-1);
      function line(points, color, width) {
        if (points.length < 2) return;
        ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
        ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
      }
      if (total > 0) {
        const passed = routeSegment(path, measure, 0, covered), ahead = routeSegment(path, measure, covered, total);
        if (covered > 0) {
          line(passed, arrived ? 'rgba(8,43,77,.22)' : 'rgba(9,42,80,.46)', 11);
          line(passed, arrived ? 'rgba(159,217,237,.40)' : 'rgba(149,223,245,.82)', 4);
        }
        if (covered < total) {
          line(ahead, 'rgba(4,27,58,.28)', 18);
          line(ahead, 'rgba(14,66,111,.92)', 13);
          line(ahead, '#ffc63a', 7.5);
          line(ahead, '#ffe79a', 2);
          // Setas curtas, espaçamento constante; seguem a tangente da curva.
          const step = 54, phase = reduced ? 0 : (elapsed * .024) % step;
          for (let d = covered + 24 + phase; d < total - 20; d += step) {
            const p = pointAt(path, measure, d), a = pointAt(path, measure, Math.max(0, d - 4)), b = pointAt(path, measure, Math.min(total, d + 4));
            const angle = Math.atan2(b[1] - a[1], b[0] - a[0]), ux = Math.cos(angle), uy = Math.sin(angle), nx = -uy, ny = ux;
            const tip = [p[0] + 6 * ux, p[1] + 6 * uy], back = [p[0] - 5 * ux, p[1] - 5 * uy];
            const arrow = [[back[0] + 6 * nx, back[1] + 6 * ny], tip, [back[0] - 6 * nx, back[1] - 6 * ny]];
            line(arrow, '#15497f', 5.7); line(arrow, '#fff7d1', 2.9);
          }
        }
        if (covered < 14) {
          const [x, y] = path[0]; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fillStyle = '#d8f1ff'; ctx.fill();
          ctx.strokeStyle = '#0f447c'; ctx.lineWidth = 2; ctx.stroke();
        }
      }
      // Marcador de chegada no chão, em vez de uma trilha interrompida na rua.
      const pulse = reduced || arrived ? 0 : (Math.sin(elapsed / 220) + 1) / 2;
      if (!arrived) {
        ctx.beginPath(); ctx.ellipse(goal[0], goal[1], 17 + pulse * 6, 8 + pulse * 3, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,212,74,.20)'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,235,145,' + (.85 - pulse * .28) + ')'; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.beginPath(); ctx.ellipse(goal[0], goal[1], 12, 6, 0, 0, Math.PI * 2);
      ctx.fillStyle = arrived ? 'rgba(23,107,150,.28)' : 'rgba(12,53,94,.58)'; ctx.fill();
      ctx.strokeStyle = arrived ? '#b9efff' : '#ffdd6a'; ctx.lineWidth = 2.5; ctx.stroke();
    }
    function choose(id) { if (disposed || busy || locked || (!allowHome && id === 'home') || !SITES[id]) return; onSelect(id) }
    function onClick(e) { if (dragging) { e.preventDefault(); e.stopImmediatePropagation(); dragging = false; return } const pin = e.target.closest?.('[data-site]'); if (pin) { choose(pin.dataset.site); return } const r = world.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height; const hit = Object.entries(SITES).find(([id, s]) => (allowHome || id !== 'home') && x >= s.box[0] && x <= s.box[2] && y >= s.box[1] && y <= s.box[3]); if (hit) choose(hit[0]) }
    function down(e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, left: viewport.scrollLeft, top: viewport.scrollTop }; dragging = false }
    function move(e) { if (!drag) return; if (!e.buttons) { drag = null; viewport.classList.remove('dragging'); return } const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 7) { dragging = true; follows = false; viewport.classList.add('dragging'); viewport.scrollLeft = drag.left - dx; viewport.scrollTop = drag.top - dy; e.preventDefault() } }
    function up() { drag = null; viewport.classList.remove('dragging') }
    function cancelFollow() { if (!busy) follows = false }
    world.addEventListener('click', onClick); viewport.addEventListener('pointerdown', down); viewport.addEventListener('pointermove', move); viewport.addEventListener('pointerup', up); viewport.addEventListener('pointerleave', up); viewport.addEventListener('touchstart', cancelFollow, { passive: true }); viewport.addEventListener('wheel', cancelFollow, { passive: true });
    function resize() { setZoom(level, true) } window.addEventListener('resize', resize);
    paintAvatar(); setZoom(1, true); animatePedestrians(initialTime);
    return {
      select: choose,
      move(id, done) {
        if (disposed || busy || locked || !SITES[id]) return; busy = true; follows = true; highlight(id); pins.forEach(p => p.disabled = true); const path = travelRoute(current, id), measure = pathMeasure(path); drawPath(path, measure); avatar.classList.add('walking'); const when = performance.now(), duration = reduced ? 200 : Math.max(700, Math.min(7000, measure.total * 4.4)); let lastPaint = 0;
        if (level === 0) setZoom(1, true); function tick(now) { if (disposed) return; const t = Math.max(0, Math.min(1, (now - when) / duration)); const next = pointAt(path, measure, measure.total * t); if (Math.abs(next[0] - position[0]) > .25) avatar.classList.toggle('facing-left', next[0] < position[0]); position = next; paintAvatar(); if (follows) center(); if (!reduced && now - lastPaint > 42) { drawPath(path, measure, measure.total * t, now - when); lastPaint = now; } if (t < 1) frame = requestAnimationFrame(tick); else { current = id; busy = false; avatar.classList.remove('walking'); drawPath(path, measure, measure.total, 0, true); pins.forEach(p => p.disabled = (!allowHome && p.dataset.site === 'home') || locked); done?.() } } frame = requestAnimationFrame(tick)
      },
      lock() { locked = true; pins.forEach(p => p.disabled = true) },
      zoom(delta) { setZoom(level + delta, true) }, overview() { setZoom(0) }, focus() { setZoom(Math.max(1, level), true); follows = true }, getPosition() { return position.slice() },
      dispose() { disposed = true; cancelAnimationFrame(frame); cancelAnimationFrame(pedFrame); window.removeEventListener('resize', resize); world.removeEventListener('click', onClick); viewport.removeEventListener('pointerdown', down); viewport.removeEventListener('pointermove', move); viewport.removeEventListener('pointerup', up); viewport.removeEventListener('pointerleave', up); viewport.removeEventListener('touchstart', cancelFollow); viewport.removeEventListener('wheel', cancelFollow) }
    }
  }
  window.MapGame = { attach, route, travelRoute, smoothRoute, routeSegment, pathMeasure, pointAt, pedestrianState, SITES, N, DOCKS, PEDESTRIANS };
})();
