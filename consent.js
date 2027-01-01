(() => {
  const consentKey = "klascut-external-content";
  const notice = document.getElementById("privacyNotice");
  const status = document.getElementById("privacyChoiceStatus");
  let storedChoice = localStorage.getItem(consentKey);
  let externalContentAllowed = storedChoice === "accepted";

  const updateStatus = () => {
    status.textContent = storedChoice === "accepted"
      ? "Aktuálna voľba: externý obsah je povolený."
      : storedChoice === "rejected"
        ? "Aktuálna voľba: externý obsah je odmietnutý."
        : "Zatiaľ ste ešte nič nevybrali.";
  };

  const syncGoogleFonts = () => {
    const fontLink = document.getElementById("googleFonts");
    if (externalContentAllowed && !fontLink) {
      const link = document.createElement("link");
      link.id = "googleFonts";
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=Questrial&display=swap";
      document.head.appendChild(link);
    } else if (!externalContentAllowed && fontLink) {
      fontLink.remove();
    }
  };

  const renderEmbedPlaceholder = (container) => {
    const placeholder = document.createElement("div");
    const message = document.createElement("p");
    const link = document.createElement("a");

    placeholder.className = "external-embed-placeholder";
    message.textContent = "Video YouTube sa načíta po povolení externého obsahu.";
    link.href = container.dataset.youtubeOpenUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Otvoriť na YouTube ↗";
    placeholder.append(message, link);
    container.replaceChildren(placeholder);
  };

  const syncYouTubeEmbeds = () => {
    document.querySelectorAll("[data-youtube-src]").forEach((container) => {
      const existingFrame = container.querySelector("iframe");
      if (!externalContentAllowed) {
        if (existingFrame) renderEmbedPlaceholder(container);
        return;
      }
      if (existingFrame) return;

      const iframe = document.createElement("iframe");
      iframe.src = container.dataset.youtubeSrc;
      iframe.title = container.dataset.youtubeTitle;
      iframe.loading = "lazy";
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.allow = "autoplay; accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      container.replaceChildren(iframe);
    });
  };

  const syncYouTubeBackgrounds = () => {
    document.querySelectorAll("[data-youtube-background]").forEach((container) => {
      const existingFrame = container.querySelector("iframe");
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!externalContentAllowed || reducedMotion) {
        if (existingFrame) existingFrame.remove();
        container.classList.remove("is-ready");
        return;
      }
      if (existingFrame) return;

      const videoId = container.dataset.youtubeBackground;
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&mute=1&controls=0&loop=1&playlist=${encodeURIComponent(videoId)}&playsinline=1&rel=0&modestbranding=1&disablekb=1&fs=0`;
      iframe.title = "Hero video na pozadí";
      iframe.tabIndex = -1;
      iframe.loading = "eager";
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.allow = "autoplay; encrypted-media; picture-in-picture";
      iframe.addEventListener("load", () => container.classList.add("is-ready"), { once: true });
      container.appendChild(iframe);
    });
  };

  const renderSpotifyPlaceholder = (container) => {
    const placeholder = document.createElement("div");
    const message = document.createElement("p");
    const link = document.createElement("a");

    placeholder.className = "external-embed-placeholder";
    message.textContent = "Spotify podcast sa načíta po povolení externého obsahu.";
    link.href = container.dataset.spotifyOpenUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Otvoriť v Spotify ↗";
    placeholder.append(message, link);
    container.replaceChildren(placeholder);
  };

  const syncSpotifyEmbeds = () => {
    document.querySelectorAll("[data-spotify-src]").forEach((container) => {
      const existingFrame = container.querySelector("iframe");
      if (!externalContentAllowed) {
        if (existingFrame) renderSpotifyPlaceholder(container);
        return;
      }
      if (existingFrame) return;

      const iframe = document.createElement("iframe");
      iframe.src = container.dataset.spotifySrc;
      iframe.title = container.dataset.spotifyTitle;
      iframe.width = "100%";
      iframe.height = container.dataset.spotifyHeight;
      iframe.loading = "lazy";
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
      iframe.allowFullscreen = true;
      container.replaceChildren(iframe);
    });
  };

  const syncExternalServices = () => {
    syncGoogleFonts();
    syncYouTubeEmbeds();
    syncYouTubeBackgrounds();
    syncSpotifyEmbeds();
  };

  const setChoice = (allowed) => {
    externalContentAllowed = allowed;
    storedChoice = allowed ? "accepted" : "rejected";
    localStorage.setItem(consentKey, storedChoice);
    notice.hidden = true;
    updateStatus();
    syncExternalServices();
    window.dispatchEvent(new CustomEvent("klascut:external-consent-change", {
      detail: { allowed: externalContentAllowed }
    }));
  };

  notice.hidden = storedChoice === "accepted" || storedChoice === "rejected";
  updateStatus();
  syncExternalServices();

  document.querySelectorAll("[data-external-consent]").forEach((button) => {
    button.addEventListener("click", () => {
      setChoice(button.dataset.externalConsent === "accept");
    });
  });

  document.querySelectorAll("[data-open-privacy-settings]").forEach((button) => {
    button.addEventListener("click", () => {
      notice.hidden = false;
    });
  });

  window.klascutConsent = {
    get allowed() {
      return externalContentAllowed;
    },
    open() {
      notice.hidden = false;
    },
    syncEmbeds() {
      syncSpotifyEmbeds();
    }
  };
})();
