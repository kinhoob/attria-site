// Attria — motion editorial
(function () {
  "use strict";

  var CTA_URL =
    "https://wa.me/558183656583?text=Ol%C3%A1%21+Quero+agendar+uma+demonstra%C3%A7%C3%A3o+do+Attria+para+a+minha+cl%C3%ADnica.";
  document.querySelectorAll("[data-cta]").forEach(function (a) {
    a.href = CTA_URL;
    a.target = "_blank";
    a.rel = "noopener";
  });

  var nav = document.getElementById("nav");
  function onScrollNav() { nav.classList.toggle("scrolled", window.scrollY > 24); }
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Reveal on scroll
  var reveals = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("in"); });
    document.querySelectorAll(".final").forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
    // título do fecho usa a classe .in na seção .final
    document.querySelectorAll(".final-in").forEach(function (el) { io.observe(el.closest(".final") || el); });
    var finalSec = document.querySelector(".final");
    if (finalSec) {
      var fo = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { finalSec.classList.add("in"); fo.disconnect(); } });
      }, { threshold: 0.2 });
      fo.observe(finalSec);
    }
    // Varredura de segurança: scroll rápido pode pular frames do IntersectionObserver;
    // qualquer .reveal que já passou pela dobra entra mesmo sem o evento.
    var sweepRaf = null;
    function sweepReveals() {
      sweepRaf = null;
      var vh = window.innerHeight || document.documentElement.clientHeight;
      reveals.forEach(function (el) {
        if (!el.classList.contains("in") && el.getBoundingClientRect().top < vh) {
          el.classList.add("in"); io.unobserve(el);
        }
      });
      if (finalSec && !finalSec.classList.contains("in") && finalSec.getBoundingClientRect().top < vh * 0.9) {
        finalSec.classList.add("in");
      }
    }
    window.addEventListener("scroll", function () {
      if (!sweepRaf) sweepRaf = requestAnimationFrame(sweepReveals);
    }, { passive: true });
  }

  // Count-up
  var counters = document.querySelectorAll("[data-count]");
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (reduced) { el.textContent = String(target); return; }
    var start = null, dur = 1300;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ("IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { animateCount(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    counters.forEach(function (el) { el.textContent = el.getAttribute("data-count"); });
  }

  // O traço segue a altura real dos capítulos, sem esticar os batimentos.
  var spine = document.querySelector(".pulse-spine");
  if (spine) {
    var trace = spine.querySelector("#pulse-trace");
    var ink = spine.querySelector("#pulse-ink");
    var clip = spine.querySelector("#pulse-reveal rect");
    var beats = document.querySelectorAll(".hero, .chapter, .final");
    var dark = document.querySelectorAll(".marquee, .chapter-dark, .final");
    var height = 0;
    var pulseFrame = 0;
    var lightInk = "var(--emerald)";
    var darkInk = "var(--mint)";
    function pulseStop(offset, color) {
      var stop = document.createElementNS("http://www.w3.org/2000/svg", "stop");
      stop.setAttribute("offset", String(Math.max(0, Math.min(1, offset / height))));
      stop.style.stopColor = color;
      ink.appendChild(stop);
    }
    function drawPulse() {
      pulseFrame = 0;
      var bottom = window.innerHeight - spine.getBoundingClientRect().top;
      clip.setAttribute("height", String(reduced ? height : Math.max(0, Math.min(height, bottom))));
    }
    function layoutPulse() {
      var origin = spine.getBoundingClientRect().top;
      height = spine.clientHeight;
      if (!height) return;
      spine.setAttribute("viewBox", "0 0 48 " + height);
      ink.setAttribute("y2", String(height));
      var d = "M24 0";
      beats.forEach(function (section, i) {
        var y = Math.round(section.getBoundingClientRect().top - origin + (i === 0 ? 235 : 49));
        d += " V" + (y - 25) + " L18 " + (y - 18) + " L24 " + (y - 12) +
          " L40 " + (y - 6) + " L7 " + (y + 2) + " L29 " + (y + 10) +
          " L21 " + (y + 17) + " L24 " + (y + 24);
      });
      trace.setAttribute("d", d + " V" + height);
      ink.replaceChildren();
      pulseStop(0, lightInk);
      var groups = [];
      dark.forEach(function (section) {
        var r = section.getBoundingClientRect();
        var start = r.top - origin;
        var end = r.bottom - origin;
        var last = groups[groups.length - 1];
        if (last && Math.abs(last[1] - start) < 1) last[1] = end;
        else groups.push([start, end]);
      });
      groups.forEach(function (group) {
        pulseStop(group[0], lightInk);
        pulseStop(group[0], darkInk);
        pulseStop(group[1], darkInk);
        pulseStop(group[1], lightInk);
      });
      drawPulse();
    }
    if ("ResizeObserver" in window) {
      var pulseObserver = new ResizeObserver(layoutPulse);
      beats.forEach(function (section) { pulseObserver.observe(section); });
    }
    window.addEventListener("resize", layoutPulse);
    if (!reduced) window.addEventListener("scroll", function () {
      if (!pulseFrame) pulseFrame = requestAnimationFrame(drawPulse);
    }, { passive: true });
    layoutPulse();
  }

  // Parallax sutil nas imagens com data-parallax
  var pxEls = document.querySelectorAll("[data-parallax]");
  function parallax() {
    var vh = window.innerHeight;
    pxEls.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var speed = parseFloat(el.getAttribute("data-parallax")) || 0.1;
      var center = r.top + r.height / 2 - vh / 2;
      el.style.setProperty("--px", (-center * speed).toFixed(1) + "px");
      el.style.translate = "0 " + (-center * speed).toFixed(1) + "px";
    });
  }
  if (!reduced && pxEls.length) {
    window.addEventListener("scroll", parallax, { passive: true });
    window.addEventListener("resize", parallax);
    parallax();
  }

  // Vídeo: toca quando entra, pausa quando sai
  var video = document.querySelector(".film-frame video");
  if (video && "IntersectionObserver" in window && !reduced) {
    var vo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { video.play().catch(function () {}); } else { video.pause(); }
      });
    }, { threshold: 0.35 });
    vo.observe(video);
  }
})();
