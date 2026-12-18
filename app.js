/* =========================================================================
   santOS — app.js
   Rendering + interaction only. All content comes from data.js (window.santOS).
   Modules (in order): utils · prefs/sound · ambient · boot · icons ·
   window manager · dock/launcher · overlays (context menu, switcher) ·
   apps (about, projects, diagram, skills, mission, terminal, contact) ·
   landing · easter eggs · init
   ========================================================================= */
(() => {
  "use strict";
  const D = window.santOS;

  /* ============================== utils ============================== */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
  const html = (str) => { const t = document.createElement("template"); t.innerHTML = str.trim(); return t.content.firstElementChild; };
  const mq = (q) => window.matchMedia(q);
  // one definition of "phone layout", shared with style.css (keep in step with its media queries)
  const MOBILE_MQ = "(max-width: 760px), (max-height: 500px) and (pointer: coarse)";
  const isMobile = () => mq(MOBILE_MQ).matches;
  const reduced = () => mq("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("calm");
  const finePointer = () => mq("(pointer: fine)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const store = {
    get: (k, d) => { try { const v = localStorage.getItem("santos:" + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem("santos:" + k, JSON.stringify(v)); } catch { /* private mode */ } },
  };
  const sess = {
    get: (k) => { try { return sessionStorage.getItem("santos:" + k); } catch { return null; } },
    set: (k, v) => { try { sessionStorage.setItem("santos:" + k, v); } catch { /* storage blocked */ } },
  };
  // null-prototype maps: lookups like projectById["constructor"] must miss
  const dict = (entries = []) => Object.assign(Object.create(null), Object.fromEntries(entries));
  const projectById = dict(D.projects.map((p) => [p.id, p]));
  const linkedinSlug = D.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\//, "").replace(/\/$/, "");
  const statOf = (id, i) => projectById[id]?.stats?.[i];
  const shortName = (id) => (id === D.experience.id ? D.experience.title : projectById[id]?.short || projectById[id]?.name || id);
  // run `cb` after a CSS animation, with a timeout fallback (animations may be disabled)
  const afterAnim = (el, ms, cb) => {
    let done = false;
    const fin = () => { if (done) return; done = true; el.removeEventListener("animationend", fin); cb(); };
    el.addEventListener("animationend", fin);
    setTimeout(fin, ms + 60);
  };

  /* --- icon set (stroke icons, 24×24) --- */
  const ICON = {
    about: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    projects: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M8 13h8M8 16.5h5"/>',
    skills: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2.5v3.5M15 2.5v3.5M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/><path d="M10 10h4v4h-4z"/>',
    mission: '<path d="M3.5 15a8.5 8.5 0 0 1 17 0"/><path d="M12 15l4.2-4.2"/><circle cx="12" cy="15" r="1.4"/><path d="M4 19.5h16"/>',
    terminal: '<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M7 9.5l3 2.5-3 2.5M12.5 15H17"/>',
    contact: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7.5l8.5 6 8.5-6"/>',
    resume: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 11v6M9.5 14.5 12 17l2.5-2.5"/>',
    github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.8 2.8 5.8 3.1 5.8 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5V17M8 7.2v.1M12 17v-6.5M12 13.5a2.5 2.5 0 0 1 5 0V17"/>',
    home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5M10 20v-5h4v5"/>',
    ext: '<path d="M7 17 17 7M8.5 7H17v8.5"/>',
    live: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    min: '<path d="M6 12h12"/>',
    max: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    restore: '<rect x="5" y="9" width="10" height="10" rx="2"/><path d="M9 9V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2"/>',
    close: '<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  };
  const svg = (name, cls = "") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[name] || ""}</svg>`;
  const glyph = (name, color) => `<span class="app-glyph c-${color}">${svg(name)}</span>`;

  /* ========================= prefs + sound ========================== */
  const Sound = (() => {
    let ctx = null, on = store.get("sound", false); // muted by default
    const btn = $("#soundBtn");
    const sync = () => { btn.setAttribute("aria-pressed", String(on)); btn.setAttribute("aria-label", `Interface sound (${on ? "on" : "off"})`); };
    const beep = (freq = 660, dur = 0.06, type = "sine", gain = 0.035, slide = 0) => {
      if (!on) return;
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
        o.type = type; o.frequency.setValueAtTime(freq, t);
        if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
        g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
      } catch { /* audio unavailable */ }
    };
    const api = {
      get on() { return on; },
      set(v) { on = !!v; store.set("sound", on); sync(); if (on) beep(880, 0.08, "triangle"); },
      toggle() { api.set(!on); toast(`interface sound ${on ? "on" : "off"}`); },
      open: () => beep(520, 0.09, "triangle", 0.03, 380),
      close: () => beep(640, 0.08, "triangle", 0.025, -300),
      click: () => beep(1200, 0.025, "square", 0.012),
      error: () => beep(180, 0.14, "sawtooth", 0.02),
      ok: () => beep(990, 0.07, "sine", 0.03),
    };
    btn.addEventListener("click", api.toggle);
    sync();
    return api;
  })();

  function toast(msg, ms = 2600) {
    const t = $("#toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("show"), ms);
  }

  async function copyText(text, label = "copied") {
    try { await navigator.clipboard.writeText(text); toast(`${label} to clipboard`); Sound.ok(); }
    catch { toast(text, 5000); }
  }

  /* Resume: if served over http(s), check the PDF exists before downloading. */
  function downloadResume(ev) {
    ev?.preventDefault?.();
    const go = () => { const a = document.createElement("a"); a.href = D.resume; a.download = "Santosh_Reddy_Resume.pdf"; document.body.appendChild(a); a.click(); a.remove(); };
    if (!/^https?:/.test(location.protocol)) { go(); return; }
    fetch(D.resume, { method: "HEAD", cache: "no-store" })
      .then((r) => (r.ok && /pdf/i.test(r.headers.get("content-type") || "") ? go() : missing()))
      .catch(missing);
    function missing() { toast("Resume PDF not uploaded yet — email me for a copy.", 4200); Sound.error(); }
  }
  const openLink = (url) => window.open(url, "_blank", "noopener");

  /* ============================== ambient ============================ */
  // clock + status tray
  const clockEl = $("#clock");
  const tick = () => {
    const d = new Date();
    clockEl.textContent = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    clockEl.dateTime = d.toISOString();
    clockEl.title = d.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  };
  tick();
  setTimeout(() => { tick(); setInterval(tick, 60000); }, (60 - new Date().getSeconds()) * 1000); // align to minute, 1 update/min
  const net = $("#netStatus");
  const syncNet = () => { const on = navigator.onLine; net.querySelector(".led").classList.toggle("off", !on); net.lastElementChild.textContent = on ? "online" : "offline"; };
  addEventListener("online", syncNet); addEventListener("offline", syncNet); syncNet();

  // parallax + custom cursor — one pointermove listener, rAF-batched, no idle loop
  const cursor = $("#cursor");
  let px = 0, py = 0, cx = 0, cy = 0, rafPending = false;
  const INTERACTIVE = "a, button, [role=button], [role=option], [role=tab], input, summary, .dg-node, .cn-node, .titlebar, .icon";
  function onPointer(e) {
    if (e.pointerType !== "mouse") return;
    cx = e.clientX; cy = e.clientY;
    px = (cx / innerWidth) * 2 - 1; py = (cy / innerHeight) * 2 - 1;
    if (!rafPending) { rafPending = true; requestAnimationFrame(applyPointer); }
  }
  function applyPointer() {
    rafPending = false;
    if (!reduced()) { document.documentElement.style.setProperty("--px", px.toFixed(3)); document.documentElement.style.setProperty("--py", py.toFixed(3)); }
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
  }
  if (finePointer() && !reduced()) {
    document.body.classList.add("has-cursor");
    addEventListener("pointermove", onPointer, { passive: true });
    addEventListener("pointerover", (e) => cursor.classList.toggle("hover", !!e.target.closest?.(INTERACTIVE)), { passive: true });
    addEventListener("pointerdown", () => cursor.classList.add("down"));
    addEventListener("pointerup", () => cursor.classList.remove("down"));
    document.addEventListener("mouseleave", () => (cursor.style.transform = "translate3d(-100px,-100px,0)"));
  }

  // matrix rain — runs ONLY when triggered, for a limited time, ~24fps
  const Matrix = (() => {
    const cv = $("#matrix"), ctx = cv.getContext("2d");
    let cols = [], until = 0, raf = 0, last = 0;
    const FS = 16, GLYPHS = "01アカサタナハマヤラワ<>{}[]#$%&ΣΔΩ";
    const size = () => { cv.width = innerWidth; cv.height = innerHeight; cols = Array.from({ length: Math.ceil(cv.width / FS) }, () => Math.random() * -60); };
    function frame(t) {
      if (t - last > 42) {
        last = t;
        ctx.fillStyle = "rgba(4,6,11,.14)"; ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.font = FS + "px JetBrains Mono, monospace";
        for (let i = 0; i < cols.length; i++) {
          ctx.fillStyle = Math.random() > 0.97 ? "#a77bff" : "#39ff88";
          ctx.fillText(GLYPHS[(Math.random() * GLYPHS.length) | 0], i * FS, cols[i] * FS);
          cols[i] = cols[i] * FS > cv.height && Math.random() > 0.97 ? 0 : cols[i] + 1;
        }
      }
      if (performance.now() < until && !document.hidden) raf = requestAnimationFrame(frame);
      else stop();
    }
    function stop() { cancelAnimationFrame(raf); raf = 0; cv.classList.remove("on"); setTimeout(() => !raf && ctx.clearRect(0, 0, cv.width, cv.height), 900); }
    return {
      run(ms = 6000) {
        if (reduced()) { toast("matrix skipped — reduced motion is on"); return; }
        until = performance.now() + ms;
        if (!raf) { size(); cv.classList.add("on"); raf = requestAnimationFrame(frame); }
      },
    };
  })();

  /* ================================ boot ============================= */
  function boot(done) {
    const el = $("#boot");
    const deepLinked = /[?&](open|run)=/.test(location.search) || location.hash.length > 1;
    if (sess.get("booted") || reduced() || deepLinked) { el.remove(); done(); return; }
    sess.set("booted", "1");
    el.hidden = false; // hidden in the HTML so a script failure can never leave the overlay on top
    const log = $("#bootlog");
    const lines = [
      "santOS firmware 5.0 — santosh.labs",
      `probe  cpu0  ${esc(D.college.toLowerCase().replace(/\s+/g, "-"))}/cse ............ <span class='ok'>ok</span>`,
      `mount  /dev/projects  (${D.projects.length} records) ........ <span class='ok'>ok</span>`,
      "load   sockets · pthreads · asyncio ......... <span class='ok'>ok</span>",
      "start  replication daemon (primary+follower)  <span class='ok'>ok</span>",
      "start  santos-sh ............................. <span class='ok'>ok</span>",
    ];
    log.innerHTML = '<div class="boot-logo">santOS</div><div id="bl"></div><div class="bar"><i></i></div>';
    const bl = $("#bl", log), bar = $(".bar i", log);
    let i = 0, timer, finished = false;
    const finish = () => {
      if (finished) return; finished = true; clearTimeout(timer);
      removeEventListener("keydown", finish); el.classList.add("out");
      setTimeout(() => el.remove(), 550); done();
    };
    (function step() {
      if (i < lines.length) { bl.insertAdjacentHTML("beforeend", `<div>${lines[i++]}</div>`); bar.style.width = (i / lines.length) * 100 + "%"; timer = setTimeout(step, 150); }
      else timer = setTimeout(finish, 380);
    })();
    el.addEventListener("click", finish);
    addEventListener("keydown", finish);
  }

  /* ============================ app registry ========================= */
  // Each app: title, label, icon, color, size [w,h], flush (edge-to-edge body), render(), mount(win,arg), onArg, onBack
  const APPS = Object.create(null);

  /* =========================== window manager ======================== */
  const WM = (() => {
    const desk = $("#desktop"), snapEl = $("#snapPreview");
    const wins = new Map(); // id -> { el, app, max, prev, min }
    let z = 20, cascade = 0;
    const order = () => [...wins.values()].sort((a, b) => b.el.style.zIndex - a.el.style.zIndex); // top first
    const area = () => {
      const r = desk.getBoundingClientRect();
      const dockH = isMobile() ? 0 : ($("#dock").offsetHeight + 20);
      return { w: r.width, h: r.height - dockH, fullH: r.height };
    };
    const setRect = (el, r) => Object.assign(el.style, { left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px" });
    const getRect = (el) => ({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
    const animateGeom = (el) => { if (reduced()) return; el.classList.add("animate-geom"); setTimeout(() => el.classList.remove("animate-geom"), 260); };

    function defaultRect(app) {
      const a = area(), [W, H] = app.size;
      const w = Math.min(W, a.w - 32), h = Math.min(H, a.h - 24);
      const minX = a.w > 1100 ? 130 : 12;
      const off = (cascade++ % 6) * 26;
      const x = clamp((a.w - w) / 2 + off - 60, minX, Math.max(minX, a.w - w - 12));
      const y = clamp((a.h - h) / 2 + off - 40, 10, Math.max(10, a.h - h));
      return { x, y, w, h };
    }

    function open(id, arg) {
      const app = APPS[id];
      if (!app) return false;
      const existing = wins.get(id);
      if (existing) {
        if (existing.min) restore(id);
        focus(id);
        if (arg !== undefined && app.onArg) app.onArg(existing.el, arg);
        return true;
      }
      if (isMobile()) [...wins.keys()].forEach((k) => close(k, true)); // one sheet at a time on phones

      const el = html(`
        <section class="win" role="dialog" aria-labelledby="wt-${id}" tabindex="-1" data-app="${id}" style="--accent: var(--${app.color})">
          <div class="titlebar">
            <div class="wctl"><button class="w-back" aria-label="Back">${svg("back")}</button></div>
            <span class="t-icon">${svg(app.icon)}</span>
            <h2 class="title" id="wt-${id}">${esc(app.label)}<span class="t-sub" aria-hidden="true">${esc(app.title)}</span></h2>
            <div class="wctl">
              <button class="w-min" aria-label="Minimize" title="Minimize">${svg("min")}</button>
              <button class="w-max" aria-label="Maximize" title="Maximize">${svg("max")}</button>
              <button class="w-close" aria-label="Close" title="Close (Esc)">${svg("close")}</button>
            </div>
          </div>
          <div class="wbody${app.flush ? " flush" : ""}"${app.flush ? "" : ' tabindex="0"'}>${app.render()}</div>
          <span class="rz rz-e" data-rz="e"></span><span class="rz rz-s" data-rz="s"></span><span class="rz rz-w" data-rz="w"></span><span class="rz rz-se" data-rz="se"></span>
        </section>`);
      const st = { el, app, max: false, prev: null, min: false, opener: document.activeElement };
      wins.set(id, st);
      setRect(el, defaultRect(app));
      desk.appendChild(el);

      el.addEventListener("pointerdown", () => focus(id), true);
      $(".w-close", el).onclick = () => close(id);
      $(".w-min", el).onclick = () => minimize(id);
      $(".w-max", el).onclick = () => toggleMax(id);
      $(".w-back", el).onclick = () => { if (!(app.onBack && app.onBack(el))) close(id); };
      $(".titlebar", el).addEventListener("dblclick", (e) => { if (!e.target.closest("button")) toggleMax(id); });
      el.addEventListener("click", (e) => { const b = e.target.closest("[data-open]"); if (b) { e.preventDefault(); open(b.dataset.open, b.dataset.arg); } });
      enableDrag(id); enableResize(id);

      app.mount?.(el, arg);
      focus(id, true);
      Sound.open();
      sync();
      return true;
    }

    function close(id, instant = false) {
      const st = wins.get(id); if (!st) return;
      wins.delete(id);
      st.app.unmount?.(st.el);
      const finish = () => st.el.remove();
      if (instant || reduced()) finish(); else { st.el.classList.add("closing"); afterAnim(st.el, 220, finish); }
      Sound.close();
      const next = order().find((w) => !w.min);
      if (next) focus(next.el.dataset.app);
      else if (st.opener && document.contains(st.opener)) st.opener.focus({ preventScroll: true });
      sync();
    }

    function minimize(id) {
      const st = wins.get(id); if (!st || st.min) return;
      st.min = true;
      const done = () => { st.el.classList.remove("minimizing"); st.el.classList.add("minimized"); };
      if (reduced()) done(); else { st.el.classList.add("minimizing"); afterAnim(st.el, 300, done); }
      st.el.classList.remove("focused");
      const next = order().find((w) => !w.min);
      if (next) focus(next.el.dataset.app); else $("#dock .dock-app")?.focus({ preventScroll: true });
      Sound.close(); sync();
    }

    function restore(id) {
      const st = wins.get(id); if (!st || !st.min) return;
      st.min = false;
      st.el.classList.remove("minimized", "minimizing");
      if (!reduced()) { st.el.classList.add("restoring"); afterAnim(st.el, 300, () => st.el.classList.remove("restoring")); }
      focus(id); Sound.open(); sync();
    }

    function maxRect() { const a = area(); return { x: 0, y: 0, w: a.w, h: a.h + (isMobile() ? 0 : 8) }; }
    function toggleMax(id, force) {
      const st = wins.get(id); if (!st || isMobile()) return;
      const want = force ?? !st.max;
      animateGeom(st.el);
      if (want) { if (!st.max) st.prev = getRect(st.el); setRect(st.el, maxRect()); }
      else if (st.prev) setRect(st.el, st.prev);
      st.max = want;
      st.el.classList.toggle("max", want);
      const b = $(".w-max", st.el);
      b.innerHTML = svg(want ? "restore" : "max");
      b.setAttribute("aria-label", want ? "Restore" : "Maximize"); b.title = want ? "Restore" : "Maximize";
    }

    function focus(id, moveFocus = false) {
      const st = wins.get(id); if (!st) return;
      if (z > 4000) { order().reverse().forEach((w, i) => (w.el.style.zIndex = 20 + i)); z = 20 + wins.size; } // renormalize
      st.el.style.zIndex = ++z;
      wins.forEach((w) => w.el.classList.toggle("focused", w === st));
      if (moveFocus) {
        const target = st.app.focusTarget && !isMobile() ? $(st.app.focusTarget, st.el) : st.el; // no auto keyboard pop-up on phones
        (target || st.el).focus({ preventScroll: true });
      }
      sync();
    }

    /* drag with snapping (left / right half, top = maximize) */
    function enableDrag(id) {
      const st = wins.get(id), el = st.el, bar = $(".titlebar", el);
      bar.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 || e.target.closest("button") || isMobile()) return;
        e.preventDefault();
        const a = area(), deskTop = desk.getBoundingClientRect().top;
        let ox = e.clientX - el.offsetLeft, oy = e.clientY - el.offsetTop, snap = null, moved = false, raf = 0, lx = 0, ly = 0;
        try { bar.setPointerCapture(e.pointerId); } catch { /* pointer already released */ }
        const move = (ev) => {
          lx = ev.clientX; ly = ev.clientY;
          if (!moved && Math.hypot(lx - e.clientX, ly - e.clientY) < 4) return;
          if (!moved) {
            moved = true; document.body.classList.add("dragging");
            if (st.snapped && !st.max && st.prev) { // pull out of a half-snap: restore previous size under the cursor
              const p = st.prev, ratio = (e.clientX - el.offsetLeft) / el.offsetWidth;
              setRect(el, { x: lx - p.w * ratio, y: el.offsetTop, w: p.w, h: p.h }); ox = p.w * ratio;
            }
            st.snapped = false;
            if (st.max) { // pull out of maximized: restore size, keep cursor proportionally on the bar
              const ratio = (e.clientX) / el.offsetWidth, p = st.prev || defaultRect(st.app);
              st.max = false; el.classList.remove("max"); $(".w-max", el).innerHTML = svg("max");
              setRect(el, { x: lx - p.w * ratio, y: 0, w: p.w, h: p.h }); ox = p.w * ratio; oy = 20;
            }
          }
          if (!raf) raf = requestAnimationFrame(() => {
            raf = 0;
            el.style.left = clamp(lx - ox, -el.offsetWidth + 140, a.w - 140) + "px";
            el.style.top = clamp(ly - oy, 0, a.fullH - 50) + "px";
            const y = ly - deskTop;
            snap = lx <= 6 ? "left" : lx >= innerWidth - 6 ? "right" : y <= 2 ? "max" : null;
            if (snap) {
              const r = snap === "max" ? maxRect() : { x: snap === "left" ? 0 : a.w / 2, y: 0, w: a.w / 2, h: a.h + 8 };
              setRect(snapEl, r); snapEl.classList.add("show");
            } else snapEl.classList.remove("show");
          });
        };
        const up = () => {
          bar.removeEventListener("pointermove", move); bar.removeEventListener("pointerup", up); bar.removeEventListener("pointercancel", up);
          cancelAnimationFrame(raf); raf = 0;
          document.body.classList.remove("dragging"); snapEl.classList.remove("show");
          if (!snap) return;
          st.prev = st.prev && st.max ? st.prev : { ...getRect(el), x: el.offsetLeft, y: Math.max(0, el.offsetTop) };
          if (snap === "max") toggleMax(id, true);
          else { animateGeom(el); setRect(el, { x: snap === "left" ? 0 : a.w / 2, y: 0, w: a.w / 2, h: a.h + 8 }); st.snapped = true; }
          Sound.click();
        };
        bar.addEventListener("pointermove", move); bar.addEventListener("pointerup", up); bar.addEventListener("pointercancel", up);
      });
    }

    function enableResize(id) {
      const st = wins.get(id), el = st.el;
      $$(".rz", el).forEach((h) => h.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        e.preventDefault(); e.stopPropagation();
        try { h.setPointerCapture(e.pointerId); } catch { /* pointer already released */ }
        const dir = h.dataset.rz, s = getRect(el), sx = e.clientX, sy = e.clientY;
        const minW = 340, minH = 240, a = area();
        document.body.classList.add("dragging");
        const move = (ev) => {
          const dx = ev.clientX - sx, dy = ev.clientY - sy, r = { ...s };
          // upper bound never below the current size, so a window near the edge can't be shrunk by "growing" it
          if (dir.includes("e")) r.w = clamp(s.w + dx, minW, Math.max(s.w, a.w - s.x));
          if (dir.includes("s")) r.h = clamp(s.h + dy, minH, Math.max(s.h, a.fullH - s.y));
          if (dir === "w") { r.w = clamp(s.w - dx, minW, s.x + s.w); r.x = s.x + s.w - r.w; }
          setRect(el, r);
        };
        const up = () => { h.removeEventListener("pointermove", move); h.removeEventListener("pointerup", up); document.body.classList.remove("dragging"); st.max = false; el.classList.remove("max"); };
        h.addEventListener("pointermove", move); h.addEventListener("pointerup", up);
      }));
    }

    // keep windows reachable after a viewport resize
    addEventListener("resize", () => {
      const a = area();
      wins.forEach((st) => {
        if (st.max) { setRect(st.el, maxRect()); return; }
        const r = getRect(st.el);
        st.el.style.left = clamp(r.x, -r.w + 140, Math.max(0, a.w - 140)) + "px";
        st.el.style.top = clamp(r.y, 0, Math.max(0, a.fullH - 60)) + "px";
      });
    });

    function arrange() {
      const list = order().filter((w) => !w.min).reverse();
      cascade = 0;
      list.forEach((w) => { w.max = false; w.el.classList.remove("max"); animateGeom(w.el); setRect(w.el, defaultRect(w.app)); focus(w.el.dataset.app); });
    }
    const minimizeAll = () => [...wins.keys()].forEach(minimize);
    const closeAll = () => [...wins.keys()].forEach((k) => close(k, true));

    function sync() { // dock, tray, mobile nav
      const top = order().find((w) => !w.min);
      $$("#dock .dock-app[data-app]").forEach((b) => {
        const st = wins.get(b.dataset.app);
        b.classList.toggle("open", !!st); b.classList.toggle("min", !!st?.min); b.classList.toggle("active", !!st && st === top);
      });
      const n = wins.size;
      document.body.classList.toggle("has-windows", n > 0);
      Route.sync(top);
      $("#winCount").textContent = `${n} window${n === 1 ? "" : "s"}`;
      $$("#mnav button").forEach((b) => b.setAttribute("aria-current", String(b.dataset.app ? top?.el.dataset.app === b.dataset.app : !top)));
    }

    return { open, close, minimize, restore, focus, toggleMax, arrange, minimizeAll, closeAll, order, get: (id) => wins.get(id), wins, sync };
  })();
  const openApp = (id, arg) => WM.open(id, arg);

  /* ===================== dock, desktop icons, launcher ================ */
  const DOCK = ["about", "projects", "skills", "mission", "terminal", "contact"];
  function buildChrome() {
    const dock = $("#dock"), icons = $("#icons"), launcher = $("#launcher"), mnav = $("#mnav");
    DOCK.forEach((id) => {
      const a = APPS[id];
      const b = html(`<button class="dock-app" data-app="${id}" aria-label="${esc(a.label)}">${glyph(a.icon, a.color)}<span class="dock-tip">${esc(a.label)}</span></button>`);
      b.addEventListener("click", () => {
        Sound.click();
        const st = WM.get(id);
        if (!st) openApp(id);
        else if (st.min) WM.restore(id);
        else if (st.el.classList.contains("focused")) WM.minimize(id);
        else WM.focus(id, true);
      });
      dock.appendChild(b);

      const ic = html(`<button class="icon" data-app="${id}">${glyph(a.icon, a.color)}<span>${esc(a.label)}</span></button>`);
      ic.addEventListener("click", () => {
        $$(".icon.sel", icons).forEach((x) => x.classList.remove("sel")); ic.classList.add("sel");
        openApp(id); // single click opens (web visitors don't expect double-click)
      });
      icons.appendChild(ic);

      launcher.appendChild(html(`<button class="icon" data-open="${id}">${glyph(a.icon, a.color)}<span>${esc(a.label)}</span></button>`));
    });
    dock.appendChild(html('<span class="dock-sep" aria-hidden="true"></span>'));
    const extra = [
      ["resume", "Download resume", "amber", downloadResume],
      ["github", "GitHub", "cyan", () => openLink(D.github)],
      ["linkedin", "LinkedIn", "purple", () => openLink(D.linkedin)],
    ];
    extra.forEach(([icon, label, color, fn]) => {
      const b = html(`<button class="dock-app" aria-label="${esc(label)}">${glyph(icon, color)}<span class="dock-tip">${esc(label)}</span></button>`);
      b.addEventListener("click", fn); dock.appendChild(b);
      const l = html(`<button class="icon">${glyph(icon, color)}<span>${esc(label.replace("Download ", ""))}</span></button>`);
      l.addEventListener("click", fn); launcher.appendChild(l);
    });
    launcher.addEventListener("click", (e) => { const b = e.target.closest("[data-open]"); if (b) openApp(b.dataset.open); });
    $("#desktop").addEventListener("click", (e) => { if (!e.target.closest(".icon")) $$(".icon.sel").forEach((x) => x.classList.remove("sel")); });

    [["home", "Home", null], ["projects", "Projects", "projects"], ["skills", "Skills", "skills"], ["terminal", "Terminal", "terminal"], ["contact", "Contact", "contact"]]
      .forEach(([icon, label, app]) => {
        const b = html(`<button ${app ? `data-app="${app}"` : ""}>${svg(icon)}<span>${label}</span></button>`);
        b.addEventListener("click", () => (app ? openApp(app) : WM.closeAll()));
        mnav.appendChild(b);
      });
    $$("#topbar [data-open]").forEach((b) => b.addEventListener("click", () => openApp(b.dataset.open)));
  }

  /* ============================ overlays ============================= */
  const Ctx = (() => {
    const menu = $("#ctxmenu");
    let lastFocus = null;
    const items = () => [
      ["Open Projects", () => openApp("projects")],
      ["Open Terminal", () => openApp("terminal"), "Alt T"],
      ["Open Skills", () => openApp("skills")],
      ["Open Education & Awards", () => openApp("mission")],
      "-",
      ["Download resume", downloadResume],
      ["Copy email address", () => copyText(D.email, "email copied")],
      "-",
      ["Arrange windows", WM.arrange],
      ["Show desktop", WM.minimizeAll],
      ["Close all windows", WM.closeAll],
      "-",
      [`Sound: ${Sound.on ? "on" : "off"}`, Sound.toggle],
      [`Reduce effects: ${document.body.classList.contains("calm") ? "on" : "off"}`, toggleCalm],
      ["About santOS", () => openApp("terminal", "dev")],
    ];
    function show(x, y) {
      lastFocus = document.activeElement;
      menu.innerHTML = "";
      items().forEach((it) => {
        if (it === "-") return menu.appendChild(document.createElement("hr"));
        const [label, fn, key] = it;
        const b = html(`<button role="menuitem">${esc(label)}${key ? `<kbd>${esc(key)}</kbd>` : ""}</button>`);
        b.addEventListener("click", () => { hide(); fn(); });
        menu.appendChild(b);
      });
      menu.hidden = false;
      const w = menu.offsetWidth, h = menu.offsetHeight; // layout size (unaffected by the opening scale animation)
      menu.style.left = clamp(x, 6, innerWidth - w - 6) + "px";
      menu.style.top = clamp(y, 6, innerHeight - h - 6) + "px";
      menu.querySelector("button").focus();
      Sound.click();
    }
    function hide(restoreFocus = false) { if (menu.hidden) return; menu.hidden = true; if (restoreFocus && lastFocus) lastFocus.focus?.({ preventScroll: true }); }
    menu.addEventListener("keydown", (e) => {
      const btns = $$("button", menu), i = btns.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); btns[(i + 1) % btns.length].focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); btns[(i - 1 + btns.length) % btns.length].focus(); }
      else if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); hide(true); }
    });
    document.addEventListener("pointerdown", (e) => { if (!menu.contains(e.target)) hide(); });
    addEventListener("blur", () => hide());
    $("#desktop").addEventListener("contextmenu", (e) => {
      if (e.target.closest(".win") || isMobile()) return;
      e.preventDefault(); show(e.clientX, e.clientY);
    });
    addEventListener("keydown", (e) => {
      if ((e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) && !e.target.closest?.(".win")) { e.preventDefault(); show(innerWidth / 2 - 115, innerHeight / 3); }
    });
    return { show, hide };
  })();

  // Alt+Tab / Alt+` window switcher
  const Switcher = (() => {
    const el = $("#switcher");
    let list = [], sel = 0, active = false;
    function render() {
      el.innerHTML = list.map((st, i) => `<div class="sw ${i === sel ? "sel" : ""}" role="option" aria-selected="${i === sel}" data-i="${i}">${glyph(st.app.icon, st.app.color)}<div>${esc(st.app.label)}${st.min ? " ·  min" : ""}</div></div>`).join("");
    }
    function start(back) {
      list = WM.order(); if (!list.length) { toast("no open windows"); return; }
      active = true; sel = list.length > 1 ? (back ? list.length - 1 : 1) : 0; el.hidden = false; render();
    }
    function step(back) { sel = (sel + (back ? -1 : 1) + list.length) % list.length; render(); }
    function commit() {
      if (!active) return; active = false; el.hidden = true;
      const st = list[sel]; if (!st) return;
      const id = st.el.dataset.app; if (st.min) WM.restore(id); WM.focus(id, true);
    }
    function cancel() { active = false; el.hidden = true; }
    addEventListener("keydown", (e) => {
      if (e.altKey && (e.key === "Tab" || e.key === "`" || e.code === "Backquote")) {
        e.preventDefault(); active ? step(e.shiftKey) : start(e.shiftKey);
      } else if (active && e.key === "Escape") { e.preventDefault(); cancel(); }
    });
    addEventListener("keyup", (e) => { if (e.key === "Alt") commit(); });
    addEventListener("blur", cancel);
    el.addEventListener("click", (e) => { const s = e.target.closest(".sw"); if (s) { sel = +s.dataset.i; commit(); } });
    return { get active() { return active; } };
  })();

  function toggleCalm() {
    const on = document.body.classList.toggle("calm");
    store.set("calm", on);
    toast(`reduced effects ${on ? "on" : "off"}`);
  }

  /* =============================== apps ============================== */

  /* ---------- About ---------- */
  APPS.about = {
    title: "about.sys", label: "About", icon: "about", color: "green", size: [580, 640],
    render: () => `
      <div class="about-head">
        <div class="avatar" aria-hidden="true">${esc(D.initials)}</div>
        <div><h2>${esc(D.name)}</h2><div class="sub">${esc(D.role)}</div></div>
      </div>
      <p class="lead">${esc(D.intro)}</p>
      <h3 class="sec">Profile</h3>
      <dl class="kv">
        <dt>college</dt><dd>${esc(D.collegeFull)}</dd>
        <dt>degree</dt><dd>${esc(D.degree)}</dd>
        <dt>batch</dt><dd>${esc(D.batch)} · ${esc(academicYear().label)}</dd>
        <dt>location</dt><dd>${esc(D.location)}</dd>
      </dl>
      <h3 class="sec">Interests</h3>${D.interests.map((x) => `<span class="chip g">${esc(x)}</span>`).join("")}
      <h3 class="sec">Experience</h3>
      <div class="card">
        <div class="exp-head"><b>${D.experience.link ? `<a href="${esc(D.experience.link)}" target="_blank" rel="noopener">${esc(D.experience.title)}</a>` : esc(D.experience.title)} · ${esc(D.experience.role)}</b><span>${D.experience.type ? esc(D.experience.type) + " · " : ""}${esc(D.experience.when)}</span></div>
        <ul class="ticks">${D.experience.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        <div style="margin-top:12px">${D.experience.stack.map((x) => `<span class="chip">${esc(x)}</span>`).join("")}</div>
      </div>
      <div class="row-actions">
        <button class="btn primary" data-open="projects">${svg("projects")}View projects</button>
        <button class="btn" data-action="resume">${svg("resume")}Resume</button>
        <button class="btn" data-open="contact">${svg("contact")}Contact</button>
      </div>`,
    mount: (win) => $('[data-action="resume"]', win).addEventListener("click", downloadResume),
  };

  /* ---------- Architecture diagram ---------- */
  function renderDiagram(host, p) {
    const A = p.arch; if (!A) { host.remove(); return; }
    const W = 640, H = 280;
    const boxW = (n) => Math.max(108, n.label.length * 7.6 + 30, (n.sub || "").length * 6.2 + 24);
    const boxH = (n) => (n.shard ? 66 : n.sub ? 48 : 36);
    const byId = dict(A.nodes.map((n) => [n.id, n]));
    // trim each edge to the box borders so the arrowhead lands on the target box
    const edgePt = (n, dx, dy) => {
      const hw = boxW(n) / 2 + 3, hh = boxH(n) / 2 + 3;
      const t = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity);
      return [n.x + dx * t, n.y + dy * t];
    };
    const edges = A.edges.map(([a, b, label], i) => {
      const n1 = byId[a], n2 = byId[b], dx = n2.x - n1.x, dy = n2.y - n1.y;
      const [x1, y1] = edgePt(n1, dx, dy), [x2, y2] = edgePt(n2, -dx, -dy);
      const d = `M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`;
      const mx = (n1.x + n2.x) / 2, my = (n1.y + n2.y) / 2;
      return `<path class="dg-edge" d="${d}" marker-end="url(#dg-arrow-${esc(p.id)})"/><path class="dg-flow" d="${d}" style="animation-delay:${-i * 0.37}s"/>${label ? `<text class="dg-elabel" x="${mx}" y="${my - 6}" text-anchor="middle">${esc(label)}</text>` : ""}`;
    }).join("");
    const nodes = A.nodes.map((n) => {
      const w = boxW(n), h = boxH(n), x = n.x - w / 2, y = n.y - h / 2;
      let inner = `<text class="l" x="${n.x}" y="${n.shard ? y + 19 : n.sub ? n.y - 3 : n.y + 4}" text-anchor="middle">${esc(n.label)}</text>`;
      if (n.sub) inner += `<text class="s" x="${n.x}" y="${n.y + 13}" text-anchor="middle">${esc(n.sub)}</text>`;
      if (n.shard) {
        const pw = (w - 24) / 2;
        inner += `<g class="rep p" data-rep="a"><rect x="${x + 8}" y="${y + 32}" width="${pw}" height="22" rx="5"/><text x="${x + 8 + pw / 2}" y="${y + 47}" text-anchor="middle">primary</text></g>`;
        inner += `<g class="rep f" data-rep="b"><rect x="${x + 16 + pw}" y="${y + 32}" width="${pw}" height="22" rx="5"/><text x="${x + 16 + pw * 1.5}" y="${y + 47}" text-anchor="middle">follower</text></g>`;
      }
      return `<g class="dg-node" tabindex="0" role="button" aria-label="${esc(n.label)}: ${esc(n.info)}" data-node="${n.id}"><rect class="box" x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/>${inner}</g>`;
    }).join("");
    host.innerHTML = `
      ${p.flagship ? `<div class="dg-bar"><span class="label">Live architecture · click a component</span><span class="sim-log" aria-live="polite"></span><button class="btn sm" data-sim="run">Replay failover (illustrated)</button><button class="btn sm" data-sim="reset">Reset</button></div>` : ""}
      <svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Architecture diagram of ${esc(p.name)}"><defs><marker id="dg-arrow-${esc(p.id)}" class="dg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z"/></marker></defs>${edges}${nodes}</svg>
      <div class="dg-info" aria-live="polite"><b>INSPECT ›</b><span>Select a component to see what it does.</span></div>`;
    const info = $(".dg-info span", host), tag = $(".dg-info b", host);
    const select = (g) => {
      $$(".dg-node", host).forEach((x) => x.classList.toggle("sel", x === g));
      const n = byId[g.dataset.node]; tag.textContent = n.label.toUpperCase() + " ›"; info.textContent = n.info; Sound.click();
    };
    host.addEventListener("click", (e) => { const g = e.target.closest(".dg-node"); if (g) select(g); });
    host.addEventListener("keydown", (e) => { const g = e.target.closest(".dg-node"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); select(g); } });

    if (p.flagship) { // failover illustration — mirrors the protocol described in the project docs
      const log = $(".sim-log", host), timers = [];
      const shard = () => $('[data-node="s2"]', host);
      const reset = () => {
        timers.splice(0).forEach(clearTimeout);
        const g = shard(); const [a, b] = [$('[data-rep="a"]', g), $('[data-rep="b"]', g)];
        a.setAttribute("class", "rep p"); $("text", a).textContent = "primary";
        b.setAttribute("class", "rep f"); $("text", b).textContent = "follower";
        log.textContent = ""; $$(".dg-node", host).forEach((x) => x.classList.remove("sel"));
      };
      const run = () => {
        reset();
        const g = shard(), a = $('[data-rep="a"]', g), b = $('[data-rep="b"]', g), coord = $('[data-node="coord"]', host);
        const steps = [
          [0, () => { a.setAttribute("class", "rep down"); $("text", a).textContent = "down"; log.textContent = "① shard 2 primary stops responding"; Sound.error(); }],
          [1100, () => { select(coord); log.textContent = "② coordinator fences old primary (term + lease)"; }],
          [2300, () => { b.setAttribute("class", "rep p"); $("text", b).textContent = "primary"; $("text", a).textContent = "fenced"; log.textContent = "③ follower promoted · no acknowledged write lost"; Sound.ok(); }],
        ];
        steps.forEach(([t, fn]) => timers.push(setTimeout(fn, reduced() ? 0 : t)));
      };
      host.addEventListener("click", (e) => { const s = e.target.closest("[data-sim]"); if (s) (s.dataset.sim === "run" ? run : reset)(); });
    }
  }

  /* ---------- Projects archive ---------- */
  APPS.projects = {
    title: "archive://engineering-records", label: "Projects", icon: "projects", color: "cyan", size: [1120, 740], flush: true,
    focusTarget: ".search input",
    render: () => `
      <div class="archive">
        <div class="arc-toolbar">
          <label class="search">${svg("search")}<span class="sr-only">Search projects</span><input type="search" placeholder="search records, tech, features…" autocomplete="off" spellcheck="false" /></label>
          <div class="filters" role="group" aria-label="Filter by category">
            ${["All", "Featured", ...D.categories].map((c, i) => `<button class="filter" aria-pressed="${i === 0}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}
          </div>
          <span class="arc-count" aria-live="polite"></span>
        </div>
        <nav class="arc-list" aria-label="Project records"></nav>
        <div class="arc-detail" tabindex="-1"></div>
      </div>`,
    mount(win, arg) {
      const S = { q: "", cat: "All", sel: projectById[arg] ? arg : D.projects[0].id };
      const list = $(".arc-list", win), detail = $(".arc-detail", win), count = $(".arc-count", win), archive = $(".archive", win);
      const hay = (p) => [p.name, p.short, p.tag, p.category, p.line, p.problem, p.context, p.myPart, ...p.stack, ...p.features].join(" ").toLowerCase();
      const visible = () => D.projects.filter((p) =>
        (S.cat === "All" || (S.cat === "Featured" ? p.featured : p.category === S.cat)) &&
        (!S.q || S.q.split(/\s+/).every((t) => hay(p).includes(t))));

      function renderList() {
        const v = visible();
        count.textContent = `${v.length} / ${D.projects.length} RECORDS`;
        list.innerHTML = v.length ? v.map((p) => `
          <button class="rec${p.flagship ? " flagship" : ""}"${p.id === S.sel ? ' aria-current="true"' : ""} data-pid="${p.id}">
            <span class="r-code">${esc(p.code)}</span>
            ${p.flagship ? '<span class="r-badge flag">FLAGSHIP</span>' : p.featured ? '<span class="r-badge">FEATURED</span>' : "<span></span>"}
            <span class="r-name">${esc(p.name)}</span>
            <span class="r-cat">${esc(p.category)} · ${esc(p.stack.slice(0, 3).join(", "))}</span>
          </button>`).join("") : `<p class="empty" style="padding:16px">No records match “${esc(S.q)}”.</p>`;
      }

      function renderDetail(animate = true) {
        const p = projectById[S.sel];
        const links = [
          p.github ? `<a class="btn primary" href="${esc(p.github)}" target="_blank" rel="noopener">${svg("github")}Source</a>` : "",
          p.live ? `<a class="btn" href="${esc(p.live)}" target="_blank" rel="noopener">${svg("live")}Live demo</a>` : "",
        ].join("");
        const header = `
          <div class="d-meta"><span class="clf">${p.flagship ? "Flagship" : p.featured ? "Featured" : "Archive"}</span><span>${esc(p.code)}</span><span>${esc(p.category)}</span></div>
          <div class="d-head">
            <div class="d-head-main">
              <h3 class="d-title">${esc(p.name)}</h3>
              <p class="d-line">${esc(p.line)}</p>
            </div>
            <div class="d-actions">${links}${p.live && p.liveNote ? `<span class="note">${esc(p.liveNote)}</span>` : ""}</div>
          </div>`;
        detail.innerHTML = `
          <article class="dossier">
            ${p.flagship ? `<div class="flag-banner">${header}</div>` : header}
            <div class="d-grid">
              ${p.context ? `<div class="d-cell"><span class="label">Context</span><div>${esc(p.context)}</div></div>` : ""}
              ${p.myPart ? `<div class="d-cell"><span class="label">My part</span><div>${esc(p.myPart)}</div></div>` : ""}
              <div class="d-cell"><span class="label">Domain</span><div>${esc(p.tag)}</div></div>
              <div class="d-cell"><span class="label">Core stack</span><div>${esc(p.stack.slice(0, 3).join(" · "))}</div></div>
            </div>
            <div class="problem"><b>PROBLEM STATEMENT</b>${esc(p.problem)}</div>
            <div class="stats">${p.stats.map(([b, s]) => `<div class="stat"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join("")}</div>
            <h4 class="sec">Key technical features</h4>
            <ul class="ticks">${p.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
            ${p.arch ? `<h4 class="sec">Architecture</h4><div class="diagram"></div>` : ""}
            ${p.screenshots?.length ? `<h4 class="sec">Screenshots</h4><div class="shots">${p.screenshots.map((s) => `<figure class="shot"><a href="${esc(s.src)}" target="_blank" rel="noopener"><img src="${esc(s.src)}" alt="${esc(s.alt)}" loading="lazy" decoding="async"></a>${s.caption ? `<figcaption>${esc(s.caption)}</figcaption>` : ""}</figure>`).join("")}</div>` : ""}
            <details class="expand">
              <summary>Technical dossier</summary>
              <div class="inner">
                <p class="label" style="margin:6px 0 8px">Technologies</p>
                ${p.stack.map((s) => `<span class="chip p">${esc(s)}</span>`).join("")}
                ${p.arch ? `<p class="label" style="margin:14px 0 8px">Components</p><div class="node-notes">${p.arch.nodes.map((n) => `<div><b>${esc(n.label)}</b> — ${esc(n.info)}</div>`).join("")}</div>` : ""}
              </div>
            </details>
          </article>`;
        const dg = $(".diagram", detail); if (dg) renderDiagram(dg, p);
        detail.scrollTop = 0;
        if (animate && !reduced()) { const d = $(".dossier", detail); d.classList.add("glitch-in"); }
      }

      function select(id, opts = {}) {
        if (!projectById[id]) return;
        S.sel = id;
        $$(".rec", list).forEach((r) => (r.dataset.pid === id ? r.setAttribute("aria-current", "true") : r.removeAttribute("aria-current")));
        renderDetail();
        WM.sync();
        if (isMobile()) archive.classList.add("show-detail");
        if (opts.focus) detail.focus({ preventScroll: true });
      }

      list.addEventListener("click", (e) => { const r = e.target.closest(".rec"); if (r) { Sound.click(); select(r.dataset.pid, { focus: isMobile() }); } });
      list.addEventListener("keydown", (e) => {
        const recs = $$(".rec", list), i = recs.indexOf(document.activeElement);
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault(); const n = recs[clamp(i + (e.key === "ArrowDown" ? 1 : -1), 0, recs.length - 1)];
          if (n) { n.focus(); select(n.dataset.pid); }
        }
      });
      $(".search input", win).addEventListener("input", (e) => { S.q = e.target.value.trim().toLowerCase(); renderList(); });
      $(".filters", win).addEventListener("click", (e) => {
        const b = e.target.closest(".filter"); if (!b) return;
        S.cat = b.dataset.cat; $$(".filter", win).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        renderList(); Sound.click();
        const v = visible(); if (v.length && !v.some((p) => p.id === S.sel) && !isMobile()) select(v[0].id);
      });
      renderList(); renderDetail(false);
      if (isMobile() && projectById[arg]) archive.classList.add("show-detail");
      win._select = select;
      win._sel = () => S.sel;
    },
    onArg: (win, id) => win._select?.(id),
    onBack(win) {
      const a = $(".archive", win);
      if (a.classList.contains("show-detail")) { a.classList.remove("show-detail"); return true; }
      return false;
    },
  };

  /* ---------- Skills explorer ---------- */
  const allSkills = Object.entries(D.skillGroups).flatMap(([cat, list]) => list.map(([name, ids]) => ({ cat, name, ids })));
  APPS.skills = {
    title: "skills.db — explorer", label: "Skills", icon: "skills", color: "purple", size: [1040, 640], flush: true,
    render: () => `
      <div class="skills">
        <nav class="sk-cats" aria-label="Skill categories">
          ${Object.entries(D.skillGroups).map(([c, l], i) => `<button class="sk-cat"${i === 0 ? ' aria-current="true"' : ""} data-cat="${esc(c)}">${esc(c)}<span>${l.length}</span></button>`).join("")}
        </nav>
        <div class="sk-main"></div>
        <aside class="sk-side" aria-live="polite"></aside>
      </div>`,
    mount(win, arg) {
      const main = $(".sk-main", win), side = $(".sk-side", win);
      let cat = Object.keys(D.skillGroups)[0];
      function showCat(c) {
        cat = c;
        $$(".sk-cat", win).forEach((b) => (b.dataset.cat === c ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
        const list = D.skillGroups[c], used = list.filter(([, ids]) => ids.length), familiar = list.filter(([, ids]) => !ids.length);
        main.innerHTML = `<h3>${esc(c)}</h3><p>Select a skill to see where I've used it.</p>
          <div class="sk-grid">${used.map(([n, ids]) => `<button class="skill" aria-pressed="false" data-skill="${esc(n)}">${esc(n)}<small>${ids.length}</small></button>`).join("")}</div>
          ${familiar.length ? `<p class="sk-familiar"><span class="label">Also familiar with</span> ${familiar.map(([n]) => esc(n)).join(" · ")}</p>` : ""}`;
        if (used.length) showSkill(used[0][0]); else side.innerHTML = "";
      }
      function showSkill(name) {
        const s = allSkills.find((x) => x.name === name && x.cat === cat) || allSkills.find((x) => x.name === name);
        if (!s) return;
        $$(".skill", main).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.skill === name)));
        const related = allSkills.filter((x) => x.name !== s.name && x.ids.some((id) => s.ids.includes(id))).map((x) => x.name);
        const uniq = [...new Set(related)].slice(0, 14);
        side.innerHTML = `
          <span class="label">${esc(s.cat)}</span>
          <h4>${esc(s.name)}</h4>
          ${s.ids.length ? `<p class="label" style="margin-bottom:10px">Used in</p>${s.ids.map((id) => id === D.experience.id
            ? `<button class="proj-link" data-open="about"><b>${esc(D.experience.title)}</b><span>experience · ${esc(D.experience.when)}</span></button>`
            : `<button class="proj-link" data-open="projects" data-arg="${id}"><b>${esc(projectById[id].name)}</b><span>${esc(projectById[id].code)} · ${esc(projectById[id].category)}</span></button>`).join("")}`
          : `<p class="empty">Familiar with it; no project in this archive uses it yet.</p>`}
          ${uniq.length ? `<p class="label" style="margin:18px 0 10px">Used alongside</p>${uniq.map((n) => `<span class="chip">${esc(n)}</span>`).join("")}` : ""}`;
      }
      win.addEventListener("click", (e) => {
        const c = e.target.closest(".sk-cat"); if (c) { showCat(c.dataset.cat); Sound.click(); return; }
        const s = e.target.closest(".skill"); if (s) { showSkill(s.dataset.skill); Sound.click(); }
      });
      $(".sk-cats", win).addEventListener("keydown", (e) => {
        const tabs = $$(".sk-cat", win), i = tabs.indexOf(document.activeElement);
        if (["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(e.key) && i > -1) {
          e.preventDefault(); const n = tabs[(i + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
          n.focus(); showCat(n.dataset.cat);
        }
      });
      win._skill = (q) => {
        const hit = allSkills.find((x) => x.name.toLowerCase() === String(q).toLowerCase()) || allSkills.find((x) => x.cat.toLowerCase().startsWith(String(q).toLowerCase()));
        if (!hit) return; showCat(hit.cat); if (hit.name.toLowerCase() === String(q).toLowerCase() && hit.ids.length) showSkill(hit.name);
      };
      showCat(cat);
      if (arg) win._skill(arg);
    },
    onArg: (win, q) => win._skill?.(q),
  };

  /* ---------- Mission control ---------- */
  function academicYear() {
    const start = new Date(D.batchStart), end = new Date(D.batchEnd), now = new Date();
    if (now < start) return { year: 0, label: "incoming" };
    if (now > end) return { year: 5, label: "graduated" };
    const months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
    const year = clamp(Math.floor(months / 12) + 1, 1, 4);
    return { year, label: `year ${year} of 4` };
  }
  APPS.mission = {
    title: "records://education", label: "Education", icon: "mission", color: "cyan", size: [900, 680],
    render: () => {
      const ay = academicYear(), scale = D.cgpaScale || 10;
      return `
      <div class="mc">
        <section class="panel w8">
          <div class="ph"><span class="label">Education</span><i><span class="led"></span>enrolled</i></div>
          <div style="font:600 19px var(--ui)">${esc(D.collegeFull)}</div>
          <div style="color:var(--text-2);margin-top:4px">${esc(D.degree)} · ${esc(D.batch)}</div>
          <div class="timeline" aria-label="Academic timeline: ${esc(ay.label)}">
            ${[1, 2, 3, 4].map((y) => `<div class="${y < ay.year ? "done" : y === ay.year ? "now" : ""}">Y${y}${y === ay.year ? " · now" : ""}</div>`).join("")}
          </div>
          <p class="label" style="margin-top:10px;font-size:10px">${esc(ay.label)} · graduating ${esc(D.batchEnd.slice(0, 4))}</p>
        </section>
        <section class="panel">
          <div class="ph"><span class="label">CGPA</span><i>/ ${scale}</i></div>
          <div class="big">${esc(D.cgpa)}<small>/ ${scale}</small></div>
          ${D.cgpaAsOf ? `<p class="label" style="font-size:10px">as of ${esc(D.cgpaAsOf)}</p>` : ""}
        </section>
        <section class="panel w12">
          <div class="ph"><span class="label">Achievements</span></div>
          ${D.achievements.map(([a, r, n]) => `<div class="rank"><span>${esc(a)}${n ? `<small>${esc(n)}</small>` : ""}</span><b>${esc(r)}</b></div>`).join("")}
        </section>
        <section class="panel w12">
          <div class="ph"><span class="label">Relevant coursework</span><i>${D.coursework.length} courses</i></div>
          ${D.coursework.map((x) => `<span class="chip">${esc(x)}</span>`).join("")}
        </section>
      </div>`;
    },
  };

  /* ---------- Contact ---------- */
  APPS.contact = {
    title: "uplink://contact", label: "Contact", icon: "contact", color: "red", size: [520, 520],
    render: () => `
      <p class="lead" style="margin-bottom:18px">${D.availability ? esc(D.availability) + " " : ""}Email is the fastest way to reach me.</p>
      <a class="contact-row" href="mailto:${esc(D.email)}"><span class="k">EMAIL</span><span class="v">${esc(D.email)}</span>${svg("ext")}</a>
      <a class="contact-row" href="${esc(D.github)}" target="_blank" rel="noopener"><span class="k">GITHUB</span><span class="v">${esc(D.github.replace("https://", ""))}</span>${svg("ext")}</a>
      <a class="contact-row" href="${esc(D.linkedin)}" target="_blank" rel="noopener"><span class="k">LINKEDIN</span><span class="v">${esc(linkedinSlug)}</span>${svg("ext")}</a>
      <div class="contact-row"><span class="k">LOCATION</span><span class="v">${esc(D.location)}</span></div>
      <div class="row-actions">
        <button class="btn primary" data-action="copy">${svg("copy")}Copy email</button>
        <button class="btn" data-action="resume">${svg("resume")}Download resume</button>
      </div>`,
    mount: (win) => {
      $('[data-action="copy"]', win).addEventListener("click", () => copyText(D.email, "email copied"));
      $('[data-action="resume"]', win).addEventListener("click", downloadResume);
    },
  };

  /* ---------- Terminal ---------- */
  const termHistory = (() => { try { const h = JSON.parse(sess.get("hist") || "[]"); return Array.isArray(h) ? h : []; } catch { return []; } })();
  APPS.terminal = {
    title: `${D.handle}@santos: ~`, label: "Terminal", icon: "terminal", color: "green", size: [720, 460], flush: true,
    focusTarget: "input",
    render: () => `<div class="term" role="log" aria-label="Terminal output"><div class="out"></div>
      <div class="row"><span class="t-p">${esc(D.handle)}@santos:~$</span><span class="inwrap"><span class="ghost" aria-hidden="true"></span><input aria-label="Terminal command" spellcheck="false" autocomplete="off" autocapitalize="off" enterkeyhint="send" /></span></div></div>`,
    mount: (win, arg) => Terminal(win, arg),
    onArg: (win, cmd) => win._run?.(cmd),
  };

  function Terminal(win, initial) {
    const out = $(".out", win), inp = $("input", win), ghost = $(".ghost", win), term = $(".term", win);
    let hi = termHistory.length;
    const timers = []; // pending delayed output, cancelled by `clear`
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const print = (s = "") => { out.insertAdjacentHTML("beforeend", `<div>${s}</div>`); term.scrollTop = term.scrollHeight; };
    const C = (cls, s) => `<span class="t-${cls}">${s}</span>`; // s must already be escaped
    const link = (url, text = url) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`;
    const table = (rows) => `<div class="t-table">${rows.map(([a, b]) => `<span>${a}</span><span>${b}</span>`).join("")}</div>`;
    term.addEventListener("click", (e) => { if (!e.target.closest("a") && !getSelection().toString()) inp.focus(); });

    const APP_IDS = Object.keys(APPS);
    const CMDS = dict(Object.entries({
      help: { d: "list commands", run: () => {
        const rows = Object.entries(CMDS).filter(([, c]) => !c.hidden).map(([k, c]) => [C("p", esc(k) + (c.u ? " " + esc(c.u) : "")), C("d", esc(c.d))]);
        print(C("c", "santOS shell — commands")); print(table(rows));
        print(C("d", "tab: autocomplete · →: accept suggestion · ↑↓: history · ctrl+l: clear · some commands are hidden."));
      } },
      whoami: { d: "who is this?", run: () => print(`${C("b", esc(D.name))}\n${C("p", esc(D.headline))}\n${esc(D.college)} · ${esc(D.batch)} · ${esc(academicYear().label)}\n\n${esc(D.tagline)}`) },
      projects: { d: "list projects (optionally by category)", u: "[category]", run: (a) => {
        const q = a.join(" ").toLowerCase();
        const list = D.projects.filter((p) => !q || p.category.toLowerCase().includes(q) || (q === "featured" && p.featured));
        if (!list.length) return print(C("e", `no projects in category '${esc(q)}'.`) + " " + C("d", "categories: " + esc(D.categories.join(", "))));
        print(table(list.map((p) => [C(p.featured ? "p" : "d", esc(p.id)), `${esc(p.name)} ${C("d", "· " + esc(p.category))}${p.flagship ? " " + C("a", "★ flagship") : ""}`])));
        print(C("d", "→ project <id> for details · open <id> to view in the archive"));
      } },
      project: { d: "show one project's dossier", u: "<id>", run: (a) => {
        const p = projectById[(a[0] || "").toLowerCase()];
        if (!p) return print(C("e", a[0] ? `project '${esc(a[0])}' not found.` : "usage: project <id>") + " " + C("d", "ids: " + esc(Object.keys(projectById).join(", "))));
        print(`${C("m", esc(p.code))} ${C("b", esc(p.name))}\n${esc(p.line)}\n\n${C("d", "problem")}  ${esc(p.problem)}\n${p.context ? C("d", "context") + "  " + esc(p.context) + "\n" : ""}${p.myPart ? C("d", "my part") + "  " + esc(p.myPart) + "\n" : ""}${C("d", "stack  ")}  ${esc(p.stack.join(", "))}`);
        print(p.features.map((f) => "  " + C("p", "▸") + " " + esc(f)).join("\n"));
        if (p.github) print(`${C("d", "source ")}  ${link(p.github)}`);
        if (p.live) print(`${C("d", "live   ")}  ${link(p.live)}`);
        print(C("d", `→ open ${esc(p.id)}  (architecture diagram in the archive)`));
      } },
      skills: { d: "skill tree, or one category", u: "[category]", run: (a) => {
        const q = a.join(" ").toLowerCase();
        const groups = Object.entries(D.skillGroups).filter(([c]) => !q || c.toLowerCase().includes(q));
        if (!groups.length) return print(C("e", `no category matches '${esc(q)}'.`));
        groups.forEach(([c, l]) => print(`${C("m", esc(c))}\n  ${l.map(([n]) => esc(n)).join(C("d", " · "))}`));
        print(C("d", "→ open skills to see which projects use each skill"));
      } },
      education: { d: "academic record", run: () => {
        print(`${C("b", esc(D.collegeFull))}\n${esc(D.degree)} · ${esc(D.batch)} · ${esc(academicYear().label)}\nCGPA ${C("p", esc(D.cgpa))} / ${D.cgpaScale}`);
        print(D.achievements.map(([a, r, n]) => `  ${C("a", "◆")} ${esc(a)}: ${C("p", esc(r))}${n ? " " + C("d", "(" + esc(n) + ")") : ""}`).join("\n"));
        print(C("d", "coursework: ") + esc(D.coursework.join(", ")));
      } },
      experience: { d: "work experience", run: () => {
        const x = D.experience;
        print(`${C("b", esc(x.title))} · ${esc(x.role)} ${C("d", "· " + esc(x.when))}`);
        print(x.points.map((p) => "  " + C("p", "▸") + " " + esc(p)).join("\n"));
      } },
      contact: { d: "how to reach me", run: () => print(table([[C("d", "email"), `<a href="mailto:${esc(D.email)}">${esc(D.email)}</a>`], [C("d", "github"), link(D.github)], [C("d", "linkedin"), link(D.linkedin, linkedinSlug)], [C("d", "location"), esc(D.location)]])) },
      github: { d: "open GitHub profile", run: () => { print(`opening ${link(D.github)}`); openLink(D.github); } },
      linkedin: { d: "open LinkedIn profile", run: () => { print(`opening ${link(D.linkedin, "LinkedIn")}`); openLink(D.linkedin); } },
      resume: { d: "download resume PDF", run: () => { print(C("d", "requesting resume.pdf…")); downloadResume(); } },
      email: { d: "copy email address", run: () => { copyText(D.email, "email copied"); print(`copied ${C("p", esc(D.email))}`); } },
      open: { d: "open an app or project", u: "<app|project>", run: (a) => {
        const t = (a[0] || "").toLowerCase();
        if (projectById[t]) { openApp("projects", t); return print(C("d", `opening ${esc(t)} in the archive…`)); }
        if (APPS[t] && t !== "terminal") { openApp(t); return print(C("d", `launching ${esc(t)}…`)); }
        if (t === "github" || t === "linkedin") return CMDS[t].run([]);
        print(C("e", `open: unknown target '${esc(t)}'.`) + " " + C("d", "apps: " + APP_IDS.join(", ") + " · or a project id"));
      } },
      neofetch: { d: "system information", run: () => {
        const logo = ["  ███╗   ██╗", "  ████╗  ██║", "  ██╔██╗ ██║", "  ██║╚██╗██║", "  ██║ ╚████║", "  ╚═╝  ╚═══╝", "", ""];
        const info = [
          C("c", `${esc(D.handle)}@santos`), C("d", "──────────────"),
          `${C("m", "OS     ")} santOS 5.0 (vanilla JS, 0 deps)`, `${C("m", "Host   ")} ${esc(D.college)}`,
          `${C("m", "Uptime ")} ${esc(academicYear().label)}`, `${C("m", "Shell  ")} santos-sh`,
          `${C("m", "Pkgs   ")} ${D.projects.length} projects · ${allSkills.length} skills`, `${C("m", "Focus  ")} distributed systems, backend`,
        ];
        if (term.clientWidth < 560) print(info.join("\n"));
        else print(logo.map((l, i) => C("p", l.padEnd(16)) + "  " + (info[i] || "")).join("\n"));
      } },
      history: { d: "command history", run: () => print(termHistory.map((c, i) => `${C("d", String(i + 1).padStart(3))}  ${esc(c)}`).join("\n") || C("d", "(empty)")) },
      clear: { d: "clear the screen", run: () => { timers.splice(0).forEach(clearTimeout); out.innerHTML = ""; } },
      sound: { d: "interface sound on/off", u: "[on|off]", run: (a) => { a[0] ? Sound.set(a[0] === "on") : Sound.toggle(); print(`sound ${C("p", Sound.on ? "on" : "off")}`); } },
      matrix: { d: "follow the white rabbit", run: () => { Matrix.run(7000); print(C("p", "wake up, visitor…")); } },
      coffee: { d: "refuel", run: () => print(C("a", "      ( (\n       ) )\n    ........\n    |      |]\n    \\      /\n     `----'") + "\n" + C("d", "brewing… fuel for the next segfault.")) },
      sudo: { d: "try: sudo hire santosh", u: "<cmd>", run: (a) => {
        const s = a.join(" ").toLowerCase();
        if (/^hire\b/.test(s)) {
          print(`${C("d", "[sudo] password for recruiter: ********")}\n${C("p", "access granted.")} initiating offer protocol…`);
          ["verifying distributed-systems experience… " + C("p", "ok"), (statOf("docstore", 0) ? `checking test discipline (${esc(statOf("docstore", 0)[0])} ${esc(statOf("docstore", 0)[1])})… ` : "checking test discipline… ") + C("p", "ok"), "opening uplink channel → contact"]
            .forEach((l, i) => later(() => print("  " + C("c", "▸") + " " + l), 350 * (i + 1)));
          later(() => openApp("contact"), 1500); toast("★ excellent decision ★"); Sound.ok(); return;
        }
        if (/rm\s+-rf/.test(s)) return print(`${C("e", "nice try.")} writes here are fsynced to two WALs.\n${C("d", "0 acknowledged writes lost.")}`);
        print(C("e", `${esc(D.handle)} is not in the sudoers file. This incident will be reported.`));
      } },
      // ---- utility (hidden from help to keep it focused) ----
      ls: { hidden: true, run: (a) => (a[0]?.startsWith("proj") ? CMDS.projects.run([]) : print(`${C("c", "projects/")}  ${C("c", "skills/")}  about.txt  contact.txt  resume.pdf  ${C("d", ".secrets")}`)) },
      cat: { hidden: true, run: (a) => {
        const f = (a[0] || "").replace(/^projects\//, "");
        if (f === "about.txt") return CMDS.whoami.run();
        if (f === "contact.txt") return CMDS.contact.run();
        if (f === "resume.pdf") return CMDS.resume.run();
        if (f === ".secrets") return CMDS.dev.run();
        if (projectById[f]) return CMDS.project.run([f]);
        print(C("e", f ? `cat: ${esc(f)}: no such file` : "cat: missing operand") + " " + C("d", "try: ls"));
      } },
      man: { hidden: true, run: (a) => { const c = CMDS[a[0]]; print(c && !c.hidden ? `${C("p", esc(a[0]))} ${esc(c.u || "")} — ${esc(c.d)}` : C("e", `no manual entry for ${esc(a[0] || "")}`)); } },
      pwd: { hidden: true, run: () => print("/home/" + esc(D.handle)) },
      date: { hidden: true, run: () => print(esc(new Date().toString())) },
      echo: { hidden: true, run: (a) => print(esc(a.join(" "))) },
      cd: { hidden: true, run: () => print(C("d", "this shell only knows 'hop'. (inside joke — see the POSIX Shell project)")) },
      hop: { hidden: true, run: () => print(C("p", "hopped.") + " " + C("d", "you're still here though.")) },
      exit: { hidden: true, run: () => WM.close("terminal") },
      uptime: { hidden: true, run: () => print(`up ${Math.round(performance.now() / 1000)}s · ${WM.wins.size} window(s) · load avg: curiosity`) },
      dev: { hidden: true, run: () => print(`${C("m", "// developer notes")}\n  built with: vanilla HTML/CSS/JS · no framework · no build step\n  content:    data.js (edit it, the UI follows)\n  windows:    drag · snap to edges · resize · Alt+\` to switch\n  eggs:       ${C("d", "↑↑↓↓←→←→BA · hack · redalert · flip · vim · git log")}\n  source:     ${link(D.github)}`) },
      hack: { hidden: true, run: () => ["bypassing firewall…", "decrypting mainframe…", "escalating privileges…", "accessing recruiter.db…", C("e", "ACCESS DENIED") + " — you'd rather hire the person who builds the firewall."]
        .forEach((l, i) => later(() => print(`${C("p", `[${String(i * 25).padStart(3)}%]`)} ${l}`), i * 420)) },
      redalert: { hidden: true, run: () => { document.body.classList.toggle("redalert"); print(C("e", "// palette override toggled")); } },
      flip: { hidden: true, run: () => { document.body.classList.toggle("flip"); print("ʇɐɥʇ ǝʞᴉl ʇsnɾ"); } },
      vim: { hidden: true, run: () => print(C("d", "you are now trapped in vim. type :q to escape.")) },
      ":q": { hidden: true, run: () => print(C("p", "escaped vim.") + " achievement unlocked.") },
      git: { hidden: true, run: (a) => (a[0] === "log"
        ? print(`${C("a", "commit 5a3d0c1")} (HEAD → main)\n    built a database. then a file system. then a shell.\n    ${C("d", "next: your team's infra?")}`)
        : print(C("d", "usage: git log"))) },
      ssh: { hidden: true, run: () => print(C("e", "ssh: permission denied (publickey).") + " " + C("d", "try 'contact' instead.")) },
      ping: { hidden: true, run: (a) => { const t = esc(a[0] || "santos"); [0, 1, 2].forEach((i) => later(() => print(`64 bytes from ${t}: icmp_seq=${i + 1} ttl=64 time=${(Math.random() * 3 + 0.4).toFixed(2)} ms`), i * 380)); } },
      xyzzy: { hidden: true, run: () => print(C("m", "A hollow voice says: \"Plugh.\"")) },
      "42": { hidden: true, run: () => print("the answer. but what was the question?") },
    }));
    const ALIASES = dict(Object.entries({ "?": "help", ll: "ls", dir: "ls", cls: "clear", proj: "projects", about: "whoami", cv: "resume", mail: "email" }));
    const visibleCmds = Object.keys(CMDS).filter((k) => !CMDS[k].hidden);

    function argPool(cmd) {
      if (["project", "cat"].includes(cmd)) return Object.keys(projectById);
      if (cmd === "open") return [...APP_IDS.filter((a) => a !== "terminal"), ...Object.keys(projectById), "github", "linkedin"];
      if (cmd === "projects") return ["featured", ...D.categories.map((c) => c.toLowerCase())];
      if (cmd === "skills") return Object.keys(D.skillGroups).map((c) => c.toLowerCase());
      if (cmd === "sudo") return ["hire santosh"];
      if (cmd === "sound") return ["on", "off"];
      if (cmd === "git") return ["log"];
      return [];
    }
    function suggestions(value) {
      const parts = value.replace(/^\s+/, "").split(/\s+/);
      if (parts.length <= 1) return visibleCmds.filter((c) => c.startsWith(parts[0].toLowerCase()));
      const cmd = ALIASES[parts[0]] || parts[0];
      const rest = parts.slice(1).join(" ").toLowerCase();
      return argPool(cmd).filter((x) => x.startsWith(rest)).map((x) => parts[0] + " " + x);
    }
    function updateGhost() {
      const v = inp.value;
      const s = v ? suggestions(v).find((x) => x.length > v.trim().length && x.startsWith(v.replace(/^\s+/, ""))) : "";
      ghost.textContent = s ? v + s.slice(v.replace(/^\s+/, "").length) : "";
    }
    function lev(a, b) {
      const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
      for (let j = 1; j <= b.length; j++) dp[0][j] = j;
      for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      return dp[a.length][b.length];
    }

    function run(raw, echo = true) {
      const line = String(raw).trim();
      if (echo) print(`${C("p", esc(D.handle) + "@santos:~$")} ${esc(line)}`);
      if (!line) return;
      if (termHistory.at(-1) !== line) { termHistory.push(line); if (termHistory.length > 100) termHistory.shift(); sess.set("hist", JSON.stringify(termHistory)); }
      hi = termHistory.length;
      const [c0, ...args] = line.split(/\s+/);
      const name = ALIASES[c0.toLowerCase()] || c0.toLowerCase();
      if (name === "rm" && args.join(" ").includes("-rf")) return CMDS.sudo.run(["rm", "-rf"]);
      const cmd = CMDS[name];
      if (cmd) { try { cmd.run(args); } catch (err) { print(C("e", "internal error: " + esc(err.message))); console.error(err); } return; }
      Sound.error();
      const best = visibleCmds.map((k) => [k, lev(name, k)]).sort((a, b) => a[1] - b[1])[0];
      print(`${C("e", "command not found: " + esc(c0))}${best && best[1] <= 2 ? " — did you mean " + C("p", best[0]) + "?" : ""} ${C("d", "type 'help' for the list.")}`);
    }

    inp.addEventListener("input", updateGhost);
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { const v = inp.value; inp.value = ""; ghost.textContent = ""; run(v); }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (hi > 0) { inp.value = termHistory[--hi]; updateGhost(); } }
      else if (e.key === "ArrowDown") { e.preventDefault(); hi = Math.min(hi + 1, termHistory.length); inp.value = termHistory[hi] ?? ""; updateGhost(); }
      else if (e.key === "Tab") {
        if (!inp.value.trim() || e.shiftKey) return; // empty prompt: let Tab move focus out of the terminal
        e.preventDefault();
        const m = suggestions(inp.value);
        if (m.length === 1) inp.value = m[0] + " ";
        else if (m.length > 1) {
          let pre = m[0]; m.forEach((x) => { while (!x.startsWith(pre)) pre = pre.slice(0, -1); });
          if (pre.length > inp.value.replace(/^\s+/, "").length) inp.value = pre;
          else print(C("d", m.map((x) => esc(x.includes(" ") ? x.slice(x.indexOf(" ") + 1) : x)).join("   ")));
        }
        updateGhost();
      } else if (e.key === "ArrowRight" && ghost.textContent && inp.selectionStart === inp.value.length) { e.preventDefault(); inp.value = ghost.textContent; updateGhost(); }
      else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); CMDS.clear.run(); }
      else if (e.key === "c" && e.ctrlKey && !getSelection().toString()) { e.preventDefault(); print(`${C("p", esc(D.handle) + "@santos:~$")} ${esc(inp.value)}^C`); inp.value = ""; ghost.textContent = ""; }
      else if (e.key === "Escape" && inp.value) { e.stopPropagation(); inp.value = ""; ghost.textContent = ""; }
    });

    print(`${C("c", "santOS shell")} ${C("d", "— type")} ${C("p", "help")} ${C("d", "to begin. Tab autocompletes, ↑↓ browse history, Esc closes.")}`);
    win._run = (cmd) => run(cmd);
    if (initial) run(initial);
  }

  /* ============================== landing ============================ */
  function buildLanding() {
    const [a, b] = D.headline.split("|").map((s) => s.trim());
    $("#heroHeadline").innerHTML = `${esc(a)}<span class="sep">|</span>${esc(b || "")}`;
    $("#heroTagline").textContent = D.tagline;
    const yr = D.batchEnd.slice(2, 4);
    $("#heroKicker").textContent = `${D.college} · ${D.degreeShort || D.degree} '${yr}${D.availability ? " · " + D.availability : ""}`;
    const cta = $("#heroCta");
    cta.innerHTML = `
      <button class="btn primary" data-open="projects">${svg("projects")}View Projects</button>
      <a class="btn" href="${esc(D.resume)}" data-action="resume">${svg("resume")}Download Resume</a>
      <a class="btn" href="${esc(D.github)}" target="_blank" rel="noopener">${svg("github")}GitHub</a>
      <button class="btn" data-open="contact">${svg("contact")}Contact Me</button>`;
    cta.addEventListener("click", (e) => {
      const o = e.target.closest("[data-open]"); if (o) return openApp(o.dataset.open);
      if (e.target.closest('[data-action="resume"]')) downloadResume(e);
    });
    const h1 = $("#heroName");
    const glitch = () => { if (reduced()) return; h1.classList.remove("on"); void h1.offsetWidth; h1.classList.add("on"); };
    h1.addEventListener("mouseenter", glitch);
    h1.addEventListener("animationend", () => h1.classList.remove("on"));
    setInterval(() => { if (!document.hidden && !WM.wins.size) glitch(); }, 9000);
    buildTulsi();
  }

  // Tulsi (holy basil), modelled in 3D and drawn as SVG — no image, no library.
  // Geometry is built once in 3D: a main stem with decussate branch pairs (each pair
  // turned 90° from the last, so branches spread in every direction, toward and away
  // from the viewer), leaves as oriented 3D planes, and manjari spikes as whorls of
  // flowers around their axis. Each render rotates + perspective-projects everything,
  // sorts back-to-front and fades distant parts. Pointer movement turns the plant.
  function buildTulsi() {
    const host = $("#constellation");
    let seed = 1042; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const f = (n) => n.toFixed(1), R = Math.PI / 180;
    // ---- tiny vector kit ----
    const V = (x, y, z) => [x, y, z];
    const vadd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    const vmul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const vlen = (a) => Math.hypot(a[0], a[1], a[2]) || 1;
    const vnorm = (a) => vmul(a, 1 / vlen(a));
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const UP = V(0, 1, 0);
    const horiz = (phi) => V(Math.cos(phi * R), 0, Math.sin(phi * R));
    const dirOf = (phi, elev) => vadd(vmul(horiz(phi), Math.cos(elev * R)), vmul(UP, Math.sin(elev * R)));
    const bez = (p0, p1, p2, p3) => ({
      at(t) { const u = 1 - t; return [0, 1, 2].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]); },
      tan(t) { const u = 1 - t; return vnorm([0, 1, 2].map((k) => 3 * u * u * (p1[k] - p0[k]) + 6 * u * t * (p2[k] - p1[k]) + 3 * t * t * (p3[k] - p2[k]))); },
    });

    // ---- 3D primitives ----
    const prims = []; // {k:'seg'|'leaf'|'fl', ...}
    function stem(c, w0, w1, n = 7) {
      for (let i = 0; i < n; i++) prims.push({ k: "seg", a: c.at(i / n), b: c.at((i + 1) / n), w: w0 + (w1 - w0) * (i / n), cls: "st" });
    }
    function leafShape(L) {
      const Wd = L * 0.4, N = 24, pts = [];
      const half = (u) => Wd * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.95) * (1 - 0.15 * u);
      for (let i = 0; i <= N; i++) { const u = i / N; pts.push([half(u) + (u > 0.25 && u < 0.92 && i % 2 ? 0.8 : 0), -L * u]); }
      const blade = `M0,0 L${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(" L")} L${pts.slice().reverse().map(([x, y]) => `${f(-x)},${f(y)}`).join(" L")}Z`;
      const shade = `M0,0 L${pts.map(([x, y]) => `${f(-x)},${f(y)}`).join(" L")} L0,${f(-L)}Z`;
      let vn = `M0,0 L0,${f(-L * 0.96)}`;
      for (let i = 1; i <= 4; i++) { const y0 = -L * (0.1 + i * 0.17), h = half(0.1 + i * 0.17) * 0.85; vn += ` M0,${f(y0)} Q${f(h * 0.6)},${f(y0 - L * 0.04)} ${f(h)},${f(y0 - L * 0.16)} M0,${f(y0)} Q${f(-h * 0.6)},${f(y0 - L * 0.04)} ${f(-h)},${f(y0 - L * 0.16)}`; }
      return `<path class="lf" d="${blade}"/><path class="sh" d="${shade}"/><path class="vn" d="${vn}"/>`;
    }
    function leaves(c, from, to, size, count) {
      for (let i = 0; i < count; i++) {
        const t = from + ((to - from) * i) / Math.max(1, count - 1), p = c.at(t), T = c.tan(t);
        let S = cross(T, UP); if (vlen(S) < 0.05) S = V(1, 0, 0); S = vnorm(S);
        const N = vnorm(cross(S, T));
        const beta = ((i % 2 ? 90 : 0) + (rnd() - 0.5) * 30) * R; // decussate on the branch
        const A = vnorm(vadd(vmul(S, Math.cos(beta)), vmul(N, Math.sin(beta))));
        for (const sg of [1, -1]) {
          let ld = vadd(vmul(T, Math.cos(68 * R)), vmul(A, sg * Math.sin(68 * R)));
          ld = vnorm(vadd(ld, V(0, -0.18 - rnd() * 0.15, 0))); // slight droop
          // blade faces up and outward from the plant's axis (so it isn't seen edge-on)
          let out = V(ld[0], 0, ld[2]); out = vlen(out) < 0.05 ? A : vnorm(out);
          const face = vnorm(vadd(vmul(UP, 0.75), vmul(out, 0.9)));
          let wd = cross(face, ld); if (vlen(wd) < 0.05) wd = cross(ld, V(1, 0, 0)); wd = vnorm(wd);
          const L = size * (1 - t * 0.5) * (0.85 + rnd() * 0.3);
          const r = rnd(), tone = r < 0.28 ? "pu" : r < 0.6 ? "lt" : "dk";
          prims.push({ k: "leaf", p, ld, wd, n: cross(wd, ld), shape: leafShape(L), tone });
        }
      }
    }
    function manjari(p, d, len) {
      len *= 0.85; // spikes kept slightly short
      d = vnorm(d);
      let a = cross(d, UP); if (vlen(a) < 0.05) a = V(1, 0, 0); a = vnorm(a);
      const b = vnorm(cross(a, d)), end = vadd(p, vmul(d, len));
      prims.push({ k: "seg", a: p, b: end, w: 1.1, cls: "sp" });
      const n = Math.round(len / 8.5);
      for (let i = 0; i < n; i++) {
        const t = i / n, q = vadd(p, vmul(d, len * (0.05 + t * 0.95))), open = t < 0.62, s = 1.15 - t * 0.6;
        prims.push({ k: "fl", p: q, r: 1.6 * s, cls: "calyx" });
        for (let j = 0; j < 4; j++) {
          const ang = (j * 90 + i * 45) * R, rad = (open ? 4.7 : 2.6) * s;
          const off = vadd(vmul(a, Math.cos(ang) * rad), vmul(b, Math.sin(ang) * rad));
          prims.push({ k: "fl", p: vadd(vadd(q, off), vmul(d, open ? 1.5 : 0.6)), r: (open ? 1.85 : 1.15) * s, cls: open ? "open" : "bud" });
        }
      }
      prims.push({ k: "fl", p: end, r: 1.5, cls: "bud" });
    }

    // ---- grow the plant (units ≈ px; y up, origin at soil centre) ----
    const H = 400;
    const main = bez(V(0, 0, 0), V(-6, H * 0.35, 4), V(8, H * 0.7, -6), V(2, H, 0));
    stem(main, 7, 2.2, 10);
    leaves(main, 0.04, 0.93, 64, 9);
    manjari(main.at(1), vadd(main.tan(1), UP), 110);
    // [t on stem, branch length, start elevation°, tip elevation°]
    const pairs = [[0.04, 205, 4, 38], [0.13, 220, 10, 44], [0.23, 215, 17, 50], [0.34, 195, 25, 56], [0.45, 172, 32, 61], [0.56, 148, 39, 65], [0.67, 120, 46, 70], [0.78, 92, 53, 74], [0.88, 64, 60, 78]];
    pairs.forEach(([t, L, e0, eT], k) => {
      const base = k * 90 + k * 17 + 25 + (rnd() - 0.5) * 24; // decussate + slight spiral so 9 pairs don't stack // decussate: each pair turned ~90°
      for (const side of [0, 180]) {
        const phi = base + side + (rnd() - 0.5) * 22, o = main.at(t), Lb = L * (0.88 + rnd() * 0.22);
        const em = (e0 + eT) / 2 + 4;
        const p3 = vadd(o, vadd(vmul(horiz(phi), Lb * Math.cos(em * R)), vmul(UP, Lb * Math.sin(em * R))));
        const c = bez(o, vadd(o, vmul(dirOf(phi, e0), Lb * 0.42)), vadd(p3, vmul(dirOf(phi, eT), -Lb * 0.3)), p3);
        stem(c, Math.max(1.6, 4.8 - k * 0.42), 1.3);
        leaves(c, 0.1, 0.9, Math.max(34, 60 - k * 3), k < 5 ? 5 : 3);
        manjari(c.at(1), vadd(c.tan(1), vmul(UP, 0.4)), 82 - k * 6 + rnd() * 16);
        if (k < 6) (k < 4 ? [[0.36, 55], [0.58, -50], [0.8, 40]] : [[0.5, 50]]).forEach(([st, dphi]) => { // side shoots, turned off the branch plane
          const so = c.at(st), sp = phi + dphi + (rnd() - 0.5) * 20, sl = Lb * (0.42 - st * 0.18);
          const sc = bez(so, vadd(so, vmul(dirOf(sp, 25), sl * 0.4)), vadd(so, vmul(dirOf(sp, 50), sl * 0.75)), vadd(so, vmul(dirOf(sp, 62), sl)));
          stem(sc, 1.9, 1, 4);
          leaves(sc, 0.15, 0.8, 34, 3);
          manjari(sc.at(1), vadd(sc.tan(1), vmul(UP, 0.5)), 44 + rnd() * 16);
        });
      }
    });

    // ---- camera ----
    const CX = 270, CY = 520, FOC = 1100;
    const defs = `<defs>
      <linearGradient id="tlG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1f6b45"/><stop offset="1" stop-color="#47b277"/></linearGradient>
      <linearGradient id="tlL" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2f8a52"/><stop offset="1" stop-color="#8fdc8a"/></linearGradient>
      <linearGradient id="tlP" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3b2552"/><stop offset=".55" stop-color="#5b3f7a"/><stop offset="1" stop-color="#3f7c5c"/></linearGradient>
      <linearGradient id="tlU" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3f6e50"/><stop offset="1" stop-color="#7fb383"/></linearGradient>
      <linearGradient id="tlPot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#11151d"/><stop offset=".4" stop-color="#2a303c"/><stop offset="1" stop-color="#0c1017"/></linearGradient>
    </defs>`;
    function render(yaw, pitch) {
      const cy = Math.cos(yaw * R), sy = Math.sin(yaw * R), cp = Math.cos(pitch * R), sp = Math.sin(pitch * R);
      const rot = ([x, y, z]) => { const x1 = x * cy - z * sy, z1 = x * sy + z * cy; return [x1, y * cp - z1 * sp, y * sp + z1 * cp]; };
      const proj = (p) => { const [x, y, z] = rot(p), s = FOC / (FOC - z); return [CX + x * s, CY - y * s, z, s]; };
      const items = [];
      for (const q of prims) {
        if (q.k === "seg") {
          const A = proj(q.a), B = proj(q.b);
          items.push([(A[2] + B[2]) / 2, `<path class="${q.cls}" d="M${f(A[0])},${f(A[1])} L${f(B[0])},${f(B[1])}" style="stroke-width:${(q.w * A[3]).toFixed(2)}"/>`]);
        } else if (q.k === "fl") {
          const P = proj(q.p);
          items.push([P[2], `<circle class="${q.cls}" cx="${f(P[0])}" cy="${f(P[1])}" r="${(q.r * P[3]).toFixed(2)}"/>`]);
        } else {
          const P = proj(q.p), l = rot(q.ld), w = rot(q.wd), n = rot(q.n), s = P[3];
          const facing = n[2] * -1 + n[1] * 0.2; // >0: upper side faces camera
          const tone = facing < -0.15 ? "un" : q.tone; // seeing the paler underside
          // affine map: local x -> projected width dir, local -y -> projected length dir
          const m = `matrix(${(w[0] * s).toFixed(3)},${(-w[1] * s).toFixed(3)},${(-l[0] * s).toFixed(3)},${(l[1] * s).toFixed(3)},${f(P[0])},${f(P[1])})`;
          items.push([P[2], `<g class="tl-leaf ${tone}" transform="${m}">${q.shape}</g>`]);
        }
      }
      const zs = items.map((i) => i[0]), z0 = Math.min(...zs), z1 = Math.max(...zs);
      items.sort((a, b) => a[0] - b[0]);
      const body = items.map(([z, h]) => { const d = (z - z0) / (z1 - z0 || 1); return d > 0.62 ? h : `<g opacity="${(0.42 + d * 0.93).toFixed(2)}">${h}</g>`; }).join("");
      // pot: frustum seen from slightly above
      const rTop = 92, rBot = 66, hPot = 118, ry = (r) => r * sp, bY = CY + hPot * cp;
      const pot = `<g class="tl-pot">
        <path class="body" d="M${CX - rTop},${CY + 8} L${CX - rBot},${f(bY)} A${rBot},${f(ry(rBot))} 0 0 0 ${CX + rBot},${f(bY)} L${CX + rTop},${CY + 8} Z"/>
        <path class="band" d="M${CX - rTop + 8},${f(CY + 52)} A${rTop - 10},${f(ry(rTop - 10))} 0 0 0 ${CX + rTop - 8},${f(CY + 52)} M${CX - rTop + 16},${f(CY + 92)} A${rTop - 18},${f(ry(rTop - 18))} 0 0 0 ${CX + rTop - 16},${f(CY + 92)}"/>
        <ellipse class="rim" cx="${CX}" cy="${CY + 4}" rx="${rTop + 6}" ry="${f(ry(rTop + 6) + 4)}"/>
        <ellipse class="soil" cx="${CX}" cy="${CY + 3}" rx="${rTop - 4}" ry="${f(ry(rTop - 4))}"/></g>`;
      return `<svg viewBox="-20 40 580 640" role="img" aria-label="3D drawing of a flowering tulsi (holy basil) plant in a pot, generated with code">${defs}${pot}<g class="tl-plant">${body}</g></svg>`;
    }

    // Drag to spin freely (mouse, touch, pen); re-projected at most once per frame.
    let yaw = 20, pitch = 20, raf = 0, drag = null;
    host.innerHTML = render(yaw, pitch);
    const draw = () => { raf = 0; host.innerHTML = render(yaw, pitch); };
    const queue = () => { if (!raf) raf = requestAnimationFrame(draw); };
    host.style.pointerEvents = "auto"; host.style.cursor = "grab"; host.style.touchAction = "none";
    host.addEventListener("pointerdown", (e) => {
      drag = { x: e.clientX, y: e.clientY }; host.setPointerCapture(e.pointerId); host.style.cursor = "grabbing";
    });
    host.addEventListener("pointermove", (e) => {
      if (!drag) return;
      yaw = (yaw + (e.clientX - drag.x) * 0.5) % 360;
      pitch = Math.max(-10, Math.min(60, pitch + (e.clientY - drag.y) * 0.3));
      drag = { x: e.clientX, y: e.clientY };
      queue();
    });
    const end = () => { drag = null; host.style.cursor = "grab"; };
    host.addEventListener("pointerup", end);
    host.addEventListener("pointercancel", end);
  }

  /* ============================ global keys ========================== */
  const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let kp = 0;
  addEventListener("keydown", (e) => {
    // Konami
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    kp = k === KONAMI[kp] ? kp + 1 : k === KONAMI[0] ? 1 : 0;
    if (kp === KONAMI.length) { kp = 0; document.body.classList.toggle("redalert"); Matrix.run(4000); toast("⚠ GOD MODE — palette overridden. +30 lives"); Sound.ok(); }

    if (Switcher.active || !$("#ctxmenu").hidden) return;
    if (e.key === "Escape") {
      const top = WM.order().find((w) => !w.min);
      if (top && top.el.contains(document.activeElement) || top && document.activeElement === document.body) { e.preventDefault(); WM.close(top.el.dataset.app); }
    }
    if (e.altKey && !e.ctrlKey && e.key.toLowerCase() === "t") { e.preventDefault(); openApp("terminal"); }
    if (e.altKey && !e.ctrlKey && e.key.toLowerCase() === "p") { e.preventDefault(); openApp("projects"); }
  });

  // brand menu + hidden hint
  let brandClicks = 0;
  $("#brand").addEventListener("click", (e) => {
    if (++brandClicks % 5 === 0) toast("root node found → try `sudo hire santosh` in the terminal");
    const r = e.currentTarget.getBoundingClientRect(); Ctx.show(r.left, r.bottom + 6);
  });

  console.log("%csantOS", "font:900 36px Orbitron,monospace;color:#39ff88");
  console.log(`%cpoking around the source? good instinct.\n→ ${D.email}\n→ terminal: try 'dev', 'hack', or the Konami code.`, "color:#2de2ff;font-family:monospace");

  /* ======================= URL routing (#app / #project) ============= */
  // The hash mirrors the focused window (replaceState, so history isn't spammed).
  // On phones, opening a sheet pushes one history entry so the back gesture closes it.
  const Route = (() => {
    let ready = false, pushed = false, last = null;
    const target = (top) => (!top ? "" : top.el.dataset.app === "projects" && top.el._sel ? top.el._sel() : top.el.dataset.app);
    function sync(top) {
      if (!ready) return;
      const h = target(top);
      if (h === last) return; last = h;
      const url = location.pathname + location.search + (h ? "#" + h : "");
      if (h && isMobile() && !pushed) { history.pushState({ santos: 1 }, "", url); pushed = true; }
      else history.replaceState(history.state, "", url);
      if (!h) pushed = false;
    }
    function go(id) {
      if (!id) return false;
      if (projectById[id]) return openApp("projects", id);
      if (APPS[id]) return openApp(id);
      return false;
    }
    addEventListener("popstate", () => {
      const id = location.hash.slice(1);
      if (!id) { pushed = false; last = ""; WM.closeAll(); return; }
      last = null; go(decodeURIComponent(id));
    });
    addEventListener("hashchange", () => { const id = decodeURIComponent(location.hash.slice(1)); if (id && id !== last) go(id); });
    return { sync, go, start: () => { ready = true; sync(WM.order().find((w) => !w.min)); } };
  })();

  /* ================================ init ============================= */
  // reduced effects: saved choice wins; otherwise default on for low-end devices / reduced transparency
  const calmPref = store.get("calm", null);
  if (calmPref === true || (calmPref === null && ((navigator.hardwareConcurrency || 8) <= 4 || mq("(prefers-reduced-transparency: reduce)").matches)))
    document.body.classList.add("calm");
  buildChrome();
  buildLanding();
  WM.sync();
  boot(() => {
    const qs = new URLSearchParams(location.search);
    if (qs.get("run")) openApp("terminal", qs.get("run"));
    let deep = qs.get("open") || location.hash.slice(1);
    try { deep = decodeURIComponent(deep); } catch { deep = ""; }
    Route.go(deep);
    Route.start();
  });
})();
