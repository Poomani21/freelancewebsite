(function () {
  "use strict";

  const cfg = window.SITE_CONFIG;
  if (!cfg) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const waLink = (msg) =>
    `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(msg)}`;

  // ---------- ICONS ----------
  const ICONS = {
    sparkle:
      '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>',
    device:
      '<rect x="3" y="4" width="14" height="12" rx="2"/><rect x="15" y="9" width="6" height="11" rx="1.5"/>',
    search:
      '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.2-4.2"/>',
    bolt: '<path d="M13 3L4 14h6l-1 7 9-11h-6z"/>',
    chart:
      '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
    shield:
      '<path d="M12 3l8 3v6c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V6z"/>',
  };
  const iconSvg = (name) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;

  // ---------- BRAND / NAV ----------
  $("#brand-name")?.replaceChildren(document.createTextNode(cfg.brand.name));
  $("#footer-brand")?.replaceChildren(document.createTextNode(cfg.brand.name));
  $("#year")?.replaceChildren(document.createTextNode(new Date().getFullYear()));

  const navEl = $("#nav-links");
  if (navEl) {
    navEl.innerHTML = cfg.nav
      .map((n) => `<a href="${n.href}">${n.label}</a>`)
      .join("");
  }

  const heroCta = $("#hero-cta");
  if (heroCta) heroCta.href = waLink(`Hi ${cfg.brand.name}, I'd like to chat about a new site.`);
  const navCta = $("#nav-cta");
  if (navCta) navCta.href = waLink(`Hi ${cfg.brand.name}, I'd like to book a call.`);
  const fab = $("#wa-fab");
  if (fab) fab.href = waLink(`Hi ${cfg.brand.name}, quick question —`);
  const contactWa = $("#contact-wa");
  if (contactWa) contactWa.href = waLink(`Hi ${cfg.brand.name}, I'd like to work with you.`);

  // ---------- FEATURES ----------
  const featuresEl = $("#features-grid");
  if (featuresEl) {
    featuresEl.innerHTML = cfg.features
      .map(
        (f) => `
        <article class="feature reveal">
          <div class="feature__icon">${iconSvg(f.icon)}</div>
          <h3>${f.title}</h3>
          <p>${f.body}</p>
        </article>`,
      )
      .join("");
  }

  // ---------- PROCESS ----------
  const procEl = $("#process-list");
  if (procEl) {
    procEl.innerHTML = cfg.process
      .map(
        (p) => `
        <li class="process__step reveal">
          <span class="process__num">${p.step}</span>
          <div>
            <h3>${p.title}</h3>
            <p>${p.body}</p>
          </div>
        </li>`,
      )
      .join("");
  }

  // ---------- PRICING ----------
  const priceEl = $("#pricing-grid");
  if (priceEl) {
    priceEl.innerHTML = cfg.pricing
      .map(
        (p) => `
        <article class="price reveal ${p.featured ? "price--featured" : ""}">
          ${p.featured ? '<span class="price__badge">Most popular</span>' : ""}
          <header>
            <h3>${p.name}</h3>
            <p class="price__blurb">${p.blurb}</p>
            <div class="price__amount"><span>${p.price}</span><small>${p.cadence}</small></div>
          </header>
          <ul>
            ${p.features.map((f) => `<li>${f}</li>`).join("")}
          </ul>
          <a class="btn ${p.featured ? "btn--accent" : "btn--ghost"}" href="${waLink(
            `Hi ${cfg.brand.name}, I'm interested in the ${p.name} plan.`,
          )}" target="_blank" rel="noopener">${p.cta}</a>
        </article>`,
      )
      .join("");
  }

  // ---------- TESTIMONIALS (carousel) ----------
  const track = $("#reviews-track");
  const dotsWrap = $("#reviews-dots");
  let active = 0;
  let timer = null;

  function initials(name) {
    return name
      .split(/\s+/)
      .map((s) => s[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  }

  if (track && dotsWrap) {
    track.innerHTML = cfg.testimonials
      .map(
        (t) => `
        <figure class="review">
          <blockquote>“${t.quote}”</blockquote>
          <figcaption>
            <span class="review__avatar" aria-hidden="true">${initials(t.name)}</span>
            <span>
              <strong>${t.name}</strong>
              <em>${t.role}</em>
            </span>
          </figcaption>
        </figure>`,
      )
      .join("");
    dotsWrap.innerHTML = cfg.testimonials
      .map((_, i) => `<button aria-label="Show review ${i + 1}" data-i="${i}"></button>`)
      .join("");

    const go = (i) => {
      active = (i + cfg.testimonials.length) % cfg.testimonials.length;
      track.style.transform = `translateX(-${active * 100}%)`;
      $$("button", dotsWrap).forEach((b, bi) =>
        b.setAttribute("aria-current", bi === active ? "true" : "false"),
      );
    };
    go(0);
    dotsWrap.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      go(parseInt(b.dataset.i, 10));
      restart();
    });
    const start = () => (timer = setInterval(() => go(active + 1), 5500));
    const stop = () => clearInterval(timer);
    const restart = () => { stop(); start(); };
    start();
    const carousel = track.closest(".reviews__carousel");
    carousel?.addEventListener("mouseenter", stop);
    carousel?.addEventListener("mouseleave", start);

    // touch swipe
    let x0 = null;
    track.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    track.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
      x0 = null;
      restart();
    });
  }

  // ---------- FAQ ----------
  const faqEl = $("#faq-list");
  if (faqEl) {
    faqEl.innerHTML = cfg.faq
      .map(
        (f) => `
        <details class="faq__item reveal">
          <summary>${f.q}<span aria-hidden="true">+</span></summary>
          <p>${f.a}</p>
        </details>`,
      )
      .join("");
  }

  // ---------- FOOTER SOCIAL ----------
  const socialEl = $("#footer-social");
  if (socialEl && cfg.social) {
    socialEl.innerHTML = Object.entries(cfg.social)
      .map(([k, v]) => `<a href="${v}" target="_blank" rel="noopener">${k}</a>`)
      .join("");
  }

  // ---------- MOBILE NAV ----------
  const toggle = $("#nav-toggle");
  const nav = $("#site-nav");
  toggle?.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  navEl?.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      nav.classList.remove("is-open");
      toggle?.setAttribute("aria-expanded", "false");
    }
  });

  // ---------- SMOOTH SCROLL + ACTIVE LINK ----------
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    if (id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", id);
  });

  const sections = $$("section[id]");
  const linkFor = (id) => $(`#nav-links a[href="#${id}"]`);
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          $$("#nav-links a").forEach((l) => l.classList.remove("is-active"));
          linkFor(en.target.id)?.classList.add("is-active");
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  sections.forEach((s) => spy.observe(s));

  // ---------- SCROLL REVEAL ----------
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealTargets = () => $$(".reveal");
  if (reduceMotion) {
    revealTargets().forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    revealTargets().forEach((el) => io.observe(el));
  }

  // ---------- CONTACT FORM ----------
  const form = $("#contact-form");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const name = (fd.get("name") || "").toString().trim();
    const email = (fd.get("email") || "").toString().trim();
    const message = (fd.get("message") || "").toString().trim();
    const err = $("#form-error");

    if (!name || !email || !message) {
      err.textContent = "Please fill in all fields.";
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      err.textContent = "That email doesn't look right.";
      return;
    }
    err.textContent = "";
    const text = `Hi ${cfg.brand.name},\n\nI'm ${name} (${email}).\n\n${message}`;
    window.open(waLink(text), "_blank", "noopener");
    form.reset();
    $("#form-success").textContent = "Opening WhatsApp… talk soon!";
    setTimeout(() => ($("#form-success").textContent = ""), 6000);
  });

  // ---------- HEADER SHADOW ON SCROLL ----------
  const header = $("#site-header");
  const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
})();
