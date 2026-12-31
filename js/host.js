/* Page animatrice : elle détient l'état du jeu et le diffuse aux téléphones. */
(function () {
  const C = window.QUIZ_CONFIG, Q = window.QUIZ, FAM = window.FAMILY, av = window.avatar;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const person = n => FAM.find(p => p.n === n) || (window.EXTRA_PEOPLE || []).find(p => p.n === n);
  const avOf = n => (person(n) ? av(person(n)) : "");
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmt = x => (Math.round(x * 10) / 10).toString().replace(".", ",");
  const sgn = x => (x > 0 ? "+" : x < 0 ? "−" : "") + fmt(Math.abs(x));
  const KEY = "quiz-host-" + C.room;
  const APERCU = new URLSearchParams(location.search).has("apercu");
  const DEFAULT = ["Gérald", "Renaude", "Marie", "Arnaud", "Vanessa", "Carole", "Urbain"];
  /* « Aux Lutins Snobés », « des Rois du Tafia », « jouent »… */
  const G = n => /^Les /.test(n) ? { a: "Aux " + n.slice(4), de: "des " + n.slice(4), pl: true } : /^Le /.test(n) ? { a: "Au " + n.slice(3), de: "du " + n.slice(3) } : /^La /.test(n) ? { a: "À la " + n.slice(3), de: "de la " + n.slice(3) } : { a: "À " + n, de: "de " + n };
  const deSplit = n => { const w = G(n).de.split(" "); return [w[0], w.slice(1).join(" ")]; };
  /* temps de réponse, réglables dans config.js */
  const SECS = k => ((k === "libre" || k === "nombre" || k === "depart") ? (C.libreSeconds || 30) : (k === "qui") ? (C.otherSeconds || 15) : (C.qcmSeconds || 15)) * 1000;
  const QUOTA = name => (C.questionsParTheme && C.questionsParTheme[name]) || C.questionsParManche || 6;
  const TEAMNAMES = ["Les Bouchons de Champagne", "Les Rois du Tafia", "Les Paillettes Explosives", "Les Pétards Mouillés", "La Team Soupe Joumou", "Les Résolutions Oubliées", "Les Coupes qui Pétillent", "Les Danseurs de Minuit", "Les Cotillons Fous", "Les Fêtards du 31"];
  const TEAMCOL = ["#c0263a", "#1d3f7a"];
  const LETTERS = ["A", "B", "C", "D"];
  const OPCOL = ["#c0263a", "#1d3f7a", "#b5700a", "#0d7680"];
  const SCORED = k => k === "qcm" || k === "vf" || k === "libre" || k === "nombre";

  /* ---------- vérification des réponses libres ---------- */
  const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); /* lettres inversées */
    }
    return d[a.length][b.length];
  }
  function isRight(kind, v, acc) {
    if (kind === "nombre") return acc.some(a => parseFloat(String(v).replace(",", ".")) === parseFloat(a));
    const x = norm(v), toks = x.split(" "), glued = toks.join("");
    return acc.some(a0 => {
      if (a0.includes("&")) return a0.split("&").every(g => g.split("|").some(w => toks.includes(norm(w))));
      const a = norm(a0);
      if (!a) return false;
      if (a.length <= 3) return x === a || toks.includes(a);
      if (x.includes(a) || glued.includes(a.replace(/ /g, ""))) return true;
      const tol = a.length >= 8 ? 2 : a.length >= 4 ? 1 : 0;
      return lev(x, a) <= tol || toks.some(t => lev(t, a) <= tol);
    });
  }

  /* ---------- état ---------- */
  const VERSION = 25;
  const fresh = () => ({ ver: VERSION, gid: Math.random().toString(36).slice(2, 8), phase: "lobby", present: DEFAULT.slice(), claims: {}, teams: [], turn: 0, order: {}, done: {}, curTheme: null, round: 1, rdone: {}, paused: false, cur: null, answers: {}, over: {}, reveal: null, stats: {}, seq: 0 });
  let S = null;
  try { S = APERCU ? null : JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (!S || S.ver !== VERSION) S = fresh();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const stat = n => (S.stats[n] = S.stats[n] || { pts: 0, ok: 0 });
  const players = () => S.teams.length ? S.teams.flatMap(t => t.members) : S.present.filter(n => S.claims[n]);
  const ranking = () => players().map(n => ({ n, pts: (S.stats[n] || {}).pts || 0, ok: (S.stats[n] || {}).ok || 0 })).sort((a, b) => b.pts - a.pts || b.ok - a.ok);

  function pub() {
    const p = { gid: S.gid, phase: S.phase, round: S.round, paused: S.paused, present: S.present, claims: S.claims, teams: S.teams, turn: S.turn, reveal: S.reveal, curTheme: S.curTheme, rank: S.nrev ? ranking() : [] };
    if (S.cur) {
      const c = Object.assign({}, S.cur);
      delete c.correct; delete c.a; delete c.d; delete c.acc;
      c.remain = S.cur.endsAt ? Math.max(0, S.cur.endsAt - Date.now()) : (S.paused && S.cur.pauseRemain != null ? S.cur.pauseRemain : null);
      p.cur = c;
      p.answered = Object.keys(S.answers);
    }
    return p;
  }
  function push() {
    S.seq++; save();
    if (S.phase !== "lobby" && S.phase !== "teams") { try { localStorage.setItem("quiz-qui-hist-" + C.room, String(S.done.qui || 0)); } catch (e) {} }
    NET.send("state", pub()); render();
  }

  /* ---------- messages des téléphones ---------- */
  const teamOf = n => S.teams.findIndex(t => t.members.includes(n));
  function joinTeam(n) {
    if (S.teams.length === 2 && teamOf(n) < 0 && S.phase !== "lobby") {
      const t = S.teams[0].members.length <= S.teams[1].members.length ? 0 : 1; S.teams[t].members.push(n);
    }
  }
  NET.on("hello", () => NET.send("state", pub()));
  NET.on("claim", d => {
    if (!d || !S.present.includes(d.name)) return;
    if (S.claims[d.name] && S.claims[d.name] !== d.pid) { NET.send("state", pub()); return; }
    for (const k of Object.keys(S.claims)) if (S.claims[k] === d.pid) delete S.claims[k];
    S.claims[d.name] = d.pid; joinTeam(d.name); push();
  });
  NET.on("unclaim", d => {
    if (!d || S.claims[d.name] !== d.pid) return;
    delete S.claims[d.name]; push();   // la personne reste dans son équipe : la bonne personne pourra reprendre l'avatar
  });
  NET.on("ans", d => {
    if (!d || S.phase !== "question" || !S.cur || d.qid !== S.cur.qid || S.paused) return;
    if (S.claims[d.name] !== d.pid || teamOf(d.name) < 0) return;
    if (S.cur.endsAt && Date.now() > S.cur.endsAt + 600) return;
    S.answers[d.name] = { v: String(d.v).slice(0, 80), t: Date.now() - (S.cur.startAt || Date.now()) }; push();
  });
  NET.onStatus(st => { const n = $("net"); n.className = "status " + st; n.textContent = st === "ok" ? "En direct" : st === "demo" ? "Mode démo" : "Connexion perdue"; });
  setInterval(() => { if (!$("app").hidden) NET.send("state", pub()); }, 5000);

  /* ---------- équipes : seulement les joueurs connectés ---------- */
  const connected = () => S.present.filter(n => S.claims[n]);
  /* tirage équilibré : les enfants séparés, mamie d'un côté, les adultes répartis en alternance */
  const KIDS = ["Aïdan", "Nathanaël"], ELDERS = ["Marie"];
  function drawTeams() {
    const con = connected();
    if (con.length < 2) return;
    const order = [...shuffle(con.filter(n => KIDS.includes(n))), ...shuffle(con.filter(n => ELDERS.includes(n))), ...shuffle(con.filter(n => !KIDS.includes(n) && !ELDERS.includes(n)))];
    const names = shuffle(TEAMNAMES).slice(0, 2), mem = [[], []];
    let t = Math.floor(Math.random() * 2);
    for (const n of order) { const k = mem[0].length === mem[1].length ? t : (mem[0].length < mem[1].length ? 0 : 1); mem[k].push(n); t = 1 - k; }
    S.teams = [0, 1].map(i => ({ name: names[i], color: TEAMCOL[i], members: shuffle(mem[i]), score: 0 }));
    S.turn = Math.floor(Math.random() * 2);
    S.phase = "teams"; push();
  }
  function swapPlayer(n) {
    const i = teamOf(n); if (i < 0 || S.teams.length !== 2) return;
    S.teams[i].members = S.teams[i].members.filter(x => x !== n); S.teams[1 - i].members.push(n); push();
  }
  function addLate(n) { if (!S.present.includes(n)) S.present.push(n); push(); }

  /* ---------- thèmes : on termine un thème avant d'en choisir un autre ---------- */
  const theme = name => Q.themes.find(t => t.name === name);
  const remAll = name => { const th = theme(name) || Q[name]; return th.qs.length - (S.done[name] || 0); };
  /* questions restantes pour ce thème dans la manche en cours */
  const left = name => theme(name) ? Math.max(0, Math.min(QUOTA(name) - (S.rdone[name] || 0), remAll(name))) : remAll(name);
  const roundTotal = name => Math.min(QUOTA(name), (S.rdone[name] || 0) + remAll(name));
  /* chaque manche mélange faciles et ★ difficiles, en proportion, des plus faciles aux plus difficiles */
  /* tirage « à graine » : l'ordre des questions est toujours le même d'une partie à l'autre,
     pour pouvoir reprendre plus tard à une manche donnée sans revoir les mêmes questions */
  function rngFor(name) {
    let h = 1779033703; const str = (C.graine || "noel-famille-2026") + "|" + name;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    let a = h >>> 0;
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const sshuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const QUIKEY = "quiz-qui-hist-" + C.room;
  const maxRounds = () => Math.max(...Q.themes.map(th => Math.ceil(th.qs.length / QUOTA(th.name))));
  function startAtRound(N) {
    N = Math.max(1, Math.min(N || 1, maxRounds()));
    S.round = N; S.rdone = {};
    Q.themes.forEach(th => { const ord = orderFor(th.name); S.done[th.name] = Math.min(ord.length, (N - 1) * QUOTA(th.name)); });
    let q = 0; try { q = +(localStorage.getItem(QUIKEY) || 0); } catch (e) {}
    S.done.qui = N > 1 ? Math.min(q, Q.qui.qs.length) : 0;
  }
  function mixed(th, idx) {
    const rr = rngFor(th.name), shuffle = a => sshuffle(a, rr);
    /* les questions « surprise » (famille) : une par manche dans chaque thème, tant qu'il en reste */
    /* questions imposées à une manche (r1 = 1re manche, r2 = 2e manche), à la place de la question « surprise » */
    const RN = i => th.qs[i].r1 ? 1 : th.qs[i].r2 ? 2 : 0;
    const RR = { 1: shuffle(idx.filter(i => RN(i) === 1)), 2: shuffle(idx.filter(i => RN(i) === 2)) };
    const F = shuffle(idx.filter(i => th.qs[i].fun && !RN(i))), rest = idx.filter(i => !th.qs[i].fun && !RN(i));
    let blk = 0;
    const E = shuffle(rest.filter(i => !th.qs[i].h)), H = shuffle(rest.filter(i => th.qs[i].h)), out = [];
    while (E.length || H.length || F.length || RR[1].length || RR[2].length) {
      blk++;
      const R = RR[blk] || [], forced = R.length > 0, FF = forced ? R : F;
      const n = Math.min(QUOTA(th.name), E.length + H.length + FF.length);
      const f = forced ? Math.min(R.length, n) : (F.length ? 1 : 0), m = Math.max(0, n - f);
      let h = E.length + H.length ? Math.round(m * H.length / (E.length + H.length)) : 0;
      if (H.length && !h && m) h = 1;
      h = Math.min(h, H.length); const e = Math.min(m - h, E.length); h = Math.min(m - e, H.length);
      const block = [...E.splice(0, e), ...H.splice(0, h)];
      for (let k = 0; k < f; k++) block.splice(Math.floor(rr() * (block.length + 1)), 0, FF.shift());
      out.push(...block);
    }
    return out;
  }
  function orderFor(name) {
    if (!S.order[name]) {
      const th = theme(name) || Q[name];
      const idx = th.qs.map((_, i) => i);
      S.order[name] = theme(name) ? mixed(th, idx) : sshuffle(idx, rngFor(name));
    }
    return S.order[name];
  }
  function ask(key, pool, kindOf) {
    const name = pool.name, k = S.done[key] || 0, ord = orderFor(key);
    if (k >= ord.length) return;
    const isTheme = !!theme(key), tot = isTheme ? roundTotal(key) : pool.qs.length;
    const idx = ord[k]; S.done[key] = k + 1;
    if (isTheme) S.rdone[key] = (S.rdone[key] || 0) + 1;
    const item = pool.qs[idx];
    const base = { qid: key + "#" + idx + "#" + S.seq, key, theme: name, color: pool.color, n: isTheme ? S.rdone[key] : k + 1, total: tot, team: S.turn, startAt: Date.now() };
    const kd = kindOf(item);
    let cur;
    if (kd === "qcm" || kd === "vf") cur = { kind: kd, q: item.q, opts: kd === "vf" ? ["Vrai", "Faux"] : shuffle(item.opts), av: !!item.av, hard: !!item.h, correct: item.ok || [item.opts[0]], a: item.a, d: item.d };
    else if (kd === "libre" || kd === "nombre") cur = { kind: kd, q: item.q, hard: !!item.h, acc: item.acc, a: item.a, d: item.d };
    else if (kd === "qui") cur = item.txt ? { kind: "qui", txt: 1, q: item.q, opts: item.txt.slice(), d: item.d || "" } : { kind: "qui", q: item.q || item, opts: quiOpts(item.fix || []) };
    else if (kd === "defi") cur = { kind: "defi", q: item };
    else cur = { kind: "depart", q: item.q, a: item.a, d: item.d, correct: item.a };
    cur.dur = kd === "defi" ? null : SECS(kd);
    cur.endsAt = cur.dur ? Date.now() + cur.dur : null;
    S.cur = Object.assign(base, cur);
    S.answers = {}; S.over = {}; S.reveal = null; S.phase = "question"; push();
  }
  const nextInTheme = () => { const th = theme(S.curTheme); if (th && left(th.name) > 0) ask(th.name, th, it => it.k); };
  function startTheme(name) { S.curTheme = name; nextInTheme(); }
  /* choix du vote : les personnes imposées + les membres de la famille les moins proposés jusqu'ici */
  function quiOpts(fix) {
    S.quiSeen = S.quiSeen || {};
    const all = FAM.map(p => p.n).filter(n => !fix.includes(n));
    const pick = shuffle(all).sort((a, b) => (S.quiSeen[a] || 0) - (S.quiSeen[b] || 0)).slice(0, Math.max(0, 6 - fix.length));
    const opts = shuffle([...fix, ...pick]);
    opts.forEach(n => { S.quiSeen[n] = (S.quiSeen[n] || 0) + 1; });
    return opts;
  }
  function inter(kind) { ask(kind, Q[kind], () => kind); }
  function cancelQ() { if (S.cur) { S.done[S.cur.key] = Math.max(0, (S.done[S.cur.key] || 1) - 1); if (theme(S.cur.key)) S.rdone[S.cur.key] = Math.max(0, (S.rdone[S.cur.key] || 1) - 1); } S.cur = null; S.answers = {}; S.phase = "hub"; push(); }

  /* ---------- correction et points ---------- */
  function compute() {
    const c = S.cur, A = {}, T = {};
    for (const [n, x] of Object.entries(S.answers)) { A[n] = x.v; T[n] = x.t; }
    const R = { kind: c.kind, results: {}, pts: {}, gains: [0, 0], bonus: [0, 0], counts: {}, given: A, times: T, a: c.a, d: c.d };
    for (const v of Object.values(A)) R.counts[v] = (R.counts[v] || 0) + 1;
    const maxSize = Math.max(1, ...S.teams.map(t => t.members.length));
    const scale = t => maxSize / (t.members.length || 1);
    const players = S.teams.flatMap(t => t.members);
    if (SCORED(c.kind)) {
      const base = c.hard ? 3 : 2, dur = c.dur || SECS(c.kind);
      R.correct = c.correct;
      for (const n of players) {
        let ok = !(n in A) ? null : (c.kind === "libre" || c.kind === "nombre") ? isRight(c.kind, A[n], c.acc) : c.correct.includes(A[n]);
        if (ok !== null && n in S.over) ok = S.over[n];
        R.results[n] = ok;
        R.pts[n] = ok === null ? -1 : ok ? base * (0.5 + 0.5 * Math.max(0, 1 - T[n] / dur)) : 0;
      }
      S.teams.forEach((t, i) => {
        R.bonus[i] = t.members.length && t.members.every(n => R.results[n] === true) ? 1 : 0;
        R.gains[i] = t.members.reduce((s, n) => s + R.pts[n], 0) * scale(t) + R.bonus[i];
      });
      const fast = players.filter(n => R.results[n] === true).sort((a, b) => T[a] - T[b])[0];
      if (fast) R.fast = { n: fast, s: T[fast] / 1000 };
    } else if (c.kind === "qui") {
      const max = Math.max(0, ...Object.values(R.counts));
      R.top = max ? Object.keys(R.counts).filter(k => R.counts[k] === max) : [];
      for (const n of players) { R.results[n] = n in A ? R.top.includes(A[n]) : null; R.pts[n] = R.results[n] ? 1 : 0; }
      S.teams.forEach((t, i) => { R.gains[i] = t.members.reduce((s, n) => s + R.pts[n], 0) * scale(t); });
    } else if (c.kind === "depart") {
      const target = parseFloat(c.correct);
      let best = Infinity;
      for (const v of Object.values(A)) { const x = Math.abs(parseFloat(v) - target); if (!isNaN(x) && x < best) best = x; }
      R.top = Object.keys(A).filter(n => Math.abs(parseFloat(A[n]) - target) === best);
      for (const n of players) { R.results[n] = n in A ? R.top.includes(n) : null; R.pts[n] = R.results[n] ? 1 : 0; }
      S.teams.forEach((t, i) => { if (t.members.some(n => R.top.includes(n))) R.gains[i] = 1; });
    }
    return R;
  }
  function apply(R, sign) {
    S.teams.forEach((t, i) => t.score += sign * (R.gains[i] || 0));
    for (const [n, p] of Object.entries(R.pts || {})) { stat(n).pts += sign * p; if (R.results[n] === true && SCORED(R.kind)) stat(n).ok += sign; }
  }
  function reveal() { if (!S.cur) return; const R = compute(); apply(R, 1); S.nrev = (S.nrev || 0) + 1; S.reveal = R; S.cur.endsAt = null; S.phase = "reveal"; push(); SND.reveal(); }
  function flip(n) {
    if (!S.reveal || !SCORED(S.reveal.kind) || S.reveal.results[n] == null) return;
    apply(S.reveal, -1); S.over[n] = !S.reveal.results[n];
    const R = compute(); apply(R, 1); S.reveal = R; push();
  }
  function defiScore(pts) {
    const t = S.cur.team, size = S.teams[t].members.length || 1;
    const R = { kind: "defi", gains: t === 0 ? [pts, 0] : [0, pts], results: {}, pts: {} };
    S.teams[t].members.forEach(n => R.pts[n] = pts / size);
    apply(R, 1); S.nrev = (S.nrev || 0) + 1; S.reveal = R; S.phase = "reveal"; push();
  }
  function togglePause() {
    const c = S.cur, now = Date.now();
    if (!S.paused) {
      S.paused = true; S.pauseAt = now;
      if (c && S.phase === "question" && c.endsAt) { c.pauseRemain = Math.max(0, c.endsAt - now); c.endsAt = null; }
    } else {
      S.paused = false;
      if (c && S.phase === "question" && c.pauseRemain != null) { c.endsAt = now + c.pauseRemain; c.startAt += now - (S.pauseAt || now); c.pauseRemain = null; }
    }
    push();
  }
  function toHub(themeOver) {
    if (themeOver) { S.curTheme = null; S.turn = 1 - S.turn; }
    S.cur = null; S.answers = {}; S.reveal = null; S.phase = "hub"; push();
  }

  /* ---------- sons (synthétisés, sans fichier) ---------- */
  let ac = null, muted = false, lastTick = "", animTeams = false;
  try { muted = localStorage.getItem("quiz-son") === "off"; } catch (e) {}
  function audio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ac.state === "suspended") ac.resume(); return ac; }
  function note(f, at, dur, type, vol) {
    const a = audio(); if (!a || muted) return;
    const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + at;
    o.type = type || "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.25, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  const SND = {
    tick: () => note(1200, 0, 0.08, "square", 0.08),
    last: () => note(700, 0, 0.35, "square", 0.12),
    reveal: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.09, 0.45, "triangle", 0.22)),
    fanfare: () => [[523, 0], [523, .15], [523, .3], [659, .45], [784, .75], [659, 1.0], [784, 1.15], [1047, 1.4]].forEach(([f, t], i) => note(f, t, i === 7 ? 1.2 : 0.28, "triangle", 0.25)),
    pop: () => note(880, 0, 0.12, "sine", 0.15)
  };
  /* ---------- confettis ---------- */
  function confetti() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = document.createElement("div"); box.className = "confetti"; const cols = ["#c0263a", "#f2b632", "#fdf6ea", "#1f8a4c", "#3b6cf5", "#ff8fc0"];
    for (let i = 0; i < 160; i++) { const p = document.createElement("i"); p.style.left = Math.random() * 100 + "%"; p.style.background = cols[i % cols.length]; p.style.animationDelay = Math.random() * 1.5 + "s"; p.style.animationDuration = 2.8 + Math.random() * 2.5 + "s"; p.style.transform = `rotate(${Math.random() * 360}deg)`; if (i % 3 === 0) p.style.borderRadius = "50%"; box.appendChild(p); }
    document.body.appendChild(box); setTimeout(() => box.remove(), 7000);
  }
  function celebrate() { SND.fanfare(); confetti(); setTimeout(confetti, 1600); }

  /* ---------- rendu ---------- */
  const stage = () => $("stage"), bar = () => $("bar");
  function scores() {
    const live = S.teams.length && S.phase !== "lobby" && S.phase !== "teams" && S.phase !== "end";
    $("sc").innerHTML = (live ? `<span class="rnd">Manche ${S.round}</span>` : "") + S.teams.map((t, i) => `<div class="t${i === S.turn && S.phase === "hub" && !S.curTheme ? " turn" : ""}"><span style="width:12px;height:12px;border-radius:50%;background:${t.color}"></span>${esc(t.name)} <b>${fmt(t.score)}</b><button class="adj" data-adj="${i}:-1" aria-label="Retirer un point à ${esc(t.name)}">−</button><button class="adj" data-adj="${i}:1" aria-label="Ajouter un point à ${esc(t.name)}">+</button></div>`).join("")
      + `<button class="hb" data-act="sound" title="Sons">${muted ? "🔇" : "🔊"}</button>` + (live ? `<button class="hb" data-act="pause">${S.paused ? "▶ Reprendre" : "⏸ Pause"}</button><button class="hb stop" data-act="stop">⏹ Arrêter le jeu</button>` : "");
    const ov = $("pauseov"); if (ov) ov.hidden = !S.paused;
  }
  function playerUrl() { return location.href.replace(/animatrice\.html.*$/, "").replace(/[#?].*$/, ""); }
  let qrDone = "";
  function drawQR() {
    const el = $("qr"); if (!el) return;
    const url = playerUrl();
    if (qrDone === url && el.childElementCount) return;
    el.innerHTML = ""; qrDone = url;
    if (window.QRCode) new QRCode(el, { text: url, width: 320, height: 320, colorDark: "#14532d", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.M });
    else el.textContent = "QR code indisponible : partagez le lien ci-dessous.";
  }
  const demoNote = () => NET.mode === "demo" && !APERCU ? `<p class="demo">Mode démo : Supabase n'est pas encore configuré. Seuls les onglets de ce navigateur sont reliés (pratique pour tester).</p>` : "";
  const teamCards = (hl) => `<div class="teams">${S.teams.map((x, i) => `<div class="team" style="background:${x.color}${hl && i === S.turn ? ";outline:4px solid var(--gold)" : ""}"><div class="row" style="justify-content:space-between"><h2>${esc(x.name)}</h2><span class="pts">${fmt(x.score)}</span></div><div class="mem">${x.members.map(n => `<button class="swp" data-swap="${esc(n)}" title="Changer d'équipe"><div class="av">${avOf(n)}</div>${esc(n)}</button>`).join("")}</div></div>`).join("")}</div>`;
  function podium() {
    const r = ranking(); if (!r.length || !S.nrev) return `<p class="small">Le classement apparaîtra après la première question.</p>`;
    const top = r.slice(0, 3), order = [1, 0, 2].filter(i => top[i]);
    return `<div class="pod">${order.map(i => `<div class="pc p${i + 1}"><div class="av">${avOf(top[i].n)}</div><b>${esc(top[i].n)}</b><span>${fmt(top[i].pts)} pts</span><div class="step">${i + 1}</div></div>`).join("")}</div>
      ${r.length > 3 ? `<ol class="rest" start="4">${r.slice(3).map(x => `<li>${esc(x.n)} <span>${fmt(x.pts)} pts</span></li>`).join("")}</ol>` : ""}`;
  }

  function render() {
    scores();
    const st = stage(), b = bar(), P = S.phase;
    clearInterval(tick);
    if (P === "lobby") {
      const con = connected().length;
      st.innerHTML = `${demoNote()}<div class="lob"><div class="qr"><div id="qr"></div><div class="url">${esc(playerUrl())}</div></div>
      <div><div class="ny shine">🥂 Bonne année 2027 ! 🥂</div><h2 class="big">Scannez le QR code<br>et touchez <em>votre avatar</em></h2><p class="lead">Seuls les joueurs connectés seront répartis dans les équipes. Touche un avatar pour l'ajouter ou le retirer de la liste.</p>
      <div class="fam">${FAM.filter(p => p.n !== "Huguette").map(p => { const on = S.present.includes(p.n), cl = S.claims[p.n]; return `<button class="fp ${on ? "on" : "off"} ${cl ? "ok" : ""}" data-tog="${esc(p.n)}"><div class="av">${av(p)}</div><div class="n">${esc(p.n)}</div><div class="st">${on ? (cl ? "✓ connecté" : "en attente…") : "absent"}</div>${cl ? `<span class="free" data-free="${esc(p.n)}">libérer</span>` : ""}</button>`; }).join("")}</div></div></div>`;
      drawQR();
      b.innerHTML = `<span class="small" style="align-self:center">${con} connecté${con > 1 ? "s" : ""} sur ${S.present.length}</span><button class="btn gold" data-act="teams" ${con < 2 ? "disabled" : ""}>🎲 Tirer les équipes avec les ${con} connecté${con > 1 ? "s" : ""}</button><button class="btn ghost" data-act="reset">Nouvelle partie</button>`;
    } else if (P === "teams") {
      st.innerHTML = `<h2 class="big pop" style="text-align:center;margin-bottom:22px">Les équipes sont <em>tirées&nbsp;!</em></h2><div class="teams">${S.teams.map((t, i) => `<div class="team${animTeams ? " pop" : ""}" style="background:${t.color};animation-delay:${i * .3}s"><h2>${esc(t.name)}</h2><div class="mem">${t.members.map(n => `<button class="swp" data-swap="${esc(n)}" title="Changer d'équipe"><div class="av">${avOf(n)}</div>${esc(n)}</button>`).join("")}</div></div>`).join("")}</div><p class="lead" style="text-align:center;margin-top:16px">Touche un joueur pour le faire passer dans l'autre équipe.</p>`;
      animTeams = false;
      b.innerHTML = `<button class="btn ghost" data-act="teams">🎲 Re-tirer</button><button class="btn ghost" data-act="rename">Autres noms</button><button class="btn ghost" data-act="lobby">Retour</button><label class="rsel">Commencer à la manche <select id="startRound">${Array.from({ length: maxRounds() }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join("")}</select></label><button class="btn gold" data-act="start">C'est parti&nbsp;!</button>`;
    } else if (P === "hub") {
      const t = S.teams[S.turn], cur = S.curTheme && theme(S.curTheme) && left(S.curTheme) > 0 ? theme(S.curTheme) : null;
      if (S.curTheme && !cur) S.curTheme = null;
      const roundOver = !cur && Q.themes.every(th => left(th.name) === 0);
      const anyLeft = Q.themes.some(th => remAll(th.name) > 0);
      const head = roundOver
        ? `<h2 class="big">Manche ${S.round} <em>terminée&nbsp;!</em></h2><p class="lead">${anyLeft ? `Prêts pour la manche ${S.round + 1}&nbsp;? Les questions déjà posées ne reviendront pas, et elles deviennent plus difficiles.` : "Toutes les questions ont été jouées. Bravo à tous&nbsp;!"}</p>${anyLeft ? `<button class="btn gold xl" data-act="round">Lancer la manche ${S.round + 1} ➜</button>` : `<button class="btn gold xl" data-act="end">🏆 Voir le podium</button>`}`
        : cur
        ? `<h2 class="big">Thème en cours : <em>${esc(cur.name)}</em></h2><p class="lead">Question ${(S.rdone[cur.name] || 0) + 1} sur ${roundTotal(cur.name)} pour cette manche. On termine le thème avant d'en choisir un autre.</p><button class="btn gold xl" data-act="nextq">Question suivante ➜</button>`
        : `<h2 class="big"><em>${esc(t ? G(t.name).a : "")}</em> de choisir un thème</h2>`;
      st.innerHTML = `<div class="hubg"><div>${teamCards(!cur)}<div style="margin-top:24px">${head}</div>
      <div class="themes">${Q.themes.map(th => { const l = left(th.name); return `<button class="th" style="background:${th.color}" data-th="${esc(th.name)}" ${l && !cur ? "" : "disabled"}>${esc(th.name)}<small>${l ? `${l} question${l > 1 ? "s" : ""} dans cette manche` : remAll(th.name) ? "joué ✓ (manche suivante)" : "terminé ✓"}</small></button>`; }).join("")}</div>
      <h3 class="sub">Intermèdes, à tout moment</h3><div class="themes">
      ${Q.qui.qs.length ? `<button class="th" style="background:${Q.qui.color}" data-k="qui" ${left("qui") ? "" : "disabled"}>Qui est le plus susceptible de…<small>${left("qui") ? `Tout le monde vote · ${left("qui")} restante${left("qui") > 1 ? "s" : ""}` : "terminé ✓"}</small></button>` : ""}
      ${Q.defi.qs.length ? "" : "<!--"}<button class="th" style="background:${Q.defi.color}" data-k="defi" ${left("defi") ? "" : "disabled"}>Défi rigolo<small>${esc(t ? t.name : "")} ${t && G(t.name).pl ? "jouent" : "joue"}</small></button>${Q.defi.qs.length ? "" : "-->"}</div></div>
      <aside class="rk"><h3>Classement des joueurs</h3>${podium()}</aside></div>`;
      const absent = FAM.filter(p => p.n !== "Huguette" && !S.present.includes(p.n));
      b.innerHTML = `${cur ? `<button class="btn ghost" data-act="drop">Abandonner ce thème</button>` : `<button class="btn gold" data-act="rand">🎲 Thème au hasard</button>`}<button class="btn ghost" data-k="depart">Départage</button>${absent.length ? `<select id="late" class="btn ghost" style="background:transparent;color:#fff"><option value="">+ Ajouter un joueur…</option>${absent.map(p => `<option>${esc(p.n)}</option>`).join("")}</select>` : ""}<button class="btn red" data-act="end">🏆 Fin de partie</button>`;
    } else if (P === "question" || P === "reveal") {
      renderQ(st, b);
    } else if (P === "end") {
      const order = S.teams.slice().sort((a, b) => b.score - a.score);
      const tie = S.teams.length === 2 && Math.abs(S.teams[0].score - S.teams[1].score) < 1e-9;
      const [de, rest] = deSplit(order[0].name);
      st.innerHTML = `<h2 class="big pop" style="text-align:center">${tie ? "Égalité parfaite&nbsp;! Place au <em>départage</em>" : `Victoire ${esc(de)} <em>${esc(rest)}</em>&nbsp;!`}</h2>
      <div class="podium" style="margin-top:24px">${order.map((t, k) => `<div class="team pop" style="background:${t.color};animation-delay:${k * .25}s"><div class="row" style="justify-content:space-between"><h2>${k || tie ? "" : "🏆 "}${esc(t.name)}</h2><span class="pts">${fmt(t.score)}</span></div><div class="mem">${t.members.map(n => `<div><div class="av">${avOf(n)}</div>${esc(n)}</div>`).join("")}</div></div>`).join("")}</div>
      <h2 style="margin-top:30px;font-size:28px;color:var(--gold)">Le podium des joueurs</h2>${podium()}`;
      b.innerHTML = `${tie ? `<button class="btn gold" data-k="depart">Carte de départage</button>` : ""}<button class="btn ghost" data-act="hub">Revenir au jeu</button><button class="btn gold" data-act="reset">🔄 Nouvelle partie</button>`;
    }
  }

  let tick = null;
  function renderQ(st, b) {
    const c = S.cur, R = S.reveal, P = S.phase;
    if (!c) { S.phase = "hub"; return render(); }
    const secs = c.dur ? Math.round(c.dur / 1000) : 0;
    const typ = { qcm: "Choix multiple", vf: "Vrai ou faux", libre: "Réponse à écrire", nombre: "Réponse en chiffres", qui: "Vote", depart: "Réponse en chiffres", defi: "Défi" }[c.kind];
    const head = `<div class="qhead"><span class="qband" style="background:${c.color}">${esc(c.theme)} · ${c.n}/${c.total}</span><span class="pill" style="background:rgba(255,255,255,.14);color:#fff">${typ}</span>${secs ? `<span class="pill" style="background:#fff;color:var(--ink)">⏱ ${secs} s pour répondre</span>` : ""}${c.hard ? `<span class="pill hard">★ difficile · 3 pts</span>` : ""}${c.kind === "defi" ? `<span class="pill" style="background:${S.teams[c.team].color}">${esc(S.teams[c.team].name)} ${G(S.teams[c.team].name).pl ? "jouent" : "joue"}</span>` : ""}</div>`;
    const answered = Object.keys(S.answers);
    const players = S.teams.flatMap(t => t.members);
    let body = "";
    if (c.kind === "qcm" && c.av) {
      body = `<div class="vote">${c.opts.map(n => { const cls = P === "reveal" ? (c.correct.includes(n) ? "good" : "bad") : ""; const cnt = P === "reveal" ? `<span class="small" style="color:#fff">${R.counts[n] || 0} vote${(R.counts[n] || 0) > 1 ? "s" : ""}</span>` : ""; return `<div class="op ${cls}"><div class="av">${avOf(n)}</div>${esc(n)}${cnt}</div>`; }).join("")}</div>`;
    } else if (c.kind === "qcm" || c.kind === "vf") {
      body = `<div class="opts">${c.opts.map((o, i) => { const cls = P === "reveal" ? (c.correct.includes(o) ? "good" : "bad") : ""; const cnt = P === "reveal" ? `<span class="cnt">${R.counts[o] || 0} vote${(R.counts[o] || 0) > 1 ? "s" : ""}</span>` : ""; return `<div class="op ${cls}"><span class="k" style="background:${OPCOL[i]}">${LETTERS[i]}</span>${esc(o)}${cnt}</div>`; }).join("")}</div>`;
    } else if (c.kind === "qui" && c.txt) {
      body = `<div class="opts">${c.opts.map((o, i) => { const top = P === "reveal" && R.top.includes(o); const cnt = P === "reveal" ? `<span class="cnt">${R.counts[o] || 0} vote${(R.counts[o] || 0) > 1 ? "s" : ""}</span>` : ""; return `<div class="op ${top ? "good" : P === "reveal" ? "bad" : ""}"><span class="k" style="background:${OPCOL[i]}">${LETTERS[i]}</span>${esc(o)}${cnt}</div>`; }).join("")}</div>`;
    } else if (c.kind === "qui") {
      body = `<div class="vote">${c.opts.map(n => { const top = P === "reveal" && R.top.includes(n); const cnt = P === "reveal" ? `<span class="small" style="color:#fff">${R.counts[n] || 0} vote${(R.counts[n] || 0) > 1 ? "s" : ""}</span>` : ""; return `<div class="op ${top ? "good" : P === "reveal" ? "bad" : ""}"><div class="av">${avOf(n)}</div>${esc(n)}${cnt}</div>`; }).join("")}</div>`;
    } else if ((c.kind === "libre" || c.kind === "nombre" || c.kind === "depart") && P === "question") {
      body = `<p class="lead">${c.kind === "libre" ? "Chacun écrit sa réponse sur son téléphone." : "Chacun tape un nombre sur son téléphone."}${c.kind === "depart" ? " La réponse la plus proche gagne." : ""}</p>`;
    } else if (c.kind === "defi" && P === "question") {
      body = `<p class="lead">L'autre équipe donne une note de 0 à 3 points.</p>`;
    }
    const timer = c.endsAt && P === "question" ? `<div class="trow"><div class="timer"><span id="tbar" style="width:100%"></span></div><span class="tnum" id="tsec"></span></div>` : "";
    const whoRow = P === "question" && c.kind !== "defi" ? `<div class="who">${players.map(n => `<div class="w ${answered.includes(n) ? "done" : ""}"><div class="av">${avOf(n)}</div>${esc(n)}</div>`).join("")}</div>` : "";
    let after = "";
    if (P === "reveal" && R) {
      if (R.a && R.kind !== "qui" && R.kind !== "defi") after += `<div class="ans pop">Réponse : <b>${esc(R.a)}</b> ${esc(R.d || "")}</div>`;
      if (R.kind === "qui") after += `<div class="ans pop">${R.top.length ? `${c.txt ? "La famille a choisi" : "Le plus désigné"} : <b>${R.top.map(esc).join(" et ")}</b>` : "Personne n'a voté&nbsp;!"}${c.d ? ` <span class="small">${esc(c.d)}</span>` : ""}</div>`;
      if (R.kind !== "defi") after += table(R, c);
      after += `<div class="gains">${S.teams.map((t, i) => `<div style="background:${t.color}">${esc(t.name)} : ${sgn(R.gains[i] || 0)}${R.bonus && R.bonus[i] ? " (bonus unanimité&nbsp;!)" : ""}</div>`).join("")}${R.fast ? `<div style="background:#3a2600;color:var(--gold)">⚡ Plus rapide : ${esc(R.fast.n)} (${fmt(R.fast.s)} s)</div>` : ""}</div>`;
    }
    st.innerHTML = `${head}<div class="qtext">${esc(c.q)}</div>${body}${timer}${whoRow}${after}`;
    if (P === "question") {
      if (c.kind === "defi") b.innerHTML = `<span class="small" style="align-self:center">Note de l'autre équipe :</span><div class="ptsbtn">${[0, 1, 2, 3].map(p => `<button class="btn gold" data-defi="${p}">${p}</button>`).join("")}</div><button class="btn ghost" data-act="cancel">Annuler</button>`;
      else b.innerHTML = `<span class="small" style="align-self:center">${answered.length}/${players.length} réponses</span><button class="btn ghost" data-act="plus">+10 s</button><button class="btn ghost" data-act="cancel">Annuler la question</button><button class="btn gold" data-act="reveal">Révéler la réponse</button>`;
    } else {
      const inTheme = S.curTheme && c.theme === S.curTheme;
      const more = inTheme && left(S.curTheme) > 0;
      b.innerHTML = inTheme
        ? (more ? `<button class="btn ghost" data-act="hub">Voir les scores</button><button class="btn gold" data-act="nextq">Question suivante ➜</button>` : `<button class="btn gold" data-act="themeover">Thème terminé&nbsp;! Choisir le suivant ➜</button>`)
        : `<button class="btn gold" data-act="hub">Continuer ➜</button>`;
      if (SCORED(c.kind) && (c.kind === "libre" || c.kind === "nombre")) b.insertAdjacentHTML("afterbegin", `<span class="small" style="align-self:center">Touche ✓ ou ✗ pour corriger une réponse</span>`);
    }
    if (P === "reveal") { const el = st.querySelector(".gains"); if (el) setTimeout(() => el.scrollIntoView({ block: "end", behavior: "smooth" }), 400); }
    if (P === "question" && c.endsAt) {
      const total = c.dur;
      const up = () => { const r = Math.max(0, c.endsAt - Date.now()); const tb = $("tbar"), ts = $("tsec"); if (tb) tb.style.width = Math.min(100, r / total * 100) + "%"; if (ts) ts.textContent = r > 0 ? Math.ceil(r / 1000) + " s" : "Temps écoulé"; const sec = Math.ceil(r / 1000), key = c.qid + ":" + sec; if (key !== lastTick && sec <= 5) { lastTick = key; if (sec > 0) SND.tick(); else SND.last(); } if (!r) clearInterval(tick); };
      up(); tick = setInterval(up, 250);
    }
  }
  /* qui a répondu quoi, équipe par équipe */
  function table(R, c) {
    const canFix = c.kind === "libre" || c.kind === "nombre";
    return `<div class="rt">${S.teams.map(t => `<div class="rcol"><h3 style="color:${t.color === "#1d3f7a" ? "#9db8ff" : "#ff9aa6"}">${esc(t.name)}</h3>${t.members.map(n => {
      const r = R.results[n], has = n in R.given, ans = has ? R.given[n] : "—";
      const mark = r === true ? `<span class="mk y">✓</span>` : r === false ? `<span class="mk n">✗</span>` : `<span class="mk z">⏱</span>`;
      const pts = R.pts && n in R.pts ? `<span class="rp ${R.pts[n] < 0 ? "neg" : ""}">${sgn(R.pts[n])}</span>` : "";
      const time = has && R.times && R.times[n] != null ? `<span class="rtm">${fmt(R.times[n] / 1000)} s</span>` : `<span class="rtm">${has ? "" : "pas répondu"}</span>`;
      return `<div class="rl"><div class="av">${avOf(n)}</div><b>${esc(n)}</b><span class="ra">${esc(ans)}</span>${time}${canFix && has ? `<button class="fix" data-flip="${esc(n)}" aria-label="Corriger la réponse de ${esc(n)}">${mark}</button>` : mark}${pts}</div>`;
    }).join("")}</div>`).join("")}</div>`;
  }

  /* ---------- actions ---------- */
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-act],[data-tog],[data-free],[data-th],[data-k],[data-defi],[data-adj],[data-flip],[data-swap]");
    if (!t || $("app").hidden) return;
    if (S.paused && t.dataset.act !== "pause" && t.dataset.act !== "stop" && !t.dataset.adj) return;
    if (t.dataset.free) { e.stopPropagation(); delete S.claims[t.dataset.free]; return push(); }
    if (t.dataset.tog) { const n = t.dataset.tog; S.present = S.present.includes(n) ? S.present.filter(x => x !== n) : S.present.concat(n); return push(); }
    if (t.dataset.flip) return flip(t.dataset.flip);
    if (t.dataset.swap) { SND.pop(); return swapPlayer(t.dataset.swap); }
    if (t.dataset.th) return startTheme(t.dataset.th);
    if (t.dataset.k) return inter(t.dataset.k);
    if (t.dataset.defi) return defiScore(+t.dataset.defi);
    if (t.dataset.adj) { const [i, d] = t.dataset.adj.split(":").map(Number); S.teams[i].score += d; return push(); }
    const a = t.dataset.act;
    if (a === "teams") { animTeams = true; drawTeams(); SND.reveal(); }
    else if (a === "rename") { const nm = shuffle(TEAMNAMES.filter(x => !S.teams.some(t => t.name === x))).slice(0, 2); S.teams.forEach((t, i) => t.name = nm[i]); push(); }
    else if (a === "lobby") { S.phase = "lobby"; push(); }
    else if (a === "start") { const sel = $("startRound"); startAtRound(sel ? +sel.value : 1); toHub(false); }
    else if (a === "hub") toHub(false);
    else if (a === "nextq") nextInTheme();
    else if (a === "themeover") toHub(true);
    else if (a === "drop") toHub(true);
    else if (a === "rand") { const list = Q.themes.filter(th => left(th.name)); if (list.length) startTheme(list[Math.floor(Math.random() * list.length)].name); }
    else if (a === "reveal") reveal();
    else if (a === "plus") { if (S.cur && S.cur.endsAt) { S.cur.endsAt = Math.max(S.cur.endsAt, Date.now()) + 10000; S.cur.dur += 10000; push(); } }
    else if (a === "cancel") cancelQ();
    else if (a === "end") { S.phase = "end"; S.cur = null; S.paused = false; push(); celebrate(); }
    else if (a === "sound") { muted = !muted; try { localStorage.setItem("quiz-son", muted ? "off" : "on"); } catch (x) {} render(); if (!muted) SND.pop(); }
    else if (a === "round") { S.round++; S.rdone = {}; S.curTheme = null; S.turn = 1 - S.turn; push(); }
    else if (a === "pause") togglePause();
    else if (a === "stop") { if (t.dataset.sure) { if (S.cur && S.phase === "question") cancelQ(); S.phase = "end"; S.cur = null; S.paused = false; push(); celebrate(); } else { t.dataset.sure = "1"; t.textContent = "Sûre ? Toucher pour arrêter"; setTimeout(() => { if (t.isConnected) { delete t.dataset.sure; t.textContent = "⏹ Arrêter le jeu"; } }, 4000); } }
    else if (a === "reset") { if (t.dataset.sure) { S = fresh(); push(); } else { t.dataset.sure = "1"; t.textContent = "Sûre ? Toucher pour tout effacer"; setTimeout(() => { if (t.isConnected) { delete t.dataset.sure; t.textContent = "🔄 Nouvelle partie"; } }, 4000); } }
  });
  document.addEventListener("change", e => { if (e.target.id === "late" && e.target.value) addLate(e.target.value); });

  /* ---------- code secret ---------- */
  function open() { $("gate").hidden = true; $("app").hidden = false; render(); NET.send("state", pub()); }
  if (APERCU) open();
  else { try { if (sessionStorage.getItem("quiz-host-ok") === C.room) open(); } catch (e) {} }
  $("gf").addEventListener("submit", e => {
    e.preventDefault();
    if ($("pin").value.trim() === String(C.hostPin)) { try { sessionStorage.setItem("quiz-host-ok", C.room); } catch (x) {} open(); }
    else $("gerr").hidden = false;
  });
})();
