(() => {
  "use strict";

  const SAFE_CLASS = /^[A-Za-z0-9 _-]+$/;
  const HTML_ESCAPES = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };

  const escapeHtml = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (character) => HTML_ESCAPES[character]);

  const text = (value, fallback = "") => {
    const result = String(value ?? "").trim();
    return result || fallback;
  };

  const list = (value) => (Array.isArray(value) ? value : value == null ? [] : [value]);

  const safeUrl = (value) => {
    const url = String(value ?? "").trim();
    if (!url || /^(?:javascript|data|vbscript):/i.test(url)) return "";
    return url;
  };

  const safeClass = (value, fallback) => {
    const classes = String(value ?? "").trim();
    return classes && SAFE_CLASS.test(classes) ? classes : fallback;
  };

  const safeId = (value) =>
    String(value ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");

  const number = (value, fallback) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  };

  const projectId = (project, index) => safeId(project.id) || `project-${index + 1}`;

  function projectLinks(project) {
    return list(project.links)
      .map((link) => {
        if (!link || typeof link !== "object") return "";
        const url = safeUrl(link.url);
        if (!url) return "";
        const label = text(link.label, "Link");
        const icon = safeClass(link.icon, "fa-solid fa-link");
        return `
                <a
                  class="link-icon"
                  href="${escapeHtml(url)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="${escapeHtml(label)}"
                  aria-label="${escapeHtml(label)}"
                  data-label="${escapeHtml(label)}"
                  onclick="event.stopPropagation()"
                >
                  <i class="${escapeHtml(icon)}" aria-hidden="true"></i>
                </a>`;
      })
      .filter(Boolean)
      .join("");
  }

  function renderProject(project, index) {
    if (!project || typeof project !== "object") return "";
    const title = text(project.title, "Untitled project");
    const id = projectId(project, index);
    const category = text(project.category, "PROJECT");
    const icon = safeClass(project.icon, "fa-solid fa-cube");
    const image = text(project.image);
    const imageAlt = text(project.image_alt, title);
    const description = text(project.description, text(project.short, "No description available."));
    const short = text(project.short, description);
    const status = text(project.status, "public").toLowerCase() === "private" ? "private" : "public";
    const filters = list(project.filters)
      .map((filter) => safeId(filter))
      .filter(Boolean);
    const classes = ["creation-card", status, ...filters].join(" ");
    const links = projectLinks(project);
    const fallbackIcon = status === "private" ? "fa-solid fa-lock" : icon;
    const imageMarkup = image
      ? `
            <img
              src="${escapeHtml(image)}"
              alt="${escapeHtml(imageAlt)}"
              loading="lazy"
              onerror="this.style.display='none'"
            />
`
      : "";

    return `
        <article
          class="${escapeHtml(classes)}"
          id="${escapeHtml(id)}"
          data-title="${escapeHtml(title)}"
          data-category="${escapeHtml(category)}"
          data-description="${escapeHtml(description)}"
          data-image="${escapeHtml(image)}"
        >

          <div class="creation-image">
${imageMarkup}
            <div class="creation-placeholder">
              <i class="${escapeHtml(icon)}" aria-hidden="true"></i>
            </div>

            <div class="creation-status public-badge">
              <i class="fa-solid fa-globe" aria-hidden="true"></i>
              PUBLIC
            </div>

            <div class="creation-status private-badge">
              <i class="fa-solid fa-lock" aria-hidden="true"></i>
              PRIVATE
            </div>

            <div class="creation-type">
              <i class="${escapeHtml(icon)}" aria-hidden="true"></i>
            </div>

          </div>

          <div class="creation-content">

            <div class="creation-category">
              ${escapeHtml(category)}
            </div>

            <h2>${escapeHtml(title)}</h2>

            <p>
              ${escapeHtml(short)}
            </p>

            <div class="creation-footer">

              <span class="view-project">
                View details
                <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
              </span>

              <div class="link-icons">
                ${links || `<span class="link-icon" title="Project details"><i class="${escapeHtml(fallbackIcon)}" aria-hidden="true"></i></span>`}
              </div>

            </div>

          </div>

        </article>`;
  }

  function renderCreations(projects) {
    const grid = document.getElementById("creationsGrid");
    if (!grid) return;

    grid.querySelectorAll(".creation-card").forEach((card) => card.remove());
    const html = projects.map(renderProject).join("");
    const emptyState = grid.querySelector("#emptyState");

    if (emptyState) emptyState.insertAdjacentHTML("beforebegin", html);
    else grid.insertAdjacentHTML("beforeend", html);

    if (emptyState) emptyState.style.display = projects.length ? "" : "block";
  }

  function renderHomeProjects(projects) {
    const container = document.getElementById("featuredProjects");
    if (!container) return;

    const featured = projects
      .map((project, index) => ({ project, index }))
      .filter(({ project }) => project && project.featured === true)
      .sort(
        (a, b) =>
          number(a.project.featured_order, 999) - number(b.project.featured_order, 999) ||
          a.index - b.index
      );

    container.innerHTML = featured
      .map(({ project, index }, position) => {
        const title = text(project.title, "Untitled project");
        const homeTitle = text(project.home_title, title);
        const id = projectId(project, index);
        const category = text(project.home_category, text(project.category, "Project"));
        const description = text(
          project.home_description,
          text(project.short, text(project.description))
        );
        const image = text(project.image, "images/me.webp");
        const imageAlt = text(project.image_alt, title);
        const linkUrl = safeUrl(project.home_link) || `creations.html#${id}`;
        const linkText = text(project.link_text, "Explore project");

        return `
        <article class="project-card${position === 0 ? " project-large" : ""}">

          <div class="project-image">

            <img
              src="${escapeHtml(image)}"
              alt="${escapeHtml(imageAlt)}"
              loading="lazy"
            />

            <div class="project-overlay">
              <span>
                <a href="${escapeHtml(linkUrl)}">
                  ${escapeHtml(linkText)}
                  <i class="fa-solid fa-up-right-from-square" aria-hidden="true"></i>
                </a>
              </span>
            </div>

          </div>

          <div class="project-info">

            <div>
              <span class="project-category"> ${escapeHtml(category)} </span>
              <h3>${escapeHtml(homeTitle)}</h3>
            </div>

            <p>${escapeHtml(description)}</p>

          </div>

        </article>`;
      })
      .join("");
  }

  function contactMarkup(contact) {
    if (!contact || typeof contact !== "object") return "";
    const url = safeUrl(contact.url);
    if (!url) return "";

    const icon = safeClass(contact.icon, "fa-solid fa-link");
    const name = text(contact.name, "Contact");
    const tag = text(contact.tag, "CONTACT");
    const detail = text(contact.detail, "");

    return `
        <a
          href="${escapeHtml(url)}"
          class="contact-card"
          target="_blank"
          rel="me noopener noreferrer"
        >

          <div class="contact-icon">
            <i class="${escapeHtml(icon)}" aria-hidden="true"></i>
          </div>

          <div class="contact-content">
            <span>${escapeHtml(tag)}</span>
            <h3>${escapeHtml(name)}</h3>
            <p>${escapeHtml(detail)}</p>
          </div>

          <div class="contact-arrow">
            <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
          </div>

        </a>`;
  }

  function footerMarkup(contact) {
    if (!contact || typeof contact !== "object") return "";
    const url = safeUrl(contact.url);
    if (!url) return "";

    const icon = safeClass(contact.icon, "fa-solid fa-link");
    const name = text(contact.name, "Link");
    const label = text(contact.aria_label, name);
    const tooltip = text(contact.tooltip, name);

    return `
            <a
              href="${escapeHtml(url)}"
              aria-label="${escapeHtml(label)}"
              target="_blank"
              rel="me noopener noreferrer"
              style="
                width: 46px;
                height: 46px;
                display: flex;
                align-items: center;
                justify-content: center;
                color: var(--theme-muted);
                background: var(--theme-overlay);
                border: 1px solid var(--theme-border-strong);
                border-radius: 14px;
                text-decoration: none;
                font-size: 19px;
                transition: 0.25s;
              "
              data-tooltip="${escapeHtml(tooltip)}"
              class="social-icon"
            >
              <i class="${escapeHtml(icon)}" aria-hidden="true"></i>
            </a>`;
  }

  function profileMarkup(contact) {
    if (!contact || typeof contact !== "object") return "";
    const url = safeUrl(contact.url);
    if (!url) return "";
    const label = text(contact.profile_label, text(contact.name, "Link"));
    return `
    <a href="${escapeHtml(url)}" target="_blank" rel="me noopener noreferrer">${escapeHtml(label)}</a>`;
  }

  function shownOn(contact, place) {
    const places = list(contact.show_on)
      .map((item) => String(item).toLowerCase())
      .filter(Boolean);
    if (places.length === 0) return true;
    return places.includes(place);
  }

  function applyConfig(config) {
    if (!config || typeof config !== "object") return;
    window.portfolioConfig = config;

    if (Array.isArray(config.projects)) {
      renderCreations(config.projects);
      renderHomeProjects(config.projects);
    }

    if (Array.isArray(config.contacts)) {
      const contacts = config.contacts.filter((contact) => contact && typeof contact === "object");

      const contactGrid = document.getElementById("contactGrid");
      if (contactGrid) {
        contactGrid.innerHTML = contacts
          .filter((contact) => shownOn(contact, "contact"))
          .map(contactMarkup)
          .join("");
      }

      const footerSocials = document.getElementById("footerSocials");
      if (footerSocials) {
        footerSocials.innerHTML = contacts
          .filter((contact) => shownOn(contact, "footer"))
          .map(footerMarkup)
          .join("");
      }

      const profileLinks = document.getElementById("profileLinks");
      if (profileLinks) {
        profileLinks.innerHTML = contacts
          .filter((contact) => shownOn(contact, "profile"))
          .map(profileMarkup)
          .join("");
      }
    }
  }

  async function loadConfig() {
    if (!window.jsyaml || typeof window.jsyaml.load !== "function") {
      console.warn("[config] js-yaml is not available; using the static HTML content.");
      return null;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 6000);

    try {
      const response = await fetch("config.yml", {
        cache: "no-store",
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`config.yml returned HTTP ${response.status}`);
      const source = await response.text();
      const parsed = window.jsyaml.load(source);
      if (!parsed || typeof parsed !== "object") throw new Error("config.yml is empty or invalid");
      return parsed;
    } catch (error) {
      console.warn("[config] Could not load config.yml; using the static HTML content.", error);
      return null;
    } finally {
      window.clearTimeout(timeout);
    }
  }

  window.portfolioConfigReady = loadConfig()
    .then((config) => {
      applyConfig(config);
      return config;
    })
    .catch((error) => {
      console.warn("[config] Unexpected error while applying config.yml.", error);
      return null;
    })
    .finally(() => {
      document.dispatchEvent(new CustomEvent("portfolio:config-ready"));
    });
})();
