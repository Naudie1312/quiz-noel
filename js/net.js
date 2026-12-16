/* Canal de communication entre les téléphones et l'animatrice.
   - Avec Supabase configuré : Supabase Realtime (diffusion, aucune table nécessaire).
   - Sans configuration : mode démo, qui ne relie que les onglets d'un même navigateur. */
(function () {
  const C = window.QUIZ_CONFIG || {};
  const listeners = {};
  let statusCb = () => {}, lastStatus = null;
  const setStatus = st => { lastStatus = st; statusCb(st); };
  const emit = (ev, data) => (listeners[ev] || []).forEach(fn => { try { fn(data); } catch (e) { console.error(e); } });

  const NET = {
    mode: "demo",
    on(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); },
    onStatus(fn) { statusCb = fn; if (lastStatus) fn(lastStatus); },
    send() {},
    ready: null
  };

  /* Aperçu : les pages sont dans des cadres d'une même page, qui relaie les messages */
  const relay = new URLSearchParams(location.search).has("apercu") && window.parent !== window;
  if (relay) {
    NET.mode = "demo";
    window.addEventListener("message", ev => { const p = ev.data && ev.data.quizRelay; if (p && p.t) emit(p.t, p.d); });
    NET.send = (t, d) => window.parent.postMessage({ quizRelay: { t, d } }, "*");
    NET.ready = Promise.resolve();
    setTimeout(() => setStatus("demo"), 0);
    window.NET = NET;
    return;
  }
  const useSupabase = C.supabaseUrl && C.supabaseAnonKey && window.supabase && window.supabase.createClient;
  if (useSupabase) {
    NET.mode = "live";
    const client = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey, { realtime: { params: { eventsPerSecond: 20 } } });
    const ch = client.channel("quiz:" + C.room, { config: { broadcast: { self: false, ack: false } } });
    ch.on("broadcast", { event: "msg" }, ({ payload }) => { if (payload && payload.t) emit(payload.t, payload.d); });
    let ok = false;
    const queue = [];
    NET.send = (t, d) => {
      const m = { type: "broadcast", event: "msg", payload: { t, d } };
      if (ok) ch.send(m); else queue.push(m);
    };
    NET.ready = new Promise(res => {
      ch.subscribe(st => {
        if (st === "SUBSCRIBED") { ok = true; setStatus("ok"); queue.splice(0).forEach(m => ch.send(m)); res(); }
        else if (st === "CHANNEL_ERROR" || st === "TIMED_OUT" || st === "CLOSED") { ok = false; setStatus("lost"); }
      });
    });
  } else {
    let bc = null;
    try { bc = new BroadcastChannel("quiz-demo-" + (C.room || "x")); } catch (e) {}
    if (bc) bc.onmessage = ev => { const p = ev.data; if (p && p.t) emit(p.t, p.d); };
    NET.send = (t, d) => { if (bc) bc.postMessage({ t, d }); };
    NET.ready = Promise.resolve();
    setTimeout(() => setStatus(bc ? "demo" : "lost"), 0);
  }
  window.NET = NET;
})();
