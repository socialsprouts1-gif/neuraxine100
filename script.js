// Year
document.getElementById("year").textContent = new Date().getFullYear();

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Navbar shadow on scroll
const nav = document.getElementById("nav");
const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 20);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// Mobile menu
const toggle = document.getElementById("navToggle");
const links = document.querySelector(".nav-links");
toggle.addEventListener("click", () => links.classList.toggle("open"));
links.addEventListener("click", (e) => {
  if (e.target.tagName === "A") links.classList.remove("open");
});

// Reveal on scroll
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

// Animated counters
const animateCount = (el) => {
  const target = +el.dataset.count;
  const duration = 1600;
  const start = performance.now();
  const step = (now) => {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = Math.floor(eased * target);
    el.textContent = val >= 1000 ? val.toLocaleString() : val;
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = (target >= 1000 ? target.toLocaleString() : target) + (target === 40000 ? "+" : "");
  };
  requestAnimationFrame(step);
};
const countObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        countObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.6 }
);
document.querySelectorAll(".stat-num").forEach((el) => countObserver.observe(el));

// 3D scene parallax tilt (follows cursor)
const sceneInner = document.getElementById("sceneInner");
const scene = document.getElementById("scene");
if (sceneInner && scene && !reduceMotion) {
  const baseX = 8, baseY = -16;
  let raf = null;
  const onMove = (e) => {
    const r = scene.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      sceneInner.style.transform =
        `rotateX(${baseX - py * 14}deg) rotateY(${baseY + px * 20}deg)`;
    });
  };
  const reset = () => {
    sceneInner.style.transform = `rotateX(${baseX}deg) rotateY(${baseY}deg)`;
  };
  scene.addEventListener("mousemove", onMove);
  scene.addEventListener("mouseleave", reset);
}

// Contact form (front-end demo)
const form = document.getElementById("contactForm");
const note = document.getElementById("formNote");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const name = (data.get("name") || "").trim();
  const email = (data.get("email") || "").trim();
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (!name || !validEmail) {
    note.textContent = "Please add your name and a valid work email.";
    note.className = "form-note err";
    return;
  }
  note.textContent = `Thanks, ${name.split(" ")[0]}! We'll send your audit to ${email} within 48 hours.`;
  note.className = "form-note ok";
  form.reset();
});

// ─────────────────────────────────────────────
// Agent Orchestration Graph  (Canvas 2D)
// ─────────────────────────────────────────────
class AgentGraph {
  constructor(el) {
    this.el = el;
    this.ctx = el.getContext("2d");
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.frame = 0;
    this.particles = [];
    this.hovered = -1;
    this.progress = 0;
    this.live = false;
    this.depts = ["Sales", "Support", "Marketing", "HR", "Finance", "Analytics", "Content"];
    this.cx = 0; this.cy = 0; this.r = 0; this.targets = [];
    this._resize();
    new ResizeObserver(() => this._resize()).observe(el.parentElement);
    el.addEventListener("mousemove", (e) => this._hover(e));
    el.addEventListener("mouseleave", () => { this.hovered = -1; });
    this._tick();
  }

  start() { this.live = true; }

  _resize() {
    const wrap = this.el.parentElement;
    const w = wrap.clientWidth;
    const h = Math.round(Math.min(w * 0.56, 500));
    this.w = w; this.h = h;
    const d = this.dpr;
    this.el.width = w * d;
    this.el.height = h * d;
    this.el.style.width = w + "px";
    this.el.style.height = h + "px";
    this.ctx.setTransform(d, 0, 0, d, 0, 0);
    this._layout();
  }

  _layout() {
    this.cx = this.w / 2;
    this.cy = this.h / 2;
    this.r = Math.min(this.w, this.h) * 0.35;
    this.targets = this.depts.map((_, i) => {
      const a = (i / this.depts.length) * Math.PI * 2 - Math.PI / 2;
      return { x: this.cx + Math.cos(a) * this.r, y: this.cy + Math.sin(a) * this.r };
    });
  }

  _nodePos(i) {
    const t = this.targets[i];
    return {
      x: this.cx + (t.x - this.cx) * this.progress,
      y: this.cy + (t.y - this.cy) * this.progress
    };
  }

  _hover(e) {
    const rect = this.el.getBoundingClientRect();
    const sx = this.w / rect.width;
    const mx = (e.clientX - rect.left) * sx;
    const my = (e.clientY - rect.top) * sx;
    this.hovered = -1;
    const { cx, cy } = this;
    if ((mx - cx) ** 2 + (my - cy) ** 2 < 46 ** 2) { this.hovered = 0; return; }
    for (let i = 0; i < this.targets.length; i++) {
      const { x, y } = this._nodePos(i);
      if ((mx - x) ** 2 + (my - y) ** 2 < 32 ** 2) { this.hovered = i + 1; return; }
    }
  }

  _spawn() {
    const i = Math.floor(Math.random() * this.depts.length);
    const { x, y } = this._nodePos(i);
    const rev = Math.random() < 0.38;
    this.particles.push({
      fx: rev ? x : this.cx, fy: rev ? y : this.cy,
      tx: rev ? this.cx : x, ty: rev ? this.cy : y,
      t: 0, spd: 0.013 + Math.random() * 0.007
    });
  }

  _tick() {
    this.frame++;
    const t = this.frame / 60;
    if (this.live && this.progress < 1) this.progress = Math.min(1, this.progress + 0.018);
    if (this.progress > 0.45 && this.frame % 24 === 0) this._spawn();
    this._draw(t);
    requestAnimationFrame(() => this._tick());
  }

  _draw(t) {
    const { ctx, w, h, cx, cy, hovered: hov, progress: p } = this;
    ctx.clearRect(0, 0, w, h);

    // connection lines
    for (let i = 0; i < this.depts.length; i++) {
      const { x, y } = this._nodePos(i);
      const hi = hov === 0 || hov === i + 1;
      const a = (hi ? 0.55 : 0.1 + 0.04 * Math.sin(t * 0.7 + i)) * Math.max(p, 0.05);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y);
      ctx.strokeStyle = `rgba(163,230,53,${a})`;
      ctx.lineWidth = hi ? 1.4 : 0.7;
      ctx.stroke();
    }

    // particles
    this.particles = this.particles.filter((par) => {
      par.t += par.spd;
      if (par.t >= 1) return false;
      const e = par.t < 0.5 ? 2 * par.t * par.t : 1 - (-2 * par.t + 2) ** 2 / 2;
      const x = par.fx + (par.tx - par.fx) * e;
      const y = par.fy + (par.ty - par.fy) * e;
      const fade = Math.sin(par.t * Math.PI);
      const g = ctx.createRadialGradient(x, y, 0, x, y, 10);
      g.addColorStop(0, `rgba(226,252,166,${0.9 * fade})`);
      g.addColorStop(0.5, `rgba(163,230,53,${0.4 * fade})`);
      g.addColorStop(1, "transparent");
      ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(240,255,220,${fade})`; ctx.fill();
      return true;
    });

    // department nodes
    for (let i = 0; i < this.depts.length; i++) {
      if (p < 0.02) continue;
      const { x, y } = this._nodePos(i);
      const hi = hov === i + 1;
      const nr = 28 * (hi ? 1.12 : 1);

      if (hi) {
        const g = ctx.createRadialGradient(x, y, nr, x, y, nr + 22);
        g.addColorStop(0, "rgba(163,230,53,0.22)"); g.addColorStop(1, "transparent");
        ctx.beginPath(); ctx.arc(x, y, nr + 22, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      }

      ctx.beginPath(); ctx.arc(x, y, nr, 0, Math.PI * 2);
      ctx.fillStyle = hi ? "rgba(163,230,53,0.13)" : "rgba(255,255,255,0.04)"; ctx.fill();
      ctx.strokeStyle = hi ? "rgba(163,230,53,0.72)" : "rgba(255,255,255,0.1)";
      ctx.lineWidth = hi ? 1.5 : 1; ctx.stroke();

      // top shine
      const sh = ctx.createLinearGradient(x, y - nr, x, y);
      sh.addColorStop(0, "rgba(255,255,255,0.1)"); sh.addColorStop(1, "transparent");
      ctx.beginPath(); ctx.arc(x, y, nr, 0, Math.PI * 2); ctx.fillStyle = sh; ctx.fill();

      ctx.fillStyle = hi ? "#d9f99d" : "rgba(207,211,220,0.72)";
      ctx.font = `${hi ? 600 : 500} 10px "Space Grotesk", sans-serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(this.depts[i], x, y);
    }

    // CEO center node
    const cr = 42 + 2.5 * Math.sin(t * 2);

    const og = ctx.createRadialGradient(cx, cy, cr * 0.5, cx, cy, cr + 44);
    og.addColorStop(0, `rgba(163,230,53,${0.28 + 0.1 * Math.sin(t * 2)})`);
    og.addColorStop(1, "transparent");
    ctx.beginPath(); ctx.arc(cx, cy, cr + 44, 0, Math.PI * 2); ctx.fillStyle = og; ctx.fill();

    const bg = ctx.createRadialGradient(cx - cr * 0.28, cy - cr * 0.3, 0, cx, cy, cr);
    bg.addColorStop(0, "#e2fca6"); bg.addColorStop(0.5, "#a3e635"); bg.addColorStop(1, "#5fa30b");
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fillStyle = bg; ctx.fill();

    const sg = ctx.createRadialGradient(cx - cr * 0.22, cy - cr * 0.38, 0, cx, cy, cr);
    sg.addColorStop(0, "rgba(255,255,255,0.38)"); sg.addColorStop(0.5, "transparent");
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fillStyle = sg; ctx.fill();

    // rotating dashed orbit ring
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.38);
    ctx.beginPath(); ctx.arc(0, 0, cr + 13, 0, Math.PI * 2);
    ctx.setLineDash([5, 11]); ctx.strokeStyle = "rgba(163,230,53,0.28)"; ctx.lineWidth = 1; ctx.stroke();
    ctx.setLineDash([]); ctx.restore();

    ctx.fillStyle = "#0b1402";
    ctx.font = '700 13px "Space Grotesk", sans-serif';
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("CEO", cx, cy - 7);
    ctx.font = '500 9px "Space Grotesk", sans-serif';
    ctx.fillStyle = "rgba(11,20,2,0.58)";
    ctx.fillText("Agent", cx, cy + 7);
  }
}

// ─────────────────────────────────────────────
// Text Scramble
// ─────────────────────────────────────────────
class TextScramble {
  constructor(el) {
    this.el = el;
    this.chars = "!<>—_\\/[]{}=+*^?#@";
    this.raf = null;
    this.original = el.textContent;
  }

  run() {
    const txt = this.original;
    const queue = [...txt].map((ch, i) => ({
      ch,
      start: Math.floor(i * 0.55),
      end: Math.floor(i * 0.55) + 10 + Math.floor(Math.random() * 12),
      cur: ""
    }));
    let f = 0;
    const step = () => {
      let out = "", done = 0;
      for (const q of queue) {
        if (f >= q.end) { out += q.ch; done++; }
        else if (f >= q.start) {
          if (!q.cur || Math.random() < 0.28)
            q.cur = this.chars[Math.floor(Math.random() * this.chars.length)];
          out += `<span aria-hidden="true" style="color:var(--brand);opacity:.62">${q.cur}</span>`;
        } else { out += q.ch; }
      }
      this.el.innerHTML = out;
      if (done < queue.length) { f++; this.raf = requestAnimationFrame(step); }
    };
    cancelAnimationFrame(this.raf);
    f = 0;
    step();
  }
}

// ─────────────────────────────────────────────
// Magnetic Buttons
// ─────────────────────────────────────────────
if (!reduceMotion) {
  document.querySelectorAll(".btn").forEach((btn) => {
    let mraf = null;
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 14;
      const y = ((e.clientY - r.top) / r.height - 0.5) * 9;
      cancelAnimationFrame(mraf);
      mraf = requestAnimationFrame(() => {
        btn.style.transform = `translate(${x}px, ${y - 2}px)`;
      });
    });
    btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
  });
}

// ─────────────────────────────────────────────
// Cycling Phone Cards
// ─────────────────────────────────────────────
const phoneScreen = document.querySelector(".phone-screen");
if (phoneScreen && !reduceMotion) {
  const msgs = [
    ["Follow-up triggered", false],
    ["CRM updated ✓", true],
    ["Meeting booked", false],
    ["Proposal sent", true],
    ["Invoice automated", false],
    ["Lead scored: hot 🔥", true],
  ];
  let mi = 0;
  setInterval(() => {
    const cards = [...phoneScreen.querySelectorAll(".phone-card")];
    if (cards.length < 2) return;
    const old = cards[0];
    Object.assign(old.style, {
      transition: "opacity .28s,transform .28s",
      opacity: "0",
      transform: "translateX(-10px)"
    });
    setTimeout(() => {
      old.remove();
      const [txt, alt] = msgs[mi++ % msgs.length];
      const card = document.createElement("div");
      card.className = "phone-card" + (alt ? " alt" : "");
      if (!alt) { const p = document.createElement("span"); p.className = "ping"; card.append(p); }
      card.append(document.createTextNode(" " + txt));
      Object.assign(card.style, { opacity: "0", transform: "translateX(10px)" });
      phoneScreen.append(card);
      requestAnimationFrame(() => {
        card.style.transition = "opacity .4s,transform .4s";
        card.style.opacity = "1";
        card.style.transform = "";
      });
    }, 300);
  }, 2800);
}

// ─────────────────────────────────────────────
// Init: Agent Graph
// ─────────────────────────────────────────────
const agentCanvas = document.getElementById("agentCanvas");
if (agentCanvas && !reduceMotion) {
  const graph = new AgentGraph(agentCanvas);
  const gObs = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) { graph.start(); gObs.disconnect(); }
    },
    { threshold: 0.15 }
  );
  gObs.observe(agentCanvas.parentElement);
}

// ─────────────────────────────────────────────
// Init: Text Scramble
// ─────────────────────────────────────────────
if (!reduceMotion) {
  document.querySelectorAll("[data-scramble]").forEach((el) => {
    const ts = new TextScramble(el);
    const sObs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) { ts.run(); sObs.disconnect(); }
      },
      { threshold: 0.55 }
    );
    sObs.observe(el);
  });
}
