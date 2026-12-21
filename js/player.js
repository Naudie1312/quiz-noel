/* Page joueur : choisit son avatar, découvre son équipe et répond depuis son téléphone. */
(function () {
  const C = window.QUIZ_CONFIG, FAM = window.FAMILY, av = window.avatar;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const person = n => FAM.find(p => p.n === n) || (window.EXTRA_PEOPLE || []).find(p => p.n === n);
  const avOf = n => (person(n) ? av(person(n)) : "");
  const G = n => /^Les /.test(n) ? { pl: true } : {};
  const fmt = x => (Math.round(x * 10) / 10).toString().replace(".", ",");
  const LETTERS = ["A", "B", "C", "D"], OPCOL = ["#c0263a", "#1d3f7a", "#b5700a", "#0d7680"];
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  /* ?test=1, ?test=2… : plusieurs joueurs dans le même navigateur (pour tester en mode démo) */
  const slot = new URLSearchParams(location.search).get("test") || "";
  const K = "quiz-player-" + C.room + (slot ? "-t" + slot : "");
  let pid = store.get(K + "-pid");
  if (!pid) { pid = Math.random().toString(36).slice(2) + Date.now().toString(36); store.set(K + "-pid", pid); }
  let myName = new URLSearchParams(location.search).has("apercu") ? "" : (store.get(K + "-name") || "");
  let reclaimed = null;
  let S = null, sig = "", deadline = 0, myAns = {}, tick = null, wanted = null, seenTeams = false;

  NET.onStatus(st => { const n = $("net"); n.className = "status " + st; n.textContent = st === "ok" ? "Connecté au jeu" : st === "demo" ? "Mode démo" : "Connexion perdue…"; });
  NET.on("state", st => {
    if (!st) return;
    if (S && S.gid !== st.gid) { myAns = {}; }
    S = st;
    if (st.cur && st.cur.remain != null) deadline = Date.now() + st.cur.remain;
    if (myName && st.claims[myName] !== pid && wanted !== myName) { if (st.claims[myName] || reclaimed === st.gid || !st.present.includes(myName)) { myName = ""; store.set(K + "-name", ""); } }
    if (wanted && st.claims[wanted] === pid) { myName = wanted; wanted = null; reclaimed = st.gid; store.set(K + "-name", myName); }
    else if (wanted && st.claims[wanted] && st.claims[wanted] !== pid) wanted = null;
    if (myName && !st.claims[myName] && st.present.includes(myName) && reclaimed !== st.gid) { reclaimed = st.gid; NET.send("claim", { pid, name: myName }); }
    render();
  });
  NET.ready.then(() => NET.send("hello", { pid }));
  setInterval(() => { if (!S) NET.send("hello", { pid }); }, 3000);

  const teamIdx = () => S.teams.findIndex(t => t.members.includes(myName));
  function header() {
    $("me").innerHTML = myName ? `<div class="av">${avOf(myName)}</div>${esc(myName)}<button class="chg" data-chg="1" title="Changer de joueur">↺</button>` : "";
  }
  function mini() {
    if (!S.teams.length) return "";
    return `<div class="mini">${S.teams.map(t => `<div style="background:${t.color}">${esc(t.name)}<b>${fmt(t.score)}</b></div>`).join("")}</div>`;
  }
  const SCORED = k => k === "qcm" || k === "vf" || k === "libre" || k === "nombre";
  /* classement individuel : podium + sa propre place */
  function rankBox() {
    const r = S.rank || []; if (!r.length) return "";
    const me = r.findIndex(x => x.n === myName);
    const top = r.slice(0, 3), order = [1, 0, 2].filter(i => top[i]);
    return `<div class="rk"><h3>Classement des joueurs</h3><div class="pod">${order.map(i => `<div class="pc p${i + 1}${top[i].n === myName ? " me" : ""}"><div class="av">${avOf(top[i].n)}</div><b>${esc(top[i].n)}</b><span>${fmt(top[i].pts)} pts</span><div class="step">${i + 1}</div></div>`).join("")}</div>${me >= 0 ? `<p class="mine">Tu es <b>${me + 1}${me ? "e" : "er"}</b> sur ${r.length} avec <b>${fmt(r[me].pts)} pts</b></p>` : ""}</div>`;
  }
  function signature() {
    const c = S.cur;
    return [S.gid, S.phase, S.paused, S.round, myName, JSON.stringify(S.claims), JSON.stringify(S.present), JSON.stringify(S.teams.map(t => [t.name, t.members, t.score])), c ? c.qid : "", S.reveal ? JSON.stringify([S.reveal.results, S.reveal.pts]) : 0, JSON.stringify(S.rank || []), S.curTheme, wanted, (S.answered || []).includes(myName)].join("|");
  }
  function render() {
    header();
    if (!S) return;
    const sg = signature(); if (sg === sig) return; sig = sg;
    const v = $("view");
    clearInterval(tick);
    const mine = myName && S.claims[myName] === pid;
    if (!mine) {
      v.innerHTML = `<h2>Qui es-tu&nbsp;?</h2><p class="hint">Touche <strong>ton</strong> avatar pour rejoindre la partie.</p>
      <div class="grid">${S.present.map(n => { const taken = S.claims[n] && S.claims[n] !== pid; return `<button class="pp" data-pick="${esc(n)}" ${taken ? "disabled" : ""}><div class="av">${avOf(n)}</div>${esc(n)}${taken ? "<small>déjà pris</small>" : wanted === n ? "<small>connexion…</small>" : ""}</button>`; }).join("")}</div>`;
      return;
    }
    if (S.paused) { v.innerHTML = `<div class="card pop"><div style="font-size:56px">⏸</div><h2>Petite pause</h2><p class="wait dots">Le jeu reprend bientôt</p></div>${S.teams.length ? mini() : ""}`; return; }
    const ti = teamIdx(), team = S.teams[ti];
    if (S.phase === "lobby" || (!team && S.phase !== "end")) {
      v.innerHTML = `<div class="card pop"><div class="av">${avOf(myName)}</div><h2>Bienvenue ${esc(myName)}&nbsp;!</h2><p class="wait dots">On attend le tirage des équipes</p></div>`;
      return;
    }
    if (S.phase === "teams" || (S.phase === "hub" && !seenTeams)) {
      v.innerHTML = `<p class="hint" style="text-align:center;font-weight:800">Roulement de tambour…</p><div class="team pop" style="background:${team.color};animation-delay:.4s"><p style="margin:0;font-weight:800">Ton équipe</p><h3>${esc(team.name)}</h3><div class="mem">${team.members.map(n => `<div><div class="av">${avOf(n)}</div>${esc(n)}</div>`).join("")}</div></div>`;
      if (S.phase === "hub") { seenTeams = true; setTimeout(() => { sig = ""; render(); }, 3500); }
      return;
    }
    seenTeams = true;
    if (S.phase === "hub") {
      const msg = !S.curTheme && S.round ? `Manche ${S.round} : ${S.turn === ti ? "à ton équipe de choisir le thème" : "l'autre équipe choisit le thème"}` : S.curTheme ? `Thème en cours : ${esc(S.curTheme)}. Prochaine question` : S.turn === ti ? "À ton équipe de choisir le thème" : "L'autre équipe choisit le thème";
      v.innerHTML = `<div class="card"><h2>${esc(team.name)}</h2><p class="wait dots">${msg}</p></div>${mini()}${rankBox()}`;
      return;
    }
    if (S.phase === "end") {
      const order = S.teams.slice().sort((a, b) => b.score - a.score);
      const tie = S.teams.length === 2 && S.teams[0].score === S.teams[1].score;
      const won = !tie && order[0].members.includes(myName);
      if (won && !window.__confetti) { window.__confetti = 1; confetti(); setTimeout(confetti, 1600); }
      v.innerHTML = `<div class="res ${tie ? "m" : won ? "y" : "n"} pop"><div class="disp">${tie ? "Égalité&nbsp;!" : won ? "Victoire&nbsp;! 🏆" : "Bravo quand même&nbsp;!"}</div><p style="margin:6px 0 0">${tie ? "Place au départage…" : `${esc(order[0].name)} ${G(order[0].name).pl ? "remportent" : "remporte"} le quiz`}</p></div>${mini()}${rankBox()}`;
      return;
    }
    const c = S.cur; if (!c) return;
    const R = S.phase === "reveal" ? S.reveal : null;
    const secs = c.dur ? Math.round(c.dur / 1000) : 0;
    const head = `<div class="qb"><span class="t" style="background:${c.color}">${esc(c.theme)}</span>${secs ? `<span class="pill" style="background:var(--ink);color:#fff">⏱ ${secs} s pour répondre</span>` : ""}${c.hard ? `<span class="pill hard">★ 3 pts</span>` : ""}</div><div class="q">${esc(c.q)}</div>`;
    const tbar = S.phase === "question" && c.remain != null ? `<div class="trow"><div class="timer"><span id="tb"></span></div><span class="tnum" id="tn"></span></div>` : "";
    const sent = myAns[c.qid];
    const playing = S.phase === "question";
    let body = "";
    if (c.kind === "qcm" && c.av) {
      body = `${tbar}<div class="vote${c.opts.length === 4 ? " four" : ""}">${c.opts.map(n => { let cls = sent === n ? "sel" : ""; if (R) cls = R.correct.includes(n) ? "good" : sent === n ? "sel bad" : "bad"; return `<button class="op ${cls}" data-ans="${esc(n)}" ${playing ? "" : "disabled"}><div class="av">${avOf(n)}</div>${esc(n)}</button>`; }).join("")}</div>`;
    } else if (c.kind === "qcm" || c.kind === "vf") {
      body = `${tbar}<div class="opts">${c.opts.map((o, i) => { let cls = sent === o ? "sel" : ""; if (R) cls = R.correct.includes(o) ? "good" : sent === o ? "sel bad" : "bad"; return `<button class="op ${cls}" data-ans="${esc(o)}" ${playing ? "" : "disabled"}><span class="k" style="background:${OPCOL[i]}">${LETTERS[i]}</span>${esc(o)}</button>`; }).join("")}</div>`;
    } else if (c.kind === "qui" && c.txt) {
      body = `${tbar}<div class="opts">${c.opts.map((o, i) => { let cls = sent === o ? "sel" : ""; if (R) cls = R.top.includes(o) ? "good" : sent === o ? "sel bad" : "bad"; return `<button class="op ${cls}" data-ans="${esc(o)}" ${playing ? "" : "disabled"}><span class="k" style="background:${OPCOL[i]}">${LETTERS[i]}</span>${esc(o)}</button>`; }).join("")}</div>`;
    } else if (c.kind === "qui") {
      body = `${tbar}<div class="vote">${c.opts.map(n => { let cls = sent === n ? "sel" : ""; if (R) cls = R.top.includes(n) ? "good" : "bad"; return `<button class="op ${cls}" data-ans="${esc(n)}" ${playing ? "" : "disabled"}><div class="av">${avOf(n)}</div>${esc(n)}</button>`; }).join("")}</div>`;
    } else if (c.kind === "depart" || c.kind === "libre" || c.kind === "nombre") {
      const num = c.kind !== "libre";
      body = playing ? `${tbar}<form class="num" id="nf"><input id="nv" ${num ? 'type="number" inputmode="decimal"' : 'type="text" autocomplete="off" autocapitalize="off" spellcheck="false"'} placeholder="${num ? "Un nombre" : "Ta réponse"}" value="${sent ? esc(sent) : ""}" aria-label="Ta réponse"><button class="btn red">Envoyer</button></form>` : (sent != null ? `<div class="ansbox">Ta réponse : <b style="color:var(--ink)">${esc(sent)}</b></div>` : "");
    } else if (c.kind === "defi") {
      const tm = S.teams[c.team];
      body = `<div class="card" style="background:${tm.color};color:#fff;border:0"><b>${esc(tm.name)}</b> ${G(tm.name).pl ? "relèvent" : "relève"} le défi&nbsp;!</div>`;
    }
    let foot = "";
    if (playing && c.kind !== "defi") foot = sent != null ? `<p class="sent">✓ Réponse envoyée${c.kind === "libre" || c.kind === "nombre" || c.kind === "depart" ? ` : « ${esc(sent)} »` : ""} (tu peux encore changer)</p>` : `<p class="hint" style="text-align:center;margin-top:12px">Vite&nbsp;! Plus tu réponds vite, plus ton équipe gagne de points.</p>`;
    if (R) {
      if (SCORED(R.kind) || R.kind === "qui" || R.kind === "depart") {
        const ok = R.results[myName], pt = R.pts ? R.pts[myName] : undefined;
        const ptTxt = SCORED(R.kind) && pt != null ? `<p style="margin:4px 0 0;font-weight:800">${pt > 0 ? "+" + fmt(pt) + " point" + (Math.round(pt * 10) / 10 >= 2 ? "s" : "") + " pour ton équipe" : pt < 0 ? "−1 point pour ton équipe" : "0 point"}</p>` : "";
        const title = ok === true ? "Bien joué&nbsp;! 🎉" : ok === null ? "Trop tard&nbsp;! ⏱" : R.kind === "qui" ? "Pas le même avis…" : "Raté…";
        foot = `<div class="res ${ok ? "y" : "n"} pop" style="margin-top:14px"><div class="disp">${title}</div>${ptTxt}${R.fast && R.fast.n === myName ? `<p style="margin:4px 0 0">⚡ Le plus rapide de tous&nbsp;!</p>` : ""}</div>`;
        if (R.a) foot += `<div class="ansbox">Réponse : <b>${esc(R.a)}</b> ${esc(R.d || "")}</div>`;
        if (R.kind === "qui") foot += `<div class="ansbox">Le plus désigné : <b>${R.top.map(esc).join(" et ") || "personne"}</b></div>`;
      }
      foot += mini() + rankBox();
    }
    v.innerHTML = head + body + foot;
    const nf = $("nf");
    if (nf) nf.addEventListener("submit", e => { e.preventDefault(); const x = $("nv").value.trim(); if (x) answer(x); });
    if (playing && $("tb")) {
      const total = c.dur || 7000;
      const up = () => { const r = Math.max(0, deadline - Date.now()); const tb = $("tb"), tn = $("tn"); if (tb) tb.style.width = Math.min(100, r / total * 100) + "%"; if (tn) tn.textContent = r ? Math.ceil(r / 1000) + " s" : "Fini"; if (!r) { clearInterval(tick); document.querySelectorAll("[data-ans],#nf button,#nv").forEach(b => b.disabled = true); } };
      up(); tick = setInterval(up, 250);
    }
  }
  function confetti() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = document.createElement("div"); box.className = "confetti"; const cols = ["#c0263a", "#f2b632", "#14532d", "#1f8a4c", "#3b6cf5", "#ff8fc0"];
    for (let i = 0; i < 90; i++) { const q = document.createElement("i"); q.style.left = Math.random() * 100 + "%"; q.style.background = cols[i % cols.length]; q.style.animationDelay = Math.random() * 1.5 + "s"; q.style.animationDuration = 2.5 + Math.random() * 2.5 + "s"; if (i % 3 === 0) q.style.borderRadius = "50%"; box.appendChild(q); }
    document.body.appendChild(box); setTimeout(() => box.remove(), 7000);
  }
  function answer(val) {
    const c = S && S.cur; if (!c || S.phase !== "question") return;
    if (deadline && Date.now() > deadline) return;
    myAns[c.qid] = val; sig = "";
    NET.send("ans", { pid, name: myName, qid: c.qid, v: val });
    render();
  }

  document.addEventListener("click", e => {
    const cg = e.target.closest("[data-chg]");
    if (cg) {
      if (cg.dataset.sure) { NET.send("unclaim", { pid, name: myName }); myName = ""; wanted = null; store.set(K + "-name", ""); sig = ""; render(); }
      else { cg.dataset.sure = "1"; cg.textContent = "Pas moi ? Toucher encore"; cg.classList.add("on"); setTimeout(() => { if (cg.isConnected) { delete cg.dataset.sure; cg.textContent = "↺"; cg.classList.remove("on"); } }, 4000); }
      return;
    }
    const p = e.target.closest("[data-pick]");
    if (p) { const n = p.dataset.pick; $("dAv").innerHTML = avOf(n); $("dT").textContent = `Tu es bien ${n} ?`; $("dlg").hidden = false; $("dYes").dataset.n = n; return; }
    const a = e.target.closest("[data-ans]");
    if (a && !a.disabled) answer(a.dataset.ans);
  });
  $("dNo").onclick = () => { $("dlg").hidden = true; };
  $("dYes").onclick = () => { const n = $("dYes").dataset.n; $("dlg").hidden = true; wanted = n; sig = ""; NET.send("claim", { pid, name: n }); render(); };
})();
