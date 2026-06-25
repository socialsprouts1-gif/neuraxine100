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
