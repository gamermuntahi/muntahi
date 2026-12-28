(() => {
  "use strict";

  const root = document.documentElement;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let worldFrame = 0;

  const updateWorld = () => {
    worldFrame = 0;
    const scrollRange = Math.max(root.scrollHeight - window.innerHeight, 1);
    const progress = Math.min(window.scrollY / scrollRange, 1);
    root.style.setProperty("--scroll-progress", progress.toFixed(4));
    root.style.setProperty("--scroll-y", `${window.scrollY.toFixed(1)}px`);
    root.style.setProperty("--ambient-x", "0px");
    root.style.setProperty("--ambient-y", `${(progress * -35).toFixed(1)}px`);
  };

  const requestWorldUpdate = () => {
    if (!worldFrame) worldFrame = requestAnimationFrame(updateWorld);
  };

  window.addEventListener("scroll", requestWorldUpdate, { passive: true });
  window.addEventListener("resize", requestWorldUpdate, { passive: true });

  if (finePointer && !reducedMotion) {
    window.addEventListener("pointermove", (event) => {
      root.style.setProperty("--pointer-x", `${event.clientX}px`);
      root.style.setProperty("--pointer-y", `${event.clientY}px`);
      const normalizedX = event.clientX / Math.max(window.innerWidth, 1) - 0.5;
      const normalizedY = event.clientY / Math.max(window.innerHeight, 1) - 0.5;
      root.style.setProperty("--world-x-shift", (normalizedX * 2).toFixed(4));
      root.style.setProperty("--world-y-shift", (normalizedY * 2).toFixed(4));
      root.style.setProperty("--ambient-x", `${(normalizedX * 24).toFixed(1)}px`);
      root.style.setProperty("--ambient-y", `${(normalizedY * 18).toFixed(1)}px`);
    }, { passive: true });
  } else {
    root.classList.add("touch-environment");
  }

  if (reducedMotion) root.classList.add("reduced-motion");
  requestWorldUpdate();

  function getCards() {
    return Array.from(document.querySelectorAll(".creation-card"));
  }

  /* =====================================
     LINK ICON DETECTION
  ====================================== */

  function getCardLinks(card) {
    const links = [];

    card.querySelectorAll(".link-icons a").forEach((link) => {
      const href = link.getAttribute("href");
      if (!href) return;

      const icon = link.querySelector("i");
      let label = link.dataset.label || "Link";
      let iconClass = "fa-solid fa-link";

      if (icon) {
        if (icon.classList.contains("fa-github")) {
          iconClass = "fa-brands fa-github";
          if (!link.dataset.label) label = "GitHub";
        } else if (icon.classList.contains("fa-youtube")) {
          iconClass = "fa-brands fa-youtube";
          if (!link.dataset.label) label = "YouTube";
        } else if (icon.classList.contains("fa-globe")) {
          iconClass = "fa-solid fa-globe";
          if (!link.dataset.label) label = "Website";
        } else if (icon.classList.contains("fa-discord")) {
          iconClass = "fa-brands fa-discord";
          if (!link.dataset.label) label = "Discord";
        } else if (icon.classList.contains("fa-roblox")) {
          iconClass = "fa-brands fa-roblox";
          if (!link.dataset.label) label = "Roblox";
        } else if (icon.classList.contains("fa-steam")) {
          iconClass = "fa-brands fa-steam";
          if (!link.dataset.label) label = "Steam";
        } else {
          iconClass = icon.className || iconClass;
        }
      }

      links.push({ href, label, icon: iconClass });
    });

    return links;
  }

  function initCreations() {
    const cards = getCards();
    const filterButtons = document.querySelectorAll(".filter-btn");
    const emptyState = document.getElementById("emptyState");
    const modal = document.getElementById("creationModal");
    const modalClose = document.getElementById("modalClose");
    const modalTitle = document.getElementById("modalTitle");
    const modalCategory = document.getElementById("modalCategory");
    const modalDescription = document.getElementById("modalDescription");
    const modalImage = document.getElementById("modalImage");
    const modalLinks = document.getElementById("modalLinks");

    /* =====================================
       FILTER
    ====================================== */

    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        filterButtons.forEach((btn) => btn.classList.remove("active"));
        button.classList.add("active");

        const filter = button.dataset.filter;
        let visible = 0;

        getCards().forEach((card) => {
          const matches = filter === "all" || card.classList.contains(filter);
          card.style.display = matches ? "flex" : "none";

          if (matches) {
            visible++;
            card.classList.remove("filter-emerge");
            requestAnimationFrame(() => card.classList.add("filter-emerge"));
          }
        });

        if (emptyState) emptyState.style.display = visible === 0 ? "block" : "none";
      });
    });

    /* =====================================
       OPEN MODAL
    ====================================== */

    if (modal && modalClose && modalTitle && modalCategory && modalDescription && modalLinks) {
      if (modalImage) {
        modalImage.addEventListener("error", () => {
          modalImage.style.display = "none";
        });
      }

      getCards().forEach((card) => {
        card.addEventListener("click", (event) => {
          if (event.target.closest("a")) return;

          modalTitle.textContent = card.dataset.title || "Project";
          modalCategory.textContent = card.dataset.category || "CREATION";
          modalDescription.textContent =
            card.dataset.description || "No description available.";

          if (modalImage) {
            const image = card.dataset.image;
            if (image) {
              modalImage.style.display = "block";
              modalImage.alt = card.dataset.title || "Creation";
              modalImage.src = image;
            } else {
              modalImage.removeAttribute("src");
              modalImage.style.display = "none";
            }
          }

          modalLinks.innerHTML = "";
          const links = getCardLinks(card);

          if (links.length === 0) {
            const privateLink = document.createElement("span");
            const isPrivate = card.classList.contains("private");
            privateLink.className = "modal-link";
            privateLink.innerHTML = isPrivate
              ? '<i class="fa-solid fa-lock" aria-hidden="true"></i> Private project'
              : '<i class="fa-solid fa-circle-info" aria-hidden="true"></i> No public link yet';
            modalLinks.appendChild(privateLink);
          } else {
            links.forEach((link) => {
              const anchor = document.createElement("a");
              anchor.className = "modal-link";
              anchor.href = link.href;
              anchor.target = "_blank";
              anchor.rel = "noopener noreferrer";
              anchor.innerHTML = `
                <i class="${link.icon}" aria-hidden="true"></i>
                <span></span>
                <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
              `;
              anchor.querySelector("span").textContent = link.label;
              modalLinks.appendChild(anchor);
            });
          }

          modal.classList.add("active");
          modal.setAttribute("aria-hidden", "false");
          document.body.style.overflow = "hidden";
        });
      });

      /* =====================================
         CLOSE MODAL
      ====================================== */

      const closeModal = () => {
        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
      };

      modalClose.addEventListener("click", closeModal);

      modal.addEventListener("click", (event) => {
        if (event.target === modal) closeModal();
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && modal.classList.contains("active")) closeModal();
      });
    }

    /* =====================================
       ADDITIVE CARD DEPTH
    ====================================== */

    if (!reducedMotion && "IntersectionObserver" in window) {
      const entranceObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("depth-visible");
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -7%" });

      document.querySelectorAll(".creations-header, .creation-filters, .creation-card").forEach((element, index) => {
        element.classList.add("depth-entrance");
        element.style.setProperty("--entrance-index", index);
        entranceObserver.observe(element);
      });
    }

    if (finePointer && !reducedMotion) {
      cards.forEach((card) => {
        let frame = 0;
        let pointerX = 0;
        let pointerY = 0;

        const renderTilt = () => {
          frame = 0;
          const rect = card.getBoundingClientRect();
          const x = pointerX / rect.width - 0.5;
          const y = pointerY / rect.height - 0.5;
          card.style.setProperty("--tilt-x", `${(-y * 5).toFixed(2)}deg`);
          card.style.setProperty("--tilt-y", `${(x * 5).toFixed(2)}deg`);
          card.style.setProperty("--glow-x", `${(pointerX / rect.width) * 100}%`);
          card.style.setProperty("--glow-y", `${(pointerY / rect.height) * 100}%`);
          card.style.setProperty("--image-shift-x", `${(x * -12).toFixed(2)}px`);
          card.style.setProperty("--image-shift-y", `${(y * -12).toFixed(2)}px`);
          card.style.setProperty("--content-shift-x", `${(x * 4).toFixed(2)}px`);
          card.style.setProperty("--content-shift-y", `${(y * 3).toFixed(2)}px`);
          card.style.setProperty("--shadow-x", `${(x * -24).toFixed(2)}px`);
          card.style.setProperty("--shadow-y", `${(y * -18 + 20).toFixed(2)}px`);
        };

        card.addEventListener("pointerenter", () => card.classList.add("interaction-active"), { passive: true });
        card.addEventListener("pointermove", (event) => {
          pointerX = event.offsetX;
          pointerY = event.offsetY;
          if (!frame) frame = requestAnimationFrame(renderTilt);
        }, { passive: true });
        card.addEventListener("pointerleave", () => {
          card.classList.remove("interaction-active");
          card.style.setProperty("--tilt-x", "0deg");
          card.style.setProperty("--tilt-y", "0deg");
          card.style.setProperty("--image-shift-x", "0px");
          card.style.setProperty("--image-shift-y", "0px");
          card.style.setProperty("--content-shift-x", "0px");
          card.style.setProperty("--content-shift-y", "0px");
          card.style.setProperty("--shadow-x", "0px");
          card.style.setProperty("--shadow-y", "20px");
        }, { passive: true });
      });
    }
  }

  const configReady =
    window.portfolioConfigReady && typeof window.portfolioConfigReady.then === "function"
      ? window.portfolioConfigReady
      : Promise.resolve();

  configReady.then(initCreations).catch(() => initCreations());
})();
