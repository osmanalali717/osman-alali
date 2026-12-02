// ===== Theme (light / dark) =====
const root = document.documentElement;
const themeBtn = document.getElementById("themeToggle");

const themeMeta = document.querySelector('meta[name="theme-color"]');
function syncThemeColor() {
  if (themeMeta) themeMeta.setAttribute("content", root.getAttribute("data-theme") === "dark" ? "#041f22" : "#064b52");
}
syncThemeColor();

themeBtn.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  try { localStorage.setItem("theme", next); } catch (e) {}
  syncThemeColor();
});

// ===== Mobile menu (sidebar becomes a top bar) =====
const side = document.getElementById("side");
const burger = document.getElementById("burger");
const nav = document.getElementById("navMenu");

function setNavHeight() {
  side.style.setProperty("--nav-h", nav.offsetHeight + "px");
}
setNavHeight();
window.addEventListener("resize", setNavHeight);

function closeMenu() {
  side.classList.remove("open");
  burger.setAttribute("aria-expanded", "false");
}
burger.addEventListener("click", () => {
  setNavHeight();
  const open = side.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
});
nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
document.addEventListener("click", (e) => { if (!e.target.closest(".side")) closeMenu(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });
window.addEventListener("resize", () => { if (window.innerWidth > 900) closeMenu(); });

// ===== Typing effect =====
const roles = ["Aspiring Web Developer.", "IT Technician (BT3).", "Technical Support Specialist."];
const typedEl = document.getElementById("typed");
let roleIndex = 0, charIndex = 0, deleting = false;

function type() {
  const word = roles[roleIndex];
  typedEl.textContent = word.substring(0, charIndex);

  if (!deleting && charIndex < word.length) {
    charIndex++;
    setTimeout(type, 85);
  } else if (!deleting) {
    deleting = true;
    setTimeout(type, 1500);
  } else if (charIndex > 0) {
    charIndex--;
    setTimeout(type, 40);
  } else {
    deleting = false;
    roleIndex = (roleIndex + 1) % roles.length;
    setTimeout(type, 300);
  }
}
type();

// ===== Scroll reveal =====
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("visible"));
}

// ===== Active nav link =====
const sections = document.querySelectorAll("main section[id]");
const links = document.querySelectorAll(".side-nav a");
if ("IntersectionObserver" in window) {
  const so = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id));
      }
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  sections.forEach((s) => so.observe(s));
}

// ===== Back-to-top =====
const toTop = document.getElementById("toTop");
window.addEventListener("scroll", () => toTop.classList.toggle("show", window.scrollY > 600), { passive: true });
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// ===== Contact form: sends the message straight to your Gmail (no email app needed) =====
const MY_EMAIL = "oa2307368@gmail.com";
const form = document.getElementById("contactForm");
const statusEl = document.getElementById("formStatus");
const sendBtn = document.getElementById("sendBtn");
const sendLabel = sendBtn.querySelector(".btn-label");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = form.elements["name"].value.trim();
  const email = form.elements["email"].value.trim();
  const message = form.elements["message"].value.trim();
  const trap = form.elements["_honey"].value;

  statusEl.className = "form-status";
  statusEl.textContent = "";

  if (trap) return; // a bot filled the hidden field

  if (!name || !email || !message) {
    statusEl.textContent = "Please fill in all fields.";
    statusEl.classList.add("error");
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    statusEl.textContent = "Please enter a valid email address.";
    statusEl.classList.add("error");
    return;
  }

  sendBtn.disabled = true;
  sendLabel.textContent = "Sending…";

  try {
    const res = await fetch("https://formsubmit.co/ajax/" + MY_EMAIL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        name: name,
        email: email,
        message: message,
        _subject: "Portfolio message from " + name,
        _replyto: email,
        _template: "table",
        _captcha: "false"
      })
    });
    const data = await res.json().catch(() => ({}));

    if (res.ok && String(data.success) === "true") {
      statusEl.textContent = "Thank you! Your message was sent. I'll get back to you soon.";
      statusEl.classList.add("ok");
      form.reset();
    } else {
      throw new Error(data.message || "Request failed");
    }
  } catch (err) {
    statusEl.innerHTML = 'Sorry, the message could not be sent. Please email me directly: <a href="mailto:' + MY_EMAIL + '">' + MY_EMAIL + "</a>";
    statusEl.classList.add("error");
  } finally {
    sendBtn.disabled = false;
    sendLabel.textContent = "Send message";
  }
});

// ===== Footer year =====
document.getElementById("year").textContent = new Date().getFullYear();