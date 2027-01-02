window.ASHSPIRE_CONFIG = Object.freeze({
  server: Object.freeze({
    address: "45.143.198.58:25571",
    whitelistCount: 11,
  }),
  downloads: Object.freeze({
    githubContentsUrl: "https://api.github.com/repos/AshSpire-Server/AshSpire-WebsSite/contents/ModPacks",
    curseforge: Object.freeze({
      extension: ".zip",
      label: "AshSpire",
    }),
    modrinth: Object.freeze({
      extension: ".mrpack",
      label: "AshSpire",
    }),
  }),
  social: Object.freeze({
    youtube: "https://www.youtube.com/@ashspireserver",
    instagram: "https://www.instagram.com/ashspireserver/",
    tiktok: "https://www.tiktok.com/@ashspire.server",
    kofi: "https://ko-fi.com/ashspire",
    bluemap: "http://ashspiresmpserver.my.pebble.host:8117",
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

    const homeOnlineCount = document.querySelector("#home-online-count");
    const serverStats = document.querySelector(".server-stats");
    if (homeOnlineCount) {
      homeOnlineCount.textContent = `${online ? players : 0} online now`;
    }
    if (serverStats) {
      const whitelistText = document.querySelector("#whitelist-player-count")?.textContent || "0 players and counting";
      serverStats.setAttribute(
        "aria-label",
        `${whitelistText}, ${online ? players : 0} online now`,
      );
    }

    if (online) {
      const label = `${players} ${players === 1 ? "player" : "players"} Online`;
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

(() => {
  const whitelistElement = document.querySelector("#whitelist-player-count");
  const serverStats = document.querySelector(".server-stats");
  if (!whitelistElement) {
    return;
  }

  const count = window.ASHSPIRE_CONFIG.server.whitelistCount;
  if (!Number.isSafeInteger(count) || count < 0) {
    console.warn("AshSpire whitelist count must be a non-negative integer.");
    return;
  }

  const label = `${count} ${count === 1 ? "player" : "players"} and counting`;
  whitelistElement.textContent = label;

  if (serverStats) {
    const onlineText = document.querySelector("#home-online-count")?.textContent || "0 online now";
    serverStats.setAttribute("aria-label", `${label}, ${onlineText}`);
  }
})();

(() => {
  const music = new Audio("assets/itzbyc-daybreak.mp3");
  music.id = "ashspire-background-music";
  music.hidden = true;
  music.loop = true;
  music.preload = "auto";
  music.volume = 0.25;

  const playPreferenceKey = "ashspireMusicEnabled";
  const positionKey = "ashspireMusicPosition";
  const savedPlayPreference = document.cookie
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${playPreferenceKey}=`));
  const legacyPlayPreference = sessionStorage.getItem(playPreferenceKey);
  let shouldPlay = savedPlayPreference
    ? savedPlayPreference === `${playPreferenceKey}=true`
    : legacyPlayPreference !== "false";

  function savePlayPreference() {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${playPreferenceKey}=${shouldPlay}; Max-Age=31536000; Path=/; SameSite=Lax${secure}`;
  }

  music.autoplay = shouldPlay;
  document.body.append(music);
  savePlayPreference();

  const playerStyles = document.createElement("style");
  playerStyles.textContent = `
    .background-music-toggle {
      position: fixed;
      z-index: 1000;
      right: 1rem;
      bottom: max(1rem, env(safe-area-inset-bottom));
      display: grid;
      width: 2.75rem;
      height: 2.75rem;
      place-items: center;
      border: 1px solid #3b424c;
      border-radius: 50%;
      padding: 0;
      background: #10131a;
      color: #f4f3ee;
      cursor: pointer;
    }

    .background-music-toggle svg {
      display: block;
      width: 1rem;
      height: 1rem;
      fill: currentColor;
    }

    .background-music-toggle:hover {
      border-color: #c4f06b;
    }

    .background-music-toggle:focus-visible {
      outline: 2px solid #c4f06b;
      outline-offset: 3px;
    }
  `;
  document.head.append(playerStyles);

  const button = document.createElement("button");
  button.className = "background-music-toggle";
  button.type = "button";
  button.setAttribute("aria-pressed", "false");
  button.setAttribute("aria-label", "Play background music");
  button.title = "Play background music";
  const playIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 5v14l12-7z"></path></svg>';
  const pauseIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"></path></svg>';
  button.innerHTML = playIcon;
  button.addEventListener("click", () => {
    if (music.paused) {
      shouldPlay = true;
      savePlayPreference();
      removeStartupInteractionFallback();
      void startMusic(true);
      return;
    }

    shouldPlay = false;
    savePlayPreference();
    removeStartupInteractionFallback();
    music.pause();
    updateButton();
  });
  document.body.append(button);

  function updateButton() {
    const isPlaying = !music.paused;
    const label = isPlaying ? "Pause background music" : "Play background music";
    button.innerHTML = isPlaying ? pauseIcon : playIcon;
    button.setAttribute("aria-label", label);
    button.title = label;
    button.setAttribute("aria-pressed", String(isPlaying));
  }

  async function startMusic(unmuteOnInteraction = false) {
    try {
      if (unmuteOnInteraction) {
        music.muted = false;
      }
      await music.play();
      removeStartupInteractionFallback();
      updateButton();
    } catch (error) {
      if (error.name === "NotAllowedError") {
        if (unmuteOnInteraction) {
          music.muted = true;
        }
        if (!unmuteOnInteraction && shouldPlay) {
          try {
            music.muted = true;
            await music.play();
            updateButton();
            return;
          } catch (fallbackError) {
            console.error("Unable to start AshSpire background music:", fallbackError);
          }
        }
        updateButton();
        return;
      }

      console.error("Unable to start AshSpire background music:", error);
      button.textContent = "Music unavailable";
      button.setAttribute("aria-label", "Music unavailable");
      button.title = "Music unavailable";
      button.disabled = true;
    }
  }

  music.addEventListener("error", () => {
    console.error("Unable to load AshSpire background music:", music.error);
    button.textContent = "Music unavailable";
    button.setAttribute("aria-label", "Music unavailable");
    button.title = "Music unavailable";
    button.disabled = true;
  });
  music.addEventListener("play", updateButton);
  music.addEventListener("pause", updateButton);

  const savedPosition = Number(sessionStorage.getItem(positionKey));
  if (Number.isFinite(savedPosition) && savedPosition > 0) {
    music.addEventListener("loadedmetadata", () => {
      if (savedPosition < music.duration) {
        music.currentTime = savedPosition;
      }
    }, { once: true });
  }

  window.addEventListener("pagehide", () => {
    if (Number.isFinite(music.currentTime)) {
      sessionStorage.setItem(positionKey, String(music.currentTime));
    }
  });

  let startupFallbackBound = false;

  function enableMusicOnInteraction() {
    if (!shouldPlay) {
      removeStartupInteractionFallback();
      return;
    }

    void startMusic(true);
  }

  function removeStartupInteractionFallback() {
    if (!startupFallbackBound) {
      return;
    }

    document.removeEventListener("pointerdown", enableMusicOnInteraction, true);
    document.removeEventListener("keydown", enableMusicOnInteraction, true);
    document.removeEventListener("touchstart", enableMusicOnInteraction, true);
    startupFallbackBound = false;
  }

  if (shouldPlay) {
    document.addEventListener("pointerdown", enableMusicOnInteraction, { capture: true, passive: true });
    document.addEventListener("keydown", enableMusicOnInteraction, { capture: true });
    document.addEventListener("touchstart", enableMusicOnInteraction, { capture: true, passive: true });
    startupFallbackBound = true;
  }

  if (shouldPlay) {
    void startMusic();
  }
})();
