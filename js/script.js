/* ==========================================================================
   Luswin Jaison — Portfolio Interactions (Vanilla JavaScript)
   Features:
   - Mobile hamburger menu with Escape & click-outside handling
   - Sticky glass header & back-to-top button visibility
   - Active navigation link highlighting via IntersectionObserver
   - Scroll reveal animations (with reduced-motion support)
   - Static contact form validation & honest demo feedback
   - Copy placeholder email & placeholder link toast notices
   - Optional smooth custom cursor (desktop fine-pointer only)
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  const yearElement = document.getElementById("current-year");
  if (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Toast Notification Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimeout = null;
  let toastHideTimeout = null;

  function showToast(message) {
    if (!toastEl) return;

    window.clearTimeout(toastTimeout);
    window.clearTimeout(toastHideTimeout);

    toastEl.textContent = message;
    toastEl.hidden = false;

    // Trigger reflow before adding visibility class for smooth CSS transition
    void toastEl.offsetWidth;
    toastEl.classList.add("is-visible");

    toastTimeout = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
      toastHideTimeout = window.setTimeout(() => {
        toastEl.hidden = true;
      }, 320);
    }, 3400);
  }

  /* ------------------------------------------------------------------------
     3. Header Scroll State & Back-to-Top Button
     ------------------------------------------------------------------------ */
  const header = document.getElementById("site-header");
  const backToTopBtn = document.getElementById("back-to-top");

  function handleScrollState() {
    const scrollY = window.scrollY;
    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 20);
    }
    if (backToTopBtn) {
      backToTopBtn.classList.toggle("is-visible", scrollY > 420);
    }
  }

  handleScrollState();
  window.addEventListener("scroll", handleScrollState, { passive: true });

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Mobile Hamburger Menu
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileNavLinks = document.querySelectorAll(".mobile-nav-link");

  function setMenuOpen(isOpen) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileMenu.hidden = !isOpen;
    document.body.classList.toggle("nav-open", isOpen);
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!expanded);
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !mobileMenu.hidden) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        !mobileMenu.hidden &&
        !mobileMenu.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 900 && !mobileMenu.hidden) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Active Navigation Highlighting
     ------------------------------------------------------------------------ */
  const navLinks = document.querySelectorAll(".nav-link, .mobile-nav-link");
  const trackedSections = ["home", "about", "skills", "projects", "education", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function setActiveNav(sectionId) {
    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      const matches = href === `#${sectionId}`;
      link.classList.toggle("is-active", matches);
      if (matches) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if ("IntersectionObserver" in window && trackedSections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-40% 0px -50% 0px",
        threshold: 0,
      }
    );

    trackedSections.forEach((section) => sectionObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     6. Scroll Reveal Animations (Includes Skill Progress Bars)
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll(".reveal");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     7. Placeholder Links & Copy Email Button
     ------------------------------------------------------------------------ */
  const placeholderLinks = document.querySelectorAll("[data-placeholder-link]");
  placeholderLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const label = link.getAttribute("data-placeholder-link") || "link";
      showToast(`Placeholder ${label} — add your real URL in index.html.`);
    });
  });

  const copyEmailBtn = document.getElementById("copy-email-btn");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const value = copyEmailBtn.getAttribute("data-copy") || "your.email@example.com";
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(value);
          showToast(`Copied placeholder "${value}". Replace it with your email in index.html.`);
        } else {
          showToast(`Placeholder email: ${value}. Update it in index.html.`);
        }
      } catch {
        showToast(`Placeholder email: ${value}. Update it in index.html.`);
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Static Contact Form Validation (Frontend Demo Only)
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contact-form");
  const formFeedback = document.getElementById("form-feedback");

  if (contactForm) {
    const fields = [
      {
        input: document.getElementById("name"),
        error: document.getElementById("name-error"),
        validate: (val) => (val.trim().length >= 2 ? "" : "Please enter your name."),
      },
      {
        input: document.getElementById("email"),
        error: document.getElementById("email-error"),
        validate: (val) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
            ? ""
            : "Please enter a valid email address.",
      },
      {
        input: document.getElementById("subject"),
        error: document.getElementById("subject-error"),
        validate: (val) => (val.trim().length >= 3 ? "" : "Please enter a short subject."),
      },
      {
        input: document.getElementById("message"),
        error: document.getElementById("message-error"),
        validate: (val) =>
          val.trim().length >= 10 ? "" : "Please enter a message of at least 10 characters.",
      },
    ];

    function validateField(field) {
      if (!field.input || !field.error) return true;
      const errorMsg = field.validate(field.input.value);
      field.error.textContent = errorMsg;
      field.input.classList.toggle("is-invalid", Boolean(errorMsg));
      field.input.setAttribute("aria-invalid", String(Boolean(errorMsg)));
      return !errorMsg;
    }

    fields.forEach((field) => {
      if (!field.input) return;
      field.input.addEventListener("blur", () => validateField(field));
      field.input.addEventListener("input", () => {
        if (field.input.classList.contains("is-invalid")) {
          validateField(field);
        }
      });
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      let allValid = true;
      let firstInvalid = null;

      fields.forEach((field) => {
        const valid = validateField(field);
        if (!valid && !firstInvalid) {
          firstInvalid = field.input;
        }
        allValid = allValid && valid;
      });

      if (!allValid) {
        if (formFeedback) {
          formFeedback.hidden = true;
        }
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      if (formFeedback) {
        formFeedback.textContent =
          "Validation passed! Because this is a static frontend site, no message was sent. Connect a service like Formspree or Netlify Forms to receive submissions.";
        formFeedback.hidden = false;
      }

      showToast("Demo form validated — no message was transmitted.");
      contactForm.reset();
    });
  }

  /* ------------------------------------------------------------------------
     9. Custom Animated Cursor (Desktop Fine-Pointer Only)
     ------------------------------------------------------------------------ */
  const supportsFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const cursorDot = document.querySelector(".custom-cursor-dot");
  const cursorRing = document.querySelector(".custom-cursor-ring");

  if (supportsFinePointer && !prefersReducedMotion && cursorDot && cursorRing) {
    document.documentElement.classList.add("has-custom-cursor");

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let isAnimating = false;

    const interactiveSelector =
      "a, button, input, textarea, .project-card, .skill-card, .interest-card, .info-card";

    function renderCursor() {
      ringX += (targetX - ringX) * 0.16;
      ringY += (targetY - ringY) * 0.16;

      cursorDot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;

      const distance = Math.hypot(targetX - ringX, targetY - ringY);
      if (distance > 0.2) {
        window.requestAnimationFrame(renderCursor);
      } else {
        isAnimating = false;
      }
    }

    document.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType !== "mouse") return;

        targetX = event.clientX;
        targetY = event.clientY;
        document.documentElement.classList.add("cursor-active");

        if (!isAnimating) {
          isAnimating = true;
          window.requestAnimationFrame(renderCursor);
        }
      },
      { passive: true }
    );

    document.addEventListener("pointerleave", () => {
      document.documentElement.classList.remove("cursor-active");
    });

    document.addEventListener("pointerover", (event) => {
      const interactive = event.target.closest(interactiveSelector);
      document.documentElement.classList.toggle("cursor-hover", Boolean(interactive));
    });
  }
})();
