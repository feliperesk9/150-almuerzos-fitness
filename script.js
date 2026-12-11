// 1. Dynamic current date in DD/MM/YYYY format for the urgency banner
(function setTodayDate() {
  const el = document.getElementById("today-date");
  if (!el) return;
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yyyy = now.getFullYear();
  el.textContent = `${dd}/${mm}/${yyyy}`;
})();

// 2. Preserve UTM / Meta Ads query parameters on Cakto checkout links
(function preserveQueryParamsOnCheckout() {
  const search = window.location.search;
  if (!search) return;
  const incomingParams = new URLSearchParams(search);
  const links = document.querySelectorAll("a[data-checkout]");
  links.forEach((link) => {
    try {
      const url = new URL(link.href);
      incomingParams.forEach((value, key) => {
        if (!url.searchParams.has(key)) {
          url.searchParams.set(key, value);
        }
      });
      link.href = url.toString();
    } catch (_) {
      // Keep original href if URL parsing fails
    }
  });
})();

// 3. Recipe Book Page Lightbox Modal
(function initRecipeModal() {
  const modal = document.getElementById("recipe-modal");
  const modalImg = document.getElementById("recipe-modal-img");
  const closeBtn = document.getElementById("recipe-modal-close");
  if (!modal || !modalImg || !closeBtn) return;

  function openModal(src, alt) {
    modalImg.src = src;
    modalImg.alt = alt || "Página ampliada del libro";
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-recipe-zoom]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const src = btn.getAttribute("data-recipe-zoom");
      const alt = btn.getAttribute("data-recipe-title");
      openModal(src, alt);
    });
  });

  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) {
      closeModal();
    }
  });
})();

// 4. WhatsApp Testimonials Carousel Navigation
(function initWaCarousel() {
  const track = document.getElementById("wa-carousel");
  const prev = document.getElementById("wa-prev");
  const next = document.getElementById("wa-next");
  if (!track || !prev || !next) return;

  const step = 280;
  prev.addEventListener("click", () => {
    track.scrollBy({ left: -step, behavior: "smooth" });
  });
  next.addEventListener("click", () => {
    track.scrollBy({ left: step, behavior: "smooth" });
  });
})();

// 5. Interactive Like Buttons on Reviews
(function initReviewLikes() {
  document.querySelectorAll("[data-like-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const countEl = btn.querySelector("[data-like-count]");
      if (!countEl) return;
      const base = Number(countEl.textContent || "0");
      const isLiked = btn.classList.toggle("liked");
      countEl.textContent = String(isLiked ? base + 1 : base - 1);
    });
  });
})();

// 6. FAQ Accordion Toggle
(function initFaq() {
  document.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      if (!item) return;
      const isOpen = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
    });
  });
})();

// 7. Meta Pixel Events (ViewContent on #ofertas visibility + InitiateCheckout on CTA click)
(function initMetaPixelEvents() {
  function trackMetaEvent(eventName, params) {
    if (typeof window.fbq === "function") {
      window.fbq("track", eventName, params);
    }
  }

  // ViewContent when the pricing/offers section becomes visible
  const offersSection = document.getElementById("ofertas");
  if (offersSection) {
    let viewContentFired = false;

    function fireViewContentOnce() {
      if (viewContentFired) return;
      viewContentFired = true;
      trackMetaEvent("ViewContent", {
        content_name: "150 Almuerzos Fitness - Ofertas",
        content_ids: ["ud8kzvb_1401551", "3hrtu4f"],
        content_type: "product",
        currency: "USD"
      });
    }

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              fireViewContentOnce();
              observer.disconnect();
            }
          });
        },
        { threshold: 0.2 }
      );
      observer.observe(offersSection);
    } else {
      function onScrollCheck() {
        const rect = offersSection.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.85 && rect.bottom > 0) {
          fireViewContentOnce();
          window.removeEventListener("scroll", onScrollCheck);
        }
      }
      window.addEventListener("scroll", onScrollCheck, { passive: true });
      onScrollCheck();
    }
  }

  // InitiateCheckout when clicking checkout links
  const CHECKOUT_OFFERS = {
    super: {
      content_name: "150 Almuerzos Fitness COMPLETO (Super Oferta)",
      content_ids: ["ud8kzvb_1401551"],
      value: 9.90
    },
    basica: {
      content_name: "150 Almuerzos Fitness (Oferta Básica)",
      content_ids: ["3hrtu4f"],
      value: 5.90
    }
  };

  document.querySelectorAll("a[data-checkout]").forEach((link) => {
    let navigating = false;
    link.addEventListener("click", (e) => {
      const planKey = link.getAttribute("data-checkout");
      const offer = CHECKOUT_OFFERS[planKey] || {
        content_name: "150 Almuerzos Fitness",
        content_ids: [],
        value: 0
      };

      const isPlainLeftClick =
        e.button === 0 &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.shiftKey &&
        !e.altKey &&
        link.target !== "_blank";

      if (!isPlainLeftClick) {
        trackMetaEvent("InitiateCheckout", {
          ...offer,
          content_type: "product",
          currency: "USD",
          num_items: 1
        });
        return;
      }

      e.preventDefault();
      if (navigating) return;
      navigating = true;

      trackMetaEvent("InitiateCheckout", {
        ...offer,
        content_type: "product",
        currency: "USD",
        num_items: 1
      });

      const targetHref = link.href;
      setTimeout(() => {
        window.location.href = targetHref;
      }, 180);
    });
  });
})();
