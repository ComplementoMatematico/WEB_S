/* =====================================================================
   KPOP.JS · animaciones y juegos de las presentaciones de Sofía
   ---------------------------------------------------------------------
   Se usa con  <div data-w="nombre" …></div>  dentro de una diapositiva.
   Las animaciones paso a paso avanzan con → y retroceden con ← igual que
   el resto de la presentación (cada paso es un "fragment" invisible).

   columna    data-op="+|-|x"  data-a  data-b          suma, resta y multiplicación en columna
   division   data-a  data-b                           división con galera
   recta      data-ini  data-saltos="+30,+8"           saltos en la recta numérica
   matriz     data-f  data-c  data-corte               multiplicación como filas y columnas
   reparto    data-total  data-grupos                  división como reparto
   barras     JSON [{b:[{n,d,on,on2,r}],m}]            fracciones
   cien       JSON [{n,n2,m}]                          centésimas
   balanza    JSON [{i:["x",7],d:[15],m}]              ecuaciones
   patron     data-tipo  data-n                        figuras que crecen
   rect       data-modo  data-a  data-b  data-u        perímetro, área y triángulo
   volumen    data-l  data-a  data-h                   cubos por capas
   grafico    JSON {tipo,cat,val,val2,max,paso,…}      barras, líneas y circular
   reto       data-seg="120"                           desafío con anillo de tiempo
   test       JSON {modo:"test|ticket",q:[{p,o,c,e}]}  test y ticket de salida
   flash · memo · puzzle · ia · check                  juegos y taller con IA
   Fracciones dentro de los textos JSON: [3/4]
   ===================================================================== */
(function () {
  'use strict';
  const $ = (s, e) => (e || document).querySelector(s), $$ = (s, e) => Array.from((e || document).querySelectorAll(s));
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const fmt = s => String(s).replace(/\[([\w?]+)\/([\w?]+)\]/g, '<span class="fr"><i>$1</i><i>$2</i></span>');
  const miles = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const mezcla = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const json = w => { const s = $('script[type="application/json"]', w); const d = JSON.parse(s.textContent); s.remove(); return d; };
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const CLAVE = 'kp-' + location.pathname.split('/').pop();

  /* ── Lumi, la mascota: un lightstick con forma de corazón ── */
  const LUMI = '<svg viewBox="0 0 200 270" aria-hidden="true"><defs><radialGradient id="lg" cx="50%" cy="38%" r="65%"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#ff7ac0"/><stop offset="1" stop-color="#ff2e93"/></radialGradient></defs>' +
    '<rect x="82" y="150" width="36" height="104" rx="14" fill="#1a0b14" stroke="#ff7ac0" stroke-width="5"/><rect x="76" y="142" width="48" height="20" rx="8" fill="#ff2e93"/><circle cx="100" cy="196" r="7" fill="#ffd95a"/>' +
    '<path d="M100 150C40 112 20 82 30 50 40 20 82 18 100 50 118 18 160 20 170 50 180 82 160 112 100 150Z" fill="url(#lg)" stroke="#c4126a" stroke-width="6" style="filter:drop-shadow(0 0 16px #ff2e93)"/>' +
    '<g fill="#2a0717"><ellipse cx="76" cy="76" rx="8" ry="11"/><ellipse cx="124" cy="76" rx="8" ry="11"/></g><g fill="#fff"><circle cx="79" cy="72" r="3.5"/><circle cx="127" cy="72" r="3.5"/></g>' +
    '<path d="M84 98Q100 116 116 98" fill="none" stroke="#2a0717" stroke-width="6" stroke-linecap="round"/><g fill="#ff2e93" opacity=".6"><circle cx="60" cy="94" r="8"/><circle cx="140" cy="94" r="8"/></g></svg>';

  /* ── pasos: cada uno es un fragmento invisible del motor ── */
  function pasos(w, n, pintar) {
    const fr = []; for (let i = 0; i < n; i++) { const f = el('i', 'fragment kp-paso'); w.appendChild(f); fr.push(f); }
    let antes = -1; const ver = f => { const k = fr.filter(x => x.classList.contains('visible')).length; if (k !== antes || f) { const p = antes; antes = k; pintar(k, f ? -1 : p); } };
    fr.forEach(f => new MutationObserver(() => ver()).observe(f, { attributes: true, attributeFilter: ['class'] }));
    w.alEntrar = () => ver(true); ver(true);
  }

  /* ── confeti y estrellas ── */
  function confeti(n) {
    if (quieto) return; const st = $('#stage');
    for (let i = 0; i < (n || 34); i++) { const c = el('span', 'kp-conf', ['♥', '★', '♪', '✦'][i % 4]); c.style.cssText = 'left:' + (30 + Math.random() * 40) + '%;color:' + ['#e0177d', '#f0a81c', '#8f6be0', '#2aa7c9'][i % 4] + ';--x:' + (Math.random() * 1100 - 550) + 'px;--y:' + (Math.random() * 640 - 340) + 'px;--r:' + (Math.random() * 720 - 360) + 'deg'; st.appendChild(c); setTimeout(() => c.remove(), 1750); }
  }
  let ganadas = {}; try { ganadas = JSON.parse(localStorage.getItem(CLAVE) || '{}'); } catch (e) { }
  function marca(pop) { const n = Object.values(ganadas).reduce((a, b) => a + b, 0); let m = $('.kp-marca'); if (!m) { m = el('div', 'kp-marca'); m.title = 'Estrellas de hoy (doble clic: volver a cero)'; m.ondblclick = () => { ganadas = {}; try { localStorage.removeItem(CLAVE); } catch (e) { } marca(); }; $('#stage').appendChild(m); }
    m.textContent = '★ ' + n; m.classList.toggle('on', n > 0); if (pop) { m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop'); } }
  function estrella(id, n) { ganadas[id] = n; try { localStorage.setItem(CLAVE, JSON.stringify(ganadas)); } catch (e) { } marca(true); }
  function campana() { try { const A = new (window.AudioContext || window.webkitAudioContext)(); [659, 784, 988, 1319].forEach((f, i) => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(.0001, A.currentTime + i * .13); g.gain.exponentialRampToValueAtTime(.2, A.currentTime + i * .13 + .02); g.gain.exponentialRampToValueAtTime(.0001, A.currentTime + i * .13 + .42); o.connect(g).connect(A.destination); o.start(A.currentTime + i * .13); o.stop(A.currentTime + i * .13 + .45); }); } catch (e) { } }

  const W = {};
  const LUG = ['unidades', 'decenas', 'centenas', 'unidades de mil', 'decenas de mil', 'centenas de mil'], DEC = ['décimas', 'centésimas', 'milésimas'];
  const May = s => s[0].toUpperCase() + s.slice(1);

  /* ── suma, resta y multiplicación en columna ── */
  W.columna = w => {
    w.classList.add('k-col');
    const op = w.dataset.op, da = w.dataset.a, db = w.dataset.b, dec = s => (s.split(',')[1] || '').length;
    const cua = [];                                   // cuadros: {l:llevadas, a, b, p:parciales, r, foco, m}
    let N, nd;
    const lug = i => { const k = N - 1 - i - nd; return k >= 0 ? LUG[k] : DEC[-k - 1]; };
    const celdas = (arr, coma) => arr.map((x, i) => x == null || x === '' ? '' : x + (coma && i === N - 1 - coma ? ',' : ''));
    if (op !== 'x') {
      nd = Math.max(dec(da), dec(db));
      const lim = s => { const [e, d] = s.split(','); return e.replace(/ /g, '') + (d || '').padEnd(nd, '0'); };
      const A = lim(da), B = lim(db); N = Math.max(A.length, B.length) + (op === '+' ? 1 : 0);
      const min = nd + 1, pon = s => { const v = s.split('').map(Number), o = Array(N).fill(null); v.forEach((x, i) => o[N - v.length + i] = x); return o; };
      const a = pon(A), b = pon(B), l = Array(N).fill(''), r = Array(N).fill(''), t = a.slice(), tach = Array(N).fill(false);
      const foto = (foco, m) => cua.push({ l: l.slice(), a: celdas(a, nd), b: celdas(b, nd), r: celdas(r, nd), tach: tach.slice(), foco, m });
      foto(-1, nd ? 'Ordeno coma bajo coma' + (dec(da) !== dec(db) ? ' y completo con <strong>0</strong>.' : '.') : 'Ordeno unidades bajo unidades, decenas bajo decenas…');
      if (op === '+') {
        let c = 0;
        for (let i = N - 1; i >= 0; i--) {
          if (a[i] == null && b[i] == null && N - i > min) { if (c) { r[i] = c; foto(i, 'Bajo el <strong>' + c + '</strong> que llevaba.'); } break; }
          const x = a[i] || 0, y = b[i] || 0, s = x + y + c, sum = (a[i] == null ? [] : [x]).concat(b[i] == null ? [] : [y], c ? [c] : []).join(' + ');
          r[i] = s % 10; const lleva = s > 9;
          if (lleva) l[i - 1] = 1;
          foto(i, '<strong>' + May(lug(i)) + ':</strong> ' + sum + ' = ' + s + '. ' + (lleva ? 'Escribo ' + s % 10 + ' y llevo 1.' : 'Escribo ' + s + '.')); c = lleva ? 1 : 0;
        }
      } else {
        for (let i = N - 1; i >= 0; i--) {
          if (t[i] == null) break; const y = b[i] || 0; let m;
          if (t[i] < y) {
            let j = i - 1; while (t[j] === 0) j--;
            const orig = t[i];
            t[j]--; l[j] = t[j]; tach[j] = true; for (let k = j + 1; k < i; k++) { t[k] = 9; l[k] = 9; tach[k] = true; }
            t[i] += 10; l[i] = t[i]; tach[i] = true;
            m = 'A ' + orig + ' no le puedo quitar ' + y + '. ' + (j < i - 1 ? 'Como hay un <strong>0</strong>, canjeo desde las ' + lug(j) + '. ' : 'Canjeo una de las ' + lug(j) + ' por 10. ') + 'Queda ' + t[i] + ' − ' + y + ' = ' + (t[i] - y) + '.';
          } else m = t[i] + ' − ' + y + ' = ' + (t[i] - y) + '.';
          r[i] = t[i] - y; let foco = i;
          if (i === 0 && r[i] === 0 && N > min) { r[i] = ''; m += ' El 0 de adelante no se escribe.'; }
          foto(foco, '<strong>' + May(lug(i)) + ':</strong> ' + m);
        }
      }
    } else {
      nd = dec(da); const A = da.replace(/[ ,]/g, ''), B = db.replace(/ /g, ''), tot = Number(A) * Number(B); N = Math.max(String(tot).length, A.length, B.length); const nd0 = nd; nd = 0;
      const pon = (s, corr) => { const o = Array(N).fill(''), v = String(s).split(''); v.forEach((x, i) => { o[N - v.length + i - (corr || 0)] = x; }); return o; };
      const a = pon(A), b = pon(B), parc = []; let l = Array(N).fill('');
      const foto = (foco, m, r, coma) => cua.push({ l: l.slice(), a: celdas(a, nd0), b, p: parc.map(x => x.slice()), r: r ? celdas(r, coma) : null, foco, m });
      foto(-1, nd0 ? 'Multiplico <strong>como si no hubiera coma</strong> y al final la pongo.' : 'Escribo un factor bajo el otro.');
      B.split('').reverse().forEach((y, q) => {
        y = Number(y); const fila = Array(N).fill(''); parc.push(fila); l = Array(N).fill(''); let c = 0;
        for (let z = 0; z < q; z++) fila[N - 1 - z] = '0';
        for (let i = N - 1; i >= N - A.length; i--) {
          const s = y * Number(a[i]) + c, m = y + ' · ' + a[i] + (c ? ' = ' + y * Number(a[i]) + ', más ' + c + ' = ' + s : ' = ' + s) + '. '; const ult = i === N - A.length;
          if (ult) String(s).split('').reverse().forEach((d, k) => { fila[i - q - k] = d; }); else fila[i - q] = String(s % 10);
          const cc = ult ? 0 : Math.floor(s / 10); l = Array(N).fill(''); if (cc) l[i - 1] = cc;
          foto(i, (q && i === N - 1 ? 'Ahora multiplico por ' + y + ' <strong>decenas</strong>: parto con un 0. ' : '') + m + (ult ? 'Escribo ' + s + '.' : cc ? 'Escribo ' + s % 10 + ' y llevo ' + cc + '.' : 'Escribo ' + s + '.')); c = cc;
        }
      });
      l = Array(N).fill('');
      if (B.length > 1) foto(-1, 'Sumo los productos: <strong>' + da + ' · ' + db + ' = ' + miles(tot) + '</strong>.', pon(tot), 0);
      if (nd0) { const rr = pon(String(tot).padStart(nd0 + 1, '0')); foto(-1, 'Hay ' + nd0 + (nd0 > 1 ? ' cifras decimales' : ' cifra decimal') + ': pongo la <strong>coma</strong>.', rr, nd0); if (B.length === 1) cua[cua.length - 1].p = []; }
    }
    const g = el('div', 'kc-grid'), t = el('div', 'kc-txt'); w.append(g, t); g.style.gridTemplateColumns = 'auto repeat(' + N + ',auto)';
    pasos(w, cua.length - 1, (k, p) => {
      const c = cua[k], fila = (s, arr, cls) => '<span>' + s + '</span>' + arr.map((x, i) => '<span class="' + (cls ? cls(i) : '') + '">' + x + '</span>').join('');
      const nuevo = (campo, i) => k > 0 && c.foco >= 0 && p === k - 1 && (cua[k - 1][campo] || [])[i] !== (c[campo] || [])[i] ? ' cae' : '';
      let h = fila('', c.l, i => 'lleva' + (c.l[i] !== '' ? nuevo('l', i) : '')) + fila('', c.a, i => (i === c.foco ? 'foco ' : '') + (c.tach && c.tach[i] ? 'tach' : '')) + fila(op === 'x' ? '·' : op === '-' ? '−' : '+', c.b, i => op !== 'x' && i === c.foco ? 'foco' : '') + '<hr>';
      if (op === 'x') { (c.p || []).forEach((x, q) => { h += fila('', x, () => 'res'); }); if (c.r) h += ((c.p || []).length > 1 ? '<hr>' : '') + fila('', c.r, () => 'res cae'); if (!(c.p || []).length && !c.r) h += fila('', Array(N).fill('&nbsp;')); }
      else h += fila('', c.r.map(x => x === '' ? '&nbsp;' : x), i => 'res' + nuevo('r', i));
      g.innerHTML = h; t.innerHTML = '<div>' + c.m + '</div>';
    });
  };

  /* ── división ── */
  W.division = w => {
    w.classList.add('k-col');
    const D = w.dataset.a.replace(/ /g, ''), d = Number(w.dataset.b), pc = D.indexOf(','), dg = D.replace(',', '').split('').map(Number), n = dg.length, ent = pc < 0 ? n : pc;
    const cua = []; let q = '', filas = [], r = 0, i = 0;
    while (i < ent && r < d) { r = r * 10 + dg[i]; i++; if (r >= d) break; }
    i--;
    const foto = (foco, m) => cua.push({ q, filas: filas.map(x => ({ ...x })), foco, m });
    foto([0, i], 'Miro el <strong>' + r + '</strong>: es el primer grupo donde cabe el ' + d + '.');
    for (; i < n; i++) {
      if (i === ent) q += ',';
      const c = Math.floor(r / d), p = c * d, res = r - p; q += c;
      let m = '¿Cuántas veces cabe ' + d + ' en ' + r + '? <strong>' + c + '</strong>, porque ' + c + ' · ' + d + ' = ' + p + '. Quedan ' + r + ' − ' + p + ' = ' + res + '.';
      filas.push({ t: String(p), fin: i, menos: true });
      if (i < n - 1) { r = res * 10 + dg[i + 1]; filas.push({ t: (res ? String(res) : '0') + dg[i + 1], fin: i + 1 }); m += ' Bajo el ' + dg[i + 1] + (i + 1 === ent ? ' y pongo la <strong>coma</strong>' : '') + '.'; }
      else { r = res; filas.push({ t: String(res), fin: i, resto: true }); }
      foto([i, i], m);
    }
    foto(null, (r ? 'Cociente <strong>' + q + '</strong> y resto <strong>' + r + '</strong>.' : 'División exacta: <strong>' + q + '</strong>.') + '<br>Compruebo: ' + d + ' · ' + q + (r ? ' + ' + r : '') + ' = ' + w.dataset.a + ' ✓');
    const g = el('div', 'kc-grid'), t = el('div', 'kc-txt'); w.append(g, t); g.style.gridTemplateColumns = 'auto repeat(' + n + ',auto) auto';
    g.style.fontSize = 'calc(' + (n > 3 ? 21 : 25) + 'px*var(--scale))';
    pasos(w, cua.length - 1, k => {
      const c = cua[k]; let h = '<span></span>' + dg.map((x, j) => '<span class="' + (c.foco && j >= c.foco[0] && j <= c.foco[1] ? 'foco' : '') + '">' + x + (j === pc - 1 ? ',' : '') + '</span>').join('') + '<span style="text-align:left;white-space:pre"> : ' + d + ' = <b class="res">' + (c.q || '') + '</b></span>';
      c.filas.forEach((f, z) => { const cs = Array(n).fill(''); f.t.split('').forEach((x, j) => { cs[f.fin - f.t.length + 1 + j] = x; }); h += '<span>' + (f.menos ? '−' : '') + '</span>' + cs.map(x => '<span class="' + (x === '' ? '' : (f.resto ? 'res ' : '') + (z >= c.filas.length - 2 ? 'cae' : '')) + '"' + (f.menos && x !== '' ? ' style="border-bottom:3px solid var(--rosa);border-radius:0"' : '') + '>' + x + '</span>').join('') + '<span></span>'; });
      g.innerHTML = h; t.innerHTML = '<div>' + c.m + '</div>';
    });
  };

  /* ── recta numérica con saltos ── */
  W.recta = w => {
    const ini = Number(w.dataset.ini), sal = w.dataset.saltos.split(',').map(Number), pt = [ini]; sal.forEach(s => pt.push(pt[pt.length - 1] + s));
    const mn = Math.min(...pt), mx = Math.max(...pt), pad = (mx - mn) * .09, X = v => 40 + (v - mn + pad) / (mx - mn + 2 * pad) * 1020;
    const s = el('div'), m = el('p', 'kmsg'); w.append(s, m);
    pasos(w, sal.length, (k, p) => {
      let h = '<svg viewBox="0 0 1100 235"><line x1="20" y1="175" x2="1080" y2="175" stroke="#24101a" stroke-width="5" stroke-linecap="round"/>';
      for (let j = 0; j < k; j++) { const a = X(pt[j]), b = X(pt[j + 1]), al = Math.min(118, 45 + Math.abs(b - a) * .22), c = j % 2 ? '#7a4fd0' : '#e0177d';
        h += '<path pathLength="1" class="' + (j === k - 1 && p !== k + 1 ? 'traza' : '') + '" d="M' + a + ' 170Q' + (a + b) / 2 + ' ' + (170 - 1.75 * al) + ' ' + b + ' 170" fill="none" stroke="' + c + '" stroke-width="7" stroke-linecap="round"/><text x="' + (a + b) / 2 + '" y="' + (150 - al * .82 - 8) + '" text-anchor="middle" font-size="33" font-weight="800" fill="' + c + '">' + (sal[j] > 0 ? '+' : '−') + Math.abs(sal[j]) + '</text>'; }
      for (let j = 0; j <= k; j++) h += '<circle cx="' + X(pt[j]) + '" cy="175" r="12" fill="' + (j === k ? '#f0a81c' : '#e0177d') + '" class="aparece"/><text x="' + X(pt[j]) + '" y="224" text-anchor="middle" font-size="35" font-weight="800" fill="' + (j === k ? '#a35200' : '#24101a') + '">' + miles(pt[j]) + '</text>';
      s.innerHTML = h + '</svg>'; m.innerHTML = k ? miles(pt[k - 1]) + (sal[k - 1] > 0 ? ' + ' : ' − ') + Math.abs(sal[k - 1]) + ' = <strong>' + miles(pt[k]) + '</strong>' : 'Parto en <strong>' + miles(ini) + '</strong>.';
    });
  };

  /* ── multiplicación como filas y columnas ── */
  W.matriz = w => {
    const f = +w.dataset.f, c = +w.dataset.c, q = +w.dataset.corte, t = Math.min(54, 760 / c, 330 / f), s = el('div'), m = el('p', 'kmsg'); w.append(s, m);
    pasos(w, 2, k => {
      const sep = k ? 34 : 0; let h = '<svg viewBox="0 0 ' + (c * t + 40) + ' ' + f * t + '" style="max-height:330px">';
      for (let i = 0; i < f; i++) for (let j = 0; j < c; j++) h += '<g transform="translate(' + (j * t + t / 2 + (j >= q ? sep : 0)) + ' ' + (i * t + t / 2) + ')"><path class="bola ' + (k && j >= q ? 'b' : 'a') + ' aparece" style="animation-delay:' + (k ? 0 : (i + j) * 28) + 'ms" d="M0 ' + t * .34 + 'C' + -t * .6 + ' ' + -t * .06 + ' ' + -t * .3 + ' ' + -t * .5 + ' 0 ' + -t * .16 + 'C' + t * .3 + ' ' + -t * .5 + ' ' + t * .6 + ' ' + -t * .06 + ' 0 ' + t * .34 + 'Z"/></g>';
      s.innerHTML = h + '</svg>';
      m.innerHTML = [f + ' filas de ' + c + ' corazones: ' + f + ' · ' + c, 'Separo ' + c + ' = ' + q + ' + ' + (c - q) + ': queda ' + f + ' · ' + q + ' y ' + f + ' · ' + (c - q), f + ' · ' + q + ' + ' + f + ' · ' + (c - q) + ' = ' + f * q + ' + ' + f * (c - q) + ' = <strong>' + f * c + '</strong>'][k];
    });
  };

  /* ── división como reparto ── */
  W.reparto = w => {
    const T = +w.dataset.total, G = +w.dataset.grupos, q = Math.floor(T / G), r = T % G, s = el('div'), m = el('p', 'kmsg'); w.append(s, m);
    const an = 1060 / G; let h = '<svg viewBox="0 0 1100 330">';
    for (let g = 0; g < G; g++) h += '<rect class="caja" x="' + (20 + g * an + 8) + '" y="150" width="' + (an - 16) + '" height="140" rx="18" fill="#fff5fa" stroke="#e0177d" stroke-width="3"/>';
    for (let i = 0; i < T; i++) h += '<circle class="ficha" r="15" cx="0" cy="0" style="transition:transform .55s cubic-bezier(.3,1.3,.5,1) ' + i * 45 + 'ms,fill .4s"/>';
    s.innerHTML = h + '<text class="lb" x="550" y="322" text-anchor="middle" font-size="30" font-weight="800" fill="#a35200"></text></svg>'; const F = $$('.ficha', s), pc = Math.max(1, Math.floor((an - 30) / 36));
    pasos(w, 1, k => {
      F.forEach((c, i) => { let x, y, col = '#e0177d'; if (!k) { const pf = Math.min(T, 26); x = 550 - (Math.min(pf, T) - 1) * 19 + (i % pf) * 38; y = 35 + Math.floor(i / pf) * 40; }
        else if (i < q * G) { const g = i % G, n = Math.floor(i / G); x = 20 + g * an + an / 2 - (Math.min(pc, q) - 1) * 18 + (n % pc) * 36; y = 175 + Math.floor(n / pc) * 36; } else { x = 550 - (r - 1) * 20 + (i - q * G) * 40; y = 60; col = '#f0a81c'; }
        c.style.transform = 'translate(' + x + 'px,' + y + 'px)'; c.style.fill = col; });
      m.innerHTML = k ? T + ' : ' + G + ' = <strong>' + q + '</strong>' + (r ? ', y sobran <strong>' + r + '</strong>. &nbsp;' : '. &nbsp;') + G + ' · ' + q + (r ? ' + ' + r : '') + ' = ' + T : 'Reparto <strong>' + T + '</strong> en <strong>' + G + '</strong> grupos iguales.';
    });
  };

  /* ── fracciones en barras y centésimas ── */
  W.barras = w => {
    w.classList.add('k-barras'); const E = json(w), s = el('div'), m = el('p', 'kmsg'); w.append(s, m);
    pasos(w, E.length - 1, k => { s.innerHTML = E[k].b.map(b => '<div class="fila"><div class="rot">' + fmt(b.r || '[' + b.n + '/' + b.d + ']') + '</div><div class="barra">' + Array.from({ length: b.d }, (_, i) => '<i class="' + (i < (b.on == null ? b.n : b.on) ? 'on' : i < (b.on == null ? b.n : b.on) + (b.on2 || 0) ? 'on2' : '') + '" style="animation-delay:' + i * 60 + 'ms"></i>').join('') + '</div></div>').join(''); m.innerHTML = fmt(E[k].m); });
  };
  W.cien = w => {
    w.classList.add('k-cien'); const E = json(w), r = el('div', 'rej', '<i></i>'.repeat(100)), t = el('div', 'txt'); w.append(r, t); const I = $$('i', r);
    pasos(w, E.length - 1, k => { const e = E[k]; I.forEach((x, i) => { const o = Math.floor(i % 10) * 10 + Math.floor(i / 10); x.className = o < e.n ? 'on' : o < e.n + (e.n2 || 0) ? 'on2' : ''; x.style.transitionDelay = o * 5 + 'ms'; }); t.innerHTML = '<div>' + fmt(e.m) + '</div>'; });
  };

  /* ── balanza ── */
  W.balanza = w => {
    const E = json(w), s = el('div'), m = el('p', 'kmsg'); w.append(s, m);
    const caja = (v, x, y) => { const X = /x/.test(v), an = X ? 72 : 64; return '<g class="aparece" transform="translate(' + x + ' ' + y + ')"><rect x="' + -an / 2 + '" y="-62" width="' + an + '" height="60" rx="12" fill="' + (X ? '#e6dbff' : '#ffd6e9') + '" stroke="' + (X ? '#7a3fd1' : '#c4126a') + '" stroke-width="3"/><text y="-21" text-anchor="middle" font-size="33" font-weight="800" fill="#24101a">' + v + '</text></g>'; };
    pasos(w, E.length - 1, k => { const e = E[k], lado = (a, cx) => a.map((v, i) => { const pf = Math.min(4, a.length), f = Math.floor(i / pf), enF = Math.min(pf, a.length - f * pf); return caja(v, cx - (enF - 1) * 39 + (i % pf) * 78, 148 - f * 66); }).join('');
      s.innerHTML = '<svg viewBox="0 0 1100 300" style="max-height:300px"><path d="M550 160L510 286H590Z" fill="#ffe3f0" stroke="#e0177d" stroke-width="4"/><g style="transform-origin:550px 160px;transform:rotate(' + (e.t || 0) * 4 + 'deg);transition:transform .8s"><rect x="110" y="152" width="880" height="13" rx="6" fill="#c4126a"/><rect x="80" y="148" width="380" height="9" rx="4" fill="#24101a"/><rect x="640" y="148" width="380" height="9" rx="4" fill="#24101a"/>' + lado(e.i, 270) + lado(e.d, 830) + '</g><text x="550" y="112" text-anchor="middle" font-size="54" font-weight="900" fill="#a35200">' + (e.t ? '≠' : '=') + '</text></svg>'; m.innerHTML = fmt(e.m); });
  };

  /* ── patrones de figuras ── */
  W.patron = w => {
    const tipo = w.dataset.tipo, n = +w.dataset.n, s = el('div'), m = el('p', 'kmsg'); w.append(s, m); const an = 1080 / n;
    const F = { L: k => 2 * k + 1, palitos: k => 3 * k + 1, mesas: k => 4 * k }, regla = { L: '+2', palitos: '+3', mesas: '+4' }[tipo];
    const dib = k => { let h = ''; if (tipo === 'L') { for (let i = 0; i <= k; i++) h += '<circle cx="' + (30) + '" cy="' + (180 - i * 32) + '" r="13" class="bola ' + (i === k ? 'c' : 'a') + ' aparece"/>'; for (let i = 1; i <= k; i++) h += '<circle cx="' + (30 + i * 32) + '" cy="180" r="13" class="bola ' + (i === k ? 'c' : 'a') + ' aparece"/>'; }
      if (tipo === 'palitos') { const t = Math.min(58, (an - 40) / k); const L = (x1, y1, x2, y2, c) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + c + '" stroke-width="8" stroke-linecap="round" class="aparece"/>'; h += L(16, 180, 16, 180 - t, '#e0177d'); for (let i = 0; i < k; i++) { const c = i === k - 1 ? '#f0a81c' : '#e0177d', x = 16 + i * t; h += L(x + 4, 180, x + t - 4, 180, c) + L(x + 4, 180 - t, x + t - 4, 180 - t, c) + L(x + t, 180, x + t, 180 - t, c); } }
      if (tipo === 'mesas') { for (let i = 0; i < k; i++) for (let j = 0; j < 4; j++) h += '<circle cx="' + (26 + j * 34) + '" cy="' + (180 - i * 34) + '" r="13" class="bola ' + (i === k - 1 ? 'c' : 'a') + ' aparece"/>'; } return h; };
    pasos(w, n - 1, k => { let h = '<svg viewBox="0 0 1100 285">'; for (let i = 0; i <= k; i++) h += '<g transform="translate(' + (i * an + 20) + ' 10)">' + dib(i + 1) + '<text x="60" y="232" text-anchor="middle" font-size="38" font-weight="900" fill="#a35200">' + F[tipo](i + 1) + '</text><text x="60" y="264" text-anchor="middle" font-size="21" fill="#5a3a4b">figura ' + (i + 1) + '</text></g>' + (i ? '<text x="' + (i * an - 6) + '" y="246" text-anchor="middle" font-size="27" font-weight="800" fill="#b80f62">' + regla + '</text>' : '');
      s.innerHTML = h + '</svg>'; m.innerHTML = k ? 'Lo nuevo va en naranjo: cada figura agrega <strong>' + regla.slice(1) + '</strong>.' : 'Mira bien la primera figura.'; });
  };

  /* ── perímetro, área y triángulo sobre cuadrícula ── */
  W.rect = w => {
    const a = +w.dataset.a, b = +w.dataset.b, u = w.dataset.u || 'cm', md = w.dataset.modo, t = Math.min(700 / a, 300 / b), s = el('div'), m = el('p', 'kmsg'); w.append(s, m);
    const x0 = 550 - a * t / 2, y0 = 40, x1 = x0 + a * t, y1 = y0 + b * t; const cel = (n, c) => { let h = ''; for (let i = 0; i < b; i++) for (let j = 0; j < a; j++) if (i * a + j < n) h += '<rect x="' + (x0 + j * t + 2) + '" y="' + (y0 + i * t + 2) + '" width="' + (t - 4) + '" height="' + (t - 4) + '" rx="5" fill="' + c + '" class="aparece" style="animation-delay:' + (i * 90 + j * 25) + 'ms"/>'; return h; };
    const marco = '<rect x="' + x0 + '" y="' + y0 + '" width="' + a * t + '" height="' + b * t + '" fill="#fff5fa" stroke="#e6a3c6" stroke-width="4"/>', cot = '<text x="550" y="' + (y0 - 13) + '" text-anchor="middle" font-size="29" font-weight="800" fill="#24101a">' + a + ' ' + u + '</text><text x="' + (x1 + 16) + '" y="' + ((y0 + y1) / 2 + 10) + '" font-size="29" font-weight="800" fill="#24101a">' + b + ' ' + u + '</text>';
    const V = '<svg viewBox="0 0 1100 ' + (y1 + 26) + '" style="max-height:365px">', L = [[x0, y0, x1, y0], [x1, y0, x1, y1], [x1, y1, x0, y1], [x0, y1, x0, y0]], md4 = [a, b, a, b];
    if (md === 'perimetro') pasos(w, 4, k => { s.innerHTML = V + marco + L.slice(0, k).map((l, i) => '<line pathLength="1" class="' + (i === k - 1 ? 'traza' : '') + '" x1="' + l[0] + '" y1="' + l[1] + '" x2="' + l[2] + '" y2="' + l[3] + '" stroke="' + (i % 2 ? '#8f6be0' : '#e0177d') + '" stroke-width="13" stroke-linecap="round"/>').join('') + cot + '</svg>';
      m.innerHTML = k ? md4.slice(0, k).join(' + ') + ' = <strong>' + md4.slice(0, k).reduce((p, q) => p + q, 0) + ' ' + u + '</strong>' + (k === 4 ? ' de perímetro. También: 2 · (' + a + ' + ' + b + ').' : '') : 'Recorro el <strong>borde</strong> con luces led.'; });
    if (md === 'area') pasos(w, 2, k => { s.innerHTML = V + marco + cel([0, a, a * b][k], '#f58bbe') + cot + '</svg>'; m.innerHTML = ['Cubro el <strong>interior</strong> con baldosas de 1 ' + u + ' por lado.', 'En la primera fila caben <strong>' + a + '</strong>.', b + ' filas de ' + a + ': ' + a + ' · ' + b + ' = <strong>' + a * b + ' ' + u + '²</strong>'][k]; });
    if (md === 'triangulo') pasos(w, 2, k => { s.innerHTML = V + marco + (k < 2 ? cel(a * b, '#ffd6e9') : '') + (k ? '<path class="aparece" d="M' + x0 + ' ' + y1 + 'H' + x1 + 'V' + y0 + 'Z" fill="#f58bbe" stroke="#24101a" stroke-width="4"/>' : '') + (k ? '<path d="M' + x0 + ' ' + y1 + 'V' + y0 + 'H' + x1 + 'Z" fill="none" stroke="#7a4fd0" stroke-width="4" stroke-dasharray="10 8"/>' : '') + cot + '</svg>';
      m.innerHTML = ['El rectángulo tiene ' + a + ' · ' + b + ' = ' + a * b + ' ' + u + '².', 'La diagonal lo corta en <strong>dos triángulos iguales</strong>.', 'Cada triángulo es la mitad: ' + a * b + ' : 2 = <strong>' + a * b / 2 + ' ' + u + '²</strong>'][k]; });
  };

  /* ── volumen por capas ── */
  W.volumen = w => {
    const l = +w.dataset.l, a = +w.dataset.a, h = +w.dataset.h, s = el('div'), m = el('p', 'kmsg'); w.append(s, m); const t = Math.min(58, 560 / (l + a), 330 / (h + (l + a) * .5)), cx = .866 * t, cy = .5 * t;
    const ox = 550 - (l - a) * cx / 2, oy = 20 + h * t;
    const cubo = (i, j, k, d, c) => { const x = ox + (i - j) * cx, y = oy + (i + j) * cy - k * t, P = q => q.map(z => z.join(',')).join(' '); return '<g class="aparece" style="animation-delay:' + d + 'ms"><polygon points="' + P([[x, y - t], [x + cx, y + cy - t], [x, y + 2 * cy - t], [x - cx, y + cy - t]]) + '" fill="' + c[0] + '"/><polygon points="' + P([[x - cx, y + cy - t], [x, y + 2 * cy - t], [x, y + 2 * cy], [x - cx, y + cy]]) + '" fill="' + c[1] + '"/><polygon points="' + P([[x, y + 2 * cy - t], [x + cx, y + cy - t], [x + cx, y + cy], [x, y + 2 * cy]]) + '" fill="' + c[2] + '"/></g>'; };
    const col = k => k % 2 ? ['#d6c5ff', '#7a5cd6', '#9d80ee'] : ['#ffb0d8', '#c4126a', '#e0177d'];
    pasos(w, h, k => { let g = ''; const capas = Math.max(k, 0); for (let z = 0; z < capas; z++) for (let i = 0; i < l; i++) for (let j = 0; j < a; j++) g += cubo(i, j, z, z === k - 1 ? (i + j) * 40 : 0, col(z)); if (!k) for (let i = 0; i < l; i++) g += cubo(i, a - 1, 0, i * 80, col(0));
      s.innerHTML = '<svg viewBox="0 0 1100 ' + (oy + (l + a) * cy + 12) + '" style="max-height:355px" stroke="#0b0509" stroke-width="2">' + g + '</svg>'; m.innerHTML = k ? (k === 1 ? 'Primera capa: ' + l + ' · ' + a + ' = <strong>' + l * a + '</strong> cubos.' : k + ' capas: ' + l * a + ' · ' + k + ' = <strong>' + l * a * k + '</strong> cubos.') + (k === h ? ' Volumen = largo · ancho · alto = <strong>' + l * a * h + ' cm³</strong>' : '') : 'Una fila de <strong>' + l + '</strong> cubos de 1 cm³.'; });
  };

  /* ── gráficos ── */
  W.grafico = w => {
    const D = json(w), s = el('div'); w.append(s); const N = (D.cat || []).length, x0 = 78, x1 = 700, y0 = 34, y1 = 340, Y = v => y1 - v / D.max * (y1 - y0), an = (x1 - x0) / N, C = ['#f0509f', '#a48af0', '#f7bd45', '#56c3e0', '#58c98f', '#f59a63'];
    const dibujar = () => { let h = '<svg viewBox="0 0 720 400" role="img" aria-label="' + (D.alt || D.titulo || 'Gráfico') + '">';
      if (D.tipo === 'circular') { let ac = 0; const tot = D.val.reduce((p, q) => p + q, 0); D.val.forEach((v, i) => { const a = ac / tot * 2 * Math.PI, b = (ac + v) / tot * 2 * Math.PI, R = 160, q = z => [215 + R * Math.sin(z), 200 - R * Math.cos(z)], A = q(a), B = q(b), M = [215 + R * .62 * Math.sin((a + b) / 2), 200 - R * .62 * Math.cos((a + b) / 2)]; h += '<path class="aparece" style="animation-delay:' + i * 180 + 'ms;transform-box:view-box;transform-origin:215px 200px" d="M215 200L' + A + 'A' + R + ' ' + R + ' 0 ' + (b - a > Math.PI ? 1 : 0) + ' 1 ' + B + 'Z" fill="' + C[i] + '" stroke="#fff" stroke-width="4"/>' + (D.rot ? '<text x="' + M[0] + '" y="' + (M[1] + 9) + '" text-anchor="middle" font-size="25" font-weight="900" fill="#24101a">' + D.rot[i] + '</text>' : '') + '<rect x="430" y="' + (75 + i * 50) + '" width="28" height="28" rx="7" fill="' + C[i] + '"/><text x="470" y="' + (98 + i * 50) + '" font-size="25" fill="#24101a" font-weight="600">' + D.cat[i] + '</text>'; ac += v; }); s.innerHTML = h + '</svg>'; return; }
      for (let v = 0; v <= D.max; v += D.paso) h += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + (v ? '#ecc6d9' : '#24101a') + '" stroke-width="' + (v ? 1.5 : 4) + '"/><text x="' + (x0 - 10) + '" y="' + (Y(v) + 7) + '" text-anchor="end" font-size="20" fill="#5a3a4b">' + miles(v) + '</text>';
      D.cat.forEach((c, i) => { h += '<text x="' + (x0 + an * (i + .5)) + '" y="366" text-anchor="middle" font-size="' + (N > 5 ? 19 : 21) + '" font-weight="600" fill="#24101a">' + c + '</text>'; });
      const barra = (v, x, g, c, i) => '<rect x="' + x + '" width="' + g + '" y="' + Y(v) + '" height="' + (y1 - Y(v)) + '" rx="7" fill="' + c + '" style="transform-box:fill-box;transform-origin:bottom;animation:barra .7s cubic-bezier(.2,1.3,.4,1) ' + i * 110 + 'ms both"/>' + (D.valores ? '<text x="' + (x + g / 2) + '" y="' + (Y(v) - 8) + '" text-anchor="middle" font-size="22" font-weight="800" fill="#24101a">' + miles(v) + '</text>' : '');
      if (D.tipo === 'barras') D.val.forEach((v, i) => { const X = x0 + an * i; if (D.val2) h += barra(v, X + an * .14, an * .34, C[0], i) + barra(D.val2[i], X + an * .52, an * .34, C[1], i); else h += barra(v, X + an * .2, an * .6, C[0], i); });
      if (D.tipo === 'lineas') { const P = D.val.map((v, i) => [x0 + an * (i + .5), Y(v)]); h += '<polyline pathLength="1" class="traza" style="animation-duration:1.6s" points="' + P.map(p => p.join(',')).join(' ') + '" fill="none" stroke="#e0177d" stroke-width="6" stroke-linejoin="round"/>' + P.map((p, i) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="#f0a81c" class="aparece" style="animation-delay:' + i * 220 + 'ms"/>' + (D.valores ? '<text x="' + p[0] + '" y="' + (p[1] - 16) + '" text-anchor="middle" font-size="22" font-weight="800" fill="#24101a">' + miles(D.val[i]) + '</text>' : '')).join(''); }
      if (D.titulo) h += '<text x="' + (x0 + x1) / 2 + '" y="20" text-anchor="middle" font-size="22" font-weight="800" fill="#b80f62">' + D.titulo + '</text>'; if (D.leyenda) h += D.leyenda.map((l, i) => '<rect x="' + (x0 + 110 + i * 260) + '" y="380" width="18" height="18" rx="4" fill="' + C[i] + '"/><text x="' + (x0 + 136 + i * 260) + '" y="396" font-size="20" fill="#24101a">' + l + '</text>').join(''); s.innerHTML = h + '</svg>'; };
    w.alEntrar = dibujar; dibujar();
  };

  /* ── reto de 2 minutos ── */
  W.reto = (w, id) => {
    w.classList.add('k-reto'); const T = +(w.dataset.seg || 120), R = 82, C = 2 * Math.PI * R, l = el('div', 'lado', '<div class="anillo"><svg viewBox="0 0 190 190"><circle class="fondo" cx="95" cy="95" r="' + R + '" fill="none" stroke-width="15"/><circle class="val" cx="95" cy="95" r="' + R + '" fill="none" stroke-width="15" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="0"/></svg><b></b></div><button type="button" class="kbtn ir">▶ ¡Dale!</button><p style="margin:12px 0 0"><button type="button" class="kbtn sec ok" style="font-size:16px;padding:7px 16px">★ ¡Lo logré!</button></p>'); w.appendChild(l);
    const an = $('.anillo', l), b = $('b', an), val = $('.val', an), ir = $('.ir', l); let q = T, t = null, fin = 0; const ver = () => { b.textContent = Math.floor(q / 60) + ':' + String(q % 60).padStart(2, '0'); val.style.strokeDashoffset = C * (1 - q / T); an.classList.toggle('ult', q <= 10 && q > 0 && !!t); an.classList.toggle('fin', q === 0); };
    const para = () => { clearInterval(t); t = null; ir.textContent = q === 0 ? '↻ Otra vez' : q < T ? '▶ Seguir' : '▶ ¡Dale!'; ver(); };
    ir.onclick = () => { ir.blur(); if (t) return para(); if (q === 0) q = T; fin = Date.now() + q * 1000; t = setInterval(() => { q = Math.max(0, Math.round((fin - Date.now()) / 1000)); if (!q) { para(); b.textContent = '¡Ya!'; campana(); } else ver(); }, 250); ir.textContent = '❚❚ Pausa'; ver(); };
    $('.ok', l).onclick = e => { e.target.blur(); estrella(id, 1); confeti(); }; w.alSalir = para; ver();
  };

  /* ── test (sin pistas hasta el final) y ticket (con respuesta inmediata) ── */
  W.test = (w, id) => {
    w.classList.add('k-quiz'); const D = json(w), Q = D.q, tk = D.modo === 'ticket', r = Array(Q.length).fill(null); let i = 0, fin = false; const c = el('div'); w.appendChild(c); const ok = k => r[k] === Q[k].c;
    function ver() {
      const bar = '<div class="barraq">' + Q.map((_, k) => '<i class="' + (r[k] == null ? '' : tk || fin ? ok(k) ? 'ok' : 'no' : 'ya') + (k === i && !fin ? ' act' : '') + '"></i>').join('') + '</div>';
      if (fin) { const n = Q.filter((_, k) => ok(k)).length; c.innerHTML = bar + '<div class="res"><b>' + n + ' / ' + Q.length + '</b></div><table class="data"><thead><tr><th>N.º</th><th style="width:52%">Pregunta</th><th>Tu respuesta</th><th>Correcta</th></tr></thead><tbody>' + Q.map((q, k) => '<tr><td>' + (k + 1) + '</td><td style="text-align:left">' + fmt(q.p) + '</td><td>' + (r[k] == null ? '—' : fmt(q.o[r[k]])) + '</td><td>' + (ok(k) ? '✓' : '<strong>' + fmt(q.o[q.c]) + '</strong>') + '</td></tr>').join('') + '</tbody></table><div class="pie"><span></span><button type="button" class="kbtn sec" data-a="re">↻ Repetir</button></div>'; return; }
      const q = Q[i], ya = tk && r[i] != null;
      c.innerHTML = bar + '<div class="preg"><b>' + (i + 1) + '</b><span>' + fmt(q.p) + '</span></div><div class="ops">' + q.o.map((o, k) => '<button type="button" data-o="' + k + '" class="' + (ya ? k === q.c ? 'ok' : k === r[i] ? 'no' : '' : r[i] === k ? 'sel' : '') + '"' + (ya ? ' disabled' : '') + '>' + 'ABCD'[k] + ') ' + fmt(o) + '</button>').join('') + '</div><div class="pie">' + (i ? '<button type="button" class="kbtn sec" data-a="an">‹</button>' : '') + '<span>' + (ya ? (ok(i) ? '<strong>¡Eso!</strong> ' : 'Casi. ') + fmt(q.e || '') : '') + '</span>' + (r[i] != null || !tk ? '<button type="button" class="kbtn" data-a="sg">' + (i === Q.length - 1 ? 'Ver resultado' : 'Siguiente ›') + '</button>' : '') + '</div>';
    }
    c.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.o != null) { r[i] = +b.dataset.o; if (tk && ok(i)) confeti(16); } else if (b.dataset.a === 'an') i--; else if (b.dataset.a === 're') { r.fill(null); i = 0; fin = false; } else if (i < Q.length - 1) i++; else { fin = true; const n = Q.filter((_, k) => ok(k)).length; estrella(id, n); if (n > Q.length / 2) confeti(); } ver(); }); ver();
  };

  /* ── cálculo mental con cartas ── */
  W.flash = (w, id) => {
    w.classList.add('k-flash'); const Q = json(w); let i = 0, v = false, t = null; w.append(el('div', 'carta', '<div class="giro"><div class="cara uno"></div><div class="cara dos"></div></div>'), el('div', '', '<button type="button" class="kbtn sec" data-a="g">Voltear</button> &nbsp;<button type="button" class="kbtn" data-a="s">Siguiente ›</button> &nbsp;<button type="button" class="kbtn sec" data-a="r">♪ Con ritmo</button><p class="kmsg"></p>'));
    const g = $('.giro', w), ver = () => { g.classList.toggle('vuelta', v); if (!v) { $('.uno', w).innerHTML = fmt(Q[i][0]); setTimeout(() => { $('.dos', w).innerHTML = fmt(Q[i][1]); }, 230); } $('.kmsg', w).textContent = 'Carta ' + (i + 1) + ' de ' + Q.length; };
    const paso = () => { if (!v) { v = true; } else if (i < Q.length - 1) { i++; v = false; } else { para(); i = 0; v = false; estrella(id, 1); confeti(); } ver(); }, para = () => { clearInterval(t); t = null; const b = $('[data-a=r]', w); if (b) b.textContent = '♪ Con ritmo'; };
    w.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; b.blur(); if (b.dataset.a === 'g') { v = !v; ver(); } else if (b.dataset.a === 's') { if (i < Q.length - 1) { i++; v = false; ver(); } else { v = true; paso(); } } else if (t) para(); else { b.textContent = '❚❚ Pausa'; t = setInterval(paso, 3500); } }); w.alSalir = para; ver();
  };

  /* ── memorice ── */
  W.memo = (w, id) => {
    w.classList.add('k-memo'); const P = json(w), M = mezcla(P.flatMap((p, k) => [[p[0], k], [p[1], k]])), t = el('div', 'tab'), m = el('p', 'kmsg', 'Encuentra las parejas: operación y resultado.'); w.append(t, m); let ab = [], n = 0, mov = 0, espera = false;
    M.forEach(c => { const b = el('button', 'cm', '<span><em class="f">♥</em><em class="d">' + fmt(c[0]) + '</em></span>'); b.type = 'button'; b.setAttribute('aria-label', 'Carta'); b.onclick = () => { b.blur(); if (espera || b.classList.contains('v')) return; b.classList.add('v'); ab.push([b, c[1]]); if (ab.length < 2) return; mov++; const [x, y] = ab; ab = []; if (x[1] === y[1]) { n++; [x, y].forEach(z => z[0].classList.add('par')); m.textContent = n === P.length ? '¡Todas las parejas en ' + mov + ' intentos!' : '¡Pareja! Faltan ' + (P.length - n) + '.'; if (n === P.length) { estrella(id, 3); confeti(60); } } else { espera = true; setTimeout(() => { [x, y].forEach(z => z[0].classList.remove('v')); espera = false; }, 1300); } }; t.appendChild(b); });
  };

  /* ── rompecabezas: cada operación encaja con su resultado ── */
  const ESCENA = v => { let e = ''; for (let i = 0; i < 42; i++) e += '<circle cx="' + (i * 97 % 600) + '" cy="' + (i * 61 % 330) + '" r="' + (1 + i % 3) + '" fill="#ff7ac0" opacity=".8"/>'; const c = [['#ff7ac0', '#e6dbff'], ['#a48af0', '#ffd6e9'], ['#ff9ccb', '#d3ecff']][v % 3];
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[0] + '"/></linearGradient></defs><rect width="600" height="600" fill="url(#c)"/>' + e + '<g fill="#ff7ac0" opacity=".32"><path d="M110 0L0 470H190Z"/><path d="M300 0L190 470H410Z"/><path d="M490 0L410 470H600Z"/></g><path d="M0 470H600V600H0Z" fill="#ffe3f0"/><path d="M0 470H600" stroke="' + c[0] + '" stroke-width="10"/><g transform="translate(165 185) scale(1.35)">' + LUMI.replace(/<svg[^>]*>|<\/svg>/g, '') + '</g>' + [70, 160, 440, 530].map((x, i) => '<g transform="translate(' + x + ' ' + (505 + i % 2 * 22) + ')"><path d="M0 0C-24-18-14-38 0-24 14-38 24-18 0 0Z" fill="#f0a81c"/><path d="M0 0V44" stroke="#6b1f47" stroke-width="7"/></g>').join('') + '</svg>'; };
  W.puzzle = (w, id) => {
    w.classList.add('k-puz'); const D = json(w), P = D.p, img = 'url("data:image/svg+xml,' + encodeURIComponent(ESCENA(D.v || 0)) + '")', t = el('div', 'tablero'), d = el('div', '', '<p style="margin:0">Elige una <strong>pieza</strong> y ponla en la casilla de su operación.</p><div class="piezas"></div><p class="kmsg"></p>'); w.append(t, d); let sel = null, n = 0; const m = $('.kmsg', d);
    P.forEach((p, k) => { const b = el('button', '', fmt(p[0])); b.type = 'button'; b.onclick = () => { b.blur(); if (b.classList.contains('puesta')) return; if (!sel) { m.textContent = 'Primero elige una pieza.'; return; } if (sel.v === P[k][1]) { b.classList.add('puesta'); b.style.background = img + ' ' + (k % 3) * 50 + '% ' + Math.floor(k / 3) * 50 + '% / 300% 300%'; sel.b.hidden = true; sel = null; n++; m.textContent = n === 9 ? '¡Rompecabezas completo!' : '¡Encaja! Faltan ' + (9 - n) + '.'; if (n === 9) { estrella(id, 3); confeti(70); campana(); } } else { b.classList.add('mal'); setTimeout(() => b.classList.remove('mal'), 420); m.textContent = 'Esa pieza no va ahí. Calcula de nuevo.'; } }; t.appendChild(b); });
    mezcla(P).forEach(p => { const b = el('button', '', fmt(p[1])); b.type = 'button'; b.onclick = () => { b.blur(); $$('.piezas .sel', d).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = { b, v: p[1] }; }; $('.piezas', d).appendChild(b); });
  };

  /* ── taller: arma el pedido para la IA ── */
  W.ia = w => {
    w.classList.add('k-ia'); const D = json(w), S = [['Escenario', 'esc', D.esc || ['un concierto de k-pop', 'un ensayo de baile', 'una tienda de álbumes y photocards', 'la gira de un grupo inventado', 'un club de fans del colegio']], ['Contenido', 'con', D.con], ['Dificultad', 'dif', ['1 paso', '2 pasos', '3 pasos']]];
    const f = el('div', '', S.map(s => '<label>' + s[0] + '<select data-k="' + s[1] + '">' + s[2].map(o => '<option>' + o + '</option>').join('') + '</select></label>').join('')), r = el('div', '', '<div class="pedido"></div><div class="acc"><button type="button" class="kbtn">Copiar pedido</button><span class="av"></span></div>'); w.append(f, r); $('[data-k=dif]', f).value = '2 pasos'; const p = $('.pedido', r);
    const ver = () => { const v = k => $('[data-k=' + k + ']', f).value; p.textContent = 'Crea UN problema de matemática para una estudiante de 7.º básico que está repasando contenidos de ' + D.nivel + '.\n\n• Escenario: ' + v('esc') + '.\n• Contenido: ' + v('con') + '.\n• Se resuelve en ' + v('dif') + '.\n• Reglas: ' + D.reglas + '\n\nEscribe solo el enunciado. No muestres la solución hasta que yo te envíe la mía; entonces revísala paso a paso.'; }; f.addEventListener('change', e => { ver(); e.target.blur(); }); f.addEventListener('keydown', e => e.stopPropagation()); ver();   // las flechas dentro del menú no cambian de diapositiva
    $('.kbtn', r).onclick = async e => { e.target.blur(); let ok = true; try { await navigator.clipboard.writeText(p.textContent); } catch (x) { const a = el('textarea'); a.value = p.textContent; document.body.appendChild(a); a.select(); ok = document.execCommand('copy'); a.remove(); } $('.av', r).textContent = ok ? '¡Copiado! El profe lo pega en la IA.' : 'Selecciona el texto y cópialo.'; };
  };
  W.check = (w, id) => { w.classList.add('k-check'); const L = json(w); L.forEach(t => { const l = el('label', '', '<input type="checkbox"><span>' + fmt(t) + '</span>'); w.appendChild(l); $('input', l).onchange = e => { e.target.blur(); l.classList.toggle('si', e.target.checked); if ($$('input', w).every(x => x.checked)) { estrella(id, 2); confeti(); } }; }); };

  /* ── arranque: espera a que el motor arme las diapositivas ── */
  function luces(s) { const d = el('div', 'kp-luces', '<i style="left:12%"></i><i style="left:32%;animation-delay:-2s"></i><i style="left:54%;animation-delay:-3.4s"></i><i style="left:76%;animation-delay:-1s"></i>'); for (let i = 0; i < 12; i++) { const h = el('span', 'kp-corazon', i % 3 ? '♥' : '♪'); h.style.cssText = 'left:' + (i * 8.3 + 2) + '%;font-size:' + (18 + i * 7 % 30) + 'px;animation-duration:' + (7 + i * 3 % 6) + 's;animation-delay:-' + (i * 1.7 % 9) + 's'; d.appendChild(h); } d.appendChild(eq()); s.prepend(d); }
  const eq = () => el('div', 'kp-eq', Array.from({ length: 44 }, (_, i) => '<b style="animation-duration:' + (.5 + (i * 7 % 9) / 10) + 's;animation-delay:-' + (i * 3 % 10) / 10 + 's"></b>').join(''));
  function iniciar() {
    $$('#stage .slide').forEach((s, n) => {
      if (s.matches('.portada,.final')) luces(s);
      if (s.matches('.indice')) { $('.content', s).appendChild(el('div', 'kp-lumi', LUMI)); }
      if (s.matches('.final')) { const f = $('.final-slide', s); if (f) f.prepend(el('div', 'kp-lumi', LUMI)); }
      $$('[data-w]', s).forEach((w, k) => { w.classList.add('w'); try { W[w.dataset.w](w, n + '.' + k); } catch (e) { console.error('kpop.js', w.dataset.w, e); w.append('⚠ ' + e.message); } });
    });
    marca(); let ant = null; const cambio = i => { const S = $$('#stage .slide'); if (ant != null && ant !== i && S[ant]) $$('[data-w]', S[ant]).forEach(w => w.alSalir && w.alSalir()); ant = i; if (S[i]) $$('[data-w]', S[i]).forEach(w => w.alEntrar && w.alEntrar()); };
    document.addEventListener('pres:cambio', e => cambio(e.detail)); const a = $$('#stage .slide').findIndex(s => s.classList.contains('active')); if (a >= 0) cambio(a);
  }
  const t = setInterval(() => { if ($('#stage .footbar') && $('#stage .slide.active')) { clearInterval(t); iniciar(); } }, 25);
})();
