window.ASHSPIRE_CONFIG = Object.freeze({
  server: Object.freeze({
    address: "",
  }),
  downloads: Object.freeze({
    githubContentsUrl: "https://api.github.com/repos/AshSpire-Server/AshSpire-WebsSite/contents/ModPacks",
    curseforge: Object.freeze({
      extension: ".zip",
      label: "CurseForge",
    }),
    modrinth: Object.freeze({
      extension: ".mrpack",
      label: "Modrinth",
    }),
    variants: Object.freeze({
      lite: "Lite",
      full: "Full",
    }),
  }),
  social: Object.freeze({
    youtube: "https://www.youtube.com/@ashspireserver",
    instagram: "https://www.instagram.com/ashspireserver/",
    tiktok: "https://www.tiktok.com/@ashspire.server",
    kofi: "https://ko-fi.com/ashspire",
  }),
});

(() => {
  const socialConfig = window.ASHSPIRE_CONFIG.social;

  document.querySelectorAll("[data-social]").forEach((link) => {
    const url = socialConfig[link.dataset.social]?.trim();

    if (!url) {
      link.setAttribute("aria-disabled", "true");
      link.setAttribute("tabindex", "-1");
      link.setAttribute("href", "#");
      return;
    }

    link.removeAttribute("aria-disabled");
    link.removeAttribute("tabindex");
    link.setAttribute("href", url);
  });
})();

(() => {
  const socialMenus = document.querySelectorAll(".social-menu");
  if (!socialMenus.length) {
    return;
  }

  const mobileBreakpoint = window.matchMedia("(max-width: 850px)");

  function updateSocialMenus(event) {
    socialMenus.forEach((menu) => {
      menu.open = !event.matches;
    });
  }

  updateSocialMenus(mobileBreakpoint);
  mobileBreakpoint.addEventListener("change", updateSocialMenus);
})();

(() => {
  const statusElement = document.querySelector(".server-status");
  if (!statusElement) {
    return;
  }

  const tooltip = document.createElement("span");
  tooltip.className = "server-status-tooltip";
  tooltip.id = "server-status-tooltip";
  tooltip.setAttribute("role", "tooltip");

  const tooltipStyles = document.createElement("style");
  tooltipStyles.textContent = `
    .server-status-tooltip {
      position: fixed;
      z-index: 1000;
      max-width: calc(100vw - 1rem);
      border: 1px solid #3b424c;
      border-radius: 4px;
      padding: 0.4rem 0.6rem;
      background: #10131a;
      color: #f4f3ee;
      font: 0.8rem/1.35 "Segoe UI", Arial, sans-serif;
      white-space: nowrap;
      pointer-events: none;
      opacity: 0;
      transform: translate(-50%, -0.15rem);
      transition: opacity 70ms ease, transform 70ms ease;
    }

    .server-status-tooltip.visible {
      opacity: 1;
      transform: translate(-50%, 0);
    }
  `;
  document.head.append(tooltipStyles);
  document.body.append(tooltip);
  statusElement.setAttribute("aria-describedby", tooltip.id);

  function showTooltip() {
    tooltip.textContent = statusElement.getAttribute("aria-label") || "AshSpire Offline";

    const bounds = statusElement.getBoundingClientRect();
    const center = bounds.left + bounds.width / 2;
    const margin = 8;
    tooltip.style.left = `${center}px`;
    tooltip.style.top = `${bounds.bottom + 8}px`;
    tooltip.classList.add("visible");

    const halfWidth = tooltip.getBoundingClientRect().width / 2;
    tooltip.style.left = `${Math.max(margin + halfWidth, Math.min(center, window.innerWidth - margin - halfWidth))}px`;
  }

  function hideTooltip() {
    tooltip.classList.remove("visible");
  }

  statusElement.addEventListener("mouseenter", showTooltip);
  statusElement.addEventListener("mouseleave", hideTooltip);
  statusElement.addEventListener("focus", showTooltip);
  statusElement.addEventListener("blur", hideTooltip);

  function setServerStatus(online, players = 0) {
    statusElement.classList.toggle("online", online);
    statusElement.classList.toggle("offline", !online);

    if (online) {
      const label = `AshSpire Online, ${players} playing`;
      statusElement.setAttribute("aria-label", label);
      if (tooltip.classList.contains("visible")) {
        tooltip.textContent = label;
      }
      return;
    }

    statusElement.setAttribute("aria-label", "AshSpire Offline");
    if (tooltip.classList.contains("visible")) {
      tooltip.textContent = "AshSpire Offline";
    }
  }

  async function pingAshSpireServer() {
    const address = window.ASHSPIRE_CONFIG.server.address?.trim();

    if (!address) {
      setServerStatus(false);
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 7000);

    try {
      const response = await fetch(
        `https://api.mcstatus.io/v2/status/java/${encodeURIComponent(address)}`,
        { signal: controller.signal },
      );

      if (!response.ok) {
        throw new Error(`Server status request failed with HTTP ${response.status}`);
      }

      const data = await response.json();
      if (!data.online) {
        setServerStatus(false);
        return;
      }

      const players = Number(data.players?.online);
      setServerStatus(true, Number.isFinite(players) ? players : 0);
    } catch (error) {
      console.warn("Unable to reach AshSpire server:", error);
      setServerStatus(false);
    } finally {
      window.clearTimeout(timeout);
    }
  }

  pingAshSpireServer();
})();
