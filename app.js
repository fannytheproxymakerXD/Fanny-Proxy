import engineConfig from "./engine.config.js";

(() => {
  "use strict";

  const SHORTCUTS_KEY = "fanny.shortcuts.v1";
  const tabsElement = document.querySelector("#tabs");
  const addressForm = document.querySelector("#address-form");
  const addressInput = document.querySelector("#address-input");
  const addressClear = document.querySelector("#address-clear");
  const homePage = document.querySelector("#home-page");
  const documentPage = document.querySelector("#document-page");
  const engineFrameHost = document.querySelector("#engine-frame-host");
  const shortcutGrid = document.querySelector("#shortcuts-grid");
  const shortcutDialog = document.querySelector("#shortcut-dialog");
  const shortcutForm = document.querySelector("#shortcut-form");
  const shortcutMenu = document.querySelector("#shortcut-menu");
  const tabsMenu = document.querySelector("#tabs-menu");
  const tabsMenuButton = document.querySelector("#tabs-menu-button");
  const statusText = document.querySelector("#status-text");
  const statusBar = document.querySelector(".status-bar");
  const toast = document.querySelector("#toast");
  const shortcutColors = [
    ["#4678e6", "#e5edfc", "#f1f5ff"],
    ["#388c7c", "#e0f1ed", "#f1f9f7"],
    ["#be8a38", "#f5ebd9", "#fcf8f0"],
    ["#986ab8", "#eee5f5", "#f8f4fb"],
    ["#d36d70", "#f6e5e5", "#fdf6f6"],
    ["#5484a5", "#e1edf4", "#f3f8fb"]
  ];

  let tabs = [];
  let activeTabId = "";
  let nextTabId = 1;
  let editingShortcutId = null;
  let draggedShortcutId = null;
  let toastTimer = 0;
  let scramjetFailure = null;
  let scramjetReady = null;
  let shortcutItems = loadShortcuts();

  const icons = {
    globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8m-8 3h7"/></svg>',
    compass: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2.3 5.3-5.3 2.3 2.3-5.3z"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    dots: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg>',
    loading: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14-5L4 8"/><path d="M4 4v4h4m-4 5a8 8 0 0 0 14 5l2-2"/><path d="M20 20v-4h-4"/></svg>',
    up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 14 5-5 5 5"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>',
    edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5 5 5M4 20l4.3-1 10.9-10.9a2.1 2.1 0 0 0-3-3L5.3 16z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16m-10 4v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"/></svg>',
    cloud: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 18H6a4 4 0 1 1 .8-7.9A5.5 5.5 0 0 1 17.5 9 4.5 4.5 0 0 1 18 18h-1.5"/><path d="m12 13-3 3h2v4l4-5h-2v-2"/></svg>',
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg>'
  };

  function makeId() {
    return `tab-${nextTabId++}`;
  }

  function currentTab() {
    return tabs.find((tab) => tab.id === activeTabId);
  }

  function loadShortcuts() {
    try {
      const saved = JSON.parse(localStorage.getItem(SHORTCUTS_KEY));
      if (Array.isArray(saved)) {
        return saved.filter((item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.name === "string" &&
          typeof item.url === "string"
        );
      }
    } catch (error) {
      console.warn("Could not read saved shortcuts.", error);
    }

    return [
      { id: "sample-1", name: "Reading list", url: "https://example.com/reading" },
      { id: "sample-2", name: "Explore", url: "https://example.com/explore" },
      { id: "sample-3", name: "Watch later", url: "https://example.com/watch" }
    ];
  }

  function saveShortcuts() {
    try {
      localStorage.setItem(SHORTCUTS_KEY, JSON.stringify(shortcutItems));
    } catch (error) {
      console.warn("Could not save shortcuts.", error);
      showToast("Shortcuts could not be saved on this device.");
    }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }

  function normalizeAddress(value) {
    const trimmed = value.trim();
    if (!trimmed) return "";
    if (/^(https?:\/\/|about:)/i.test(trimmed)) return trimmed;
    if (/^(localhost|[\w-]+\.)+[\w-]{2,}(:\d+)?([/?#].*)?$/i.test(trimmed)) {
      return `https://${trimmed}`;
    }
    return `${engineConfig.searchUrlTemplate}${encodeURIComponent(trimmed)}`;
  }

  function isSearchAddress(address) {
    try {
      const target = new URL(address);
      const provider = new URL(engineConfig.searchUrlTemplate);
      return target.origin === provider.origin && target.pathname === provider.pathname;
    } catch {
      return false;
    }
  }

  function addressTitle(address) {
    try {
      const parsed = new URL(address);
      if (isSearchAddress(address)) {
        return parsed.searchParams.get("q") || "Search";
      }
      if (parsed.hostname === "example.com") {
        const path = parsed.pathname.split("/").filter(Boolean).pop();
        return path ? path.charAt(0).toUpperCase() + path.slice(1) : "Sample site";
      }
      return parsed.hostname.replace(/^www\./, "");
    } catch {
      return "Page preview";
    }
  }

  function updateAddress(tab) {
    addressInput.value = tab.url || "";
    const normalized = normalizeAddress(tab.url || "");
    addressForm.classList.toggle("is-url", Boolean(normalized) && !isSearchAddress(normalized));
    addressClear.hidden = !addressInput.value;
    document.querySelector("#home-search-input").value = "";
  }

  function renderTabs() {
    tabsElement.innerHTML = tabs.map((tab) => {
      const icon = tab.state === "loading"
        ? icons.loading
        : tab.kind === "home"
          ? icons.home
          : `<span class="tab-favicon" aria-hidden="true">${escapeHtml((tab.title || "?").charAt(0).toUpperCase())}</span>`;
      const loadingClass = tab.state === "loading" ? " is-loading" : "";
      return `<div class="tab${tab.id === activeTabId ? " active" : ""}${loadingClass}" role="tab" tabindex="${tab.id === activeTabId ? "0" : "-1"}" aria-selected="${tab.id === activeTabId}" aria-label="${escapeHtml(tab.title)}${tab.state === "loading" ? ", loading" : ""}" data-tab-id="${escapeHtml(tab.id)}">
        <span class="tab-icon">${icon}</span>
        <span class="tab-label">${escapeHtml(tab.title)}</span>
        <button class="tab-close" type="button" data-close-tab="${escapeHtml(tab.id)}" aria-label="Close ${escapeHtml(tab.title)} tab">${icons.close}</button>
      </div>`;
    }).join("");
    const activeElement = tabsElement.querySelector(".tab.active");
    if (activeElement) activeElement.scrollIntoView({ block: "nearest", inline: "nearest" });
    updateNavigation();
  }

  function setStatus(text, isLoading = false) {
    statusText.textContent = text;
    statusBar.classList.toggle("is-loading", isLoading);
  }

  function updateNavigation() {
    const tab = currentTab();
    document.querySelector("#back-button").disabled = !tab || tab.historyIndex <= 0;
    document.querySelector("#forward-button").disabled = !tab || tab.historyIndex >= tab.history.length - 1;
  }

  function createTab({ title = "New tab", url = "", kind = "home", state = "ready", activate = true } = {}) {
    const tab = {
      id: makeId(),
      title,
      url,
      kind,
      state,
      history: [{ title, url, kind, state }],
      historyIndex: 0,
      timer: 0,
      frame: null,
      pendingHistoryIndex: null,
      navigationSequence: 0
    };
    tabs.push(tab);
    if (activate) activateTab(tab.id);
    else renderTabs();
    return tab;
  }

  function activateTab(id) {
    const tab = tabs.find((item) => item.id === id);
    if (!tab) return;
    activeTabId = id;
    renderTabs();
    renderPage(tab);
    updateAddress(tab);
    updateNavigation();
    if (tab.state === "loading") {
      setStatus(`Loading ${tab.title}…`, true);
    } else if (tab.state === "error") {
      setStatus("This page couldn't be displayed");
    } else if (tab.kind === "home") {
      setStatus("Ready to browse");
    } else if (tab.kind === "remote") {
      setStatus("Browsing through local Scramjet");
    } else {
      setStatus("Local sample page");
    }
  }

  function navigate(tab, address, { replace = false } = {}) {
    const normalized = normalizeAddress(address);
    if (!normalized || !tab) {
      if (!normalized) showToast("Enter a URL or search to get started.");
      return;
    }
    const isSearch = isSearchAddress(normalized);
    const entry = {
      title: addressTitle(normalized),
      url: normalized,
      kind: engineConfig.enabled ? "remote" : "external",
      state: "loading"
    };
    window.clearTimeout(tab.timer);
    if (replace) {
      tab.history[tab.historyIndex] = entry;
    } else {
      tab.history = tab.history.slice(0, tab.historyIndex + 1);
      tab.history.push(entry);
      tab.historyIndex = tab.history.length - 1;
    }
    Object.assign(tab, entry);
    if (activeTabId === tab.id) {
      renderTabs();
      updateAddress(tab);
      renderPage(tab);
      setStatus(`Loading ${tab.title}…`, true);
    } else {
      renderTabs();
    }
    if (engineConfig.enabled) {
      startRemoteNavigation(tab, entry);
      return;
    }
    tab.timer = window.setTimeout(() => {
      const stillCurrentEntry = tab.history[tab.historyIndex] === entry;
      if (!stillCurrentEntry) return;
      if (isSearch) {
        tab.state = "ready";
        tab.kind = "search";
        entry.state = "ready";
        entry.kind = "search";
      } else {
        tab.state = "error";
        tab.kind = "error";
        entry.state = "error";
        entry.kind = "error";
      }
      if (activeTabId === tab.id) {
        renderTabs();
        renderPage(tab);
        setStatus(isSearch ? "Local search preview · no results fetched" : "This page couldn't be displayed");
      } else {
        renderTabs();
      }
    }, 1050);
  }

  function renderPage(tab) {
    const isHome = tab.kind === "home";
    homePage.hidden = !isHome;
    engineFrameHost.hidden = isHome || !tab.frame;
    engineFrameHost.querySelectorAll(".engine-frame").forEach((frame) => {
      frame.classList.toggle("is-active", frame === tab.frame?.element);
    });
    documentPage.classList.toggle("is-overlay", Boolean(tab.frame));
    documentPage.hidden = isHome || Boolean(tab.frame && tab.state !== "loading" && tab.state !== "error");
    if (isHome) return;
    documentPage.setAttribute("aria-label", tab.state === "loading" ? "Page loading" : tab.state === "error" ? "Page unavailable" : "Page preview");

    if (tab.state === "loading") {
      const description = engineConfig.enabled
        ? "Connecting through your local Scramjet service."
        : "Fanny is checking whether this preview is available.";
      documentPage.innerHTML = `<section class="loading-page" aria-live="polite"><div class="loading-content"><div class="loading-spinner" aria-hidden="true"></div><h1>Loading your page</h1><p>${escapeHtml(tab.url)}<br>${description}</p><button type="button" data-cancel-load="${escapeHtml(tab.id)}">Stop loading</button></div></section>`;
      return;
    }
    if (tab.state === "error" || tab.kind === "error") {
      const reason = engineConfig.enabled
        ? "The page may be unavailable, or the local Scramjet/Wisp service may not be running."
        : "An authorized Scramjet v2 deployment is needed to display remote pages.";
      documentPage.innerHTML = `<section class="error-page"><div class="error-content"><div class="error-illustration">${icons.cloud}</div><h1>This page couldn't be displayed</h1><p>Fanny wasn't able to load this address.</p><div class="error-address" title="${escapeHtml(tab.url)}">${escapeHtml(tab.url || "No address")}</div><p class="error-details">${reason}</p><div class="error-actions"><button class="secondary-button" type="button" data-page-action="home">Go home</button><button class="primary-button" type="button" data-page-action="retry">Try again</button></div></div></section>`;
      return;
    }

    const title = escapeHtml(tab.title || "Sample page");
    const domain = escapeHtml(addressTitle(tab.url || "https://example.com"));
    const isSearch = isSearchAddress(tab.url || "");
    if (isSearch) {
      const query = escapeHtml(new URL(tab.url).searchParams.get("q") || "Search");
      documentPage.innerHTML = `<article class="preview-page"><div class="preview-topline"><span class="preview-domain"><span class="preview-favicon">f</span> Fanny search preview</span><span>Preview mode</span></div><p class="preview-eyebrow">SEARCH PREVIEW</p><h1>Results for “${query}”</h1><p class="preview-intro">This local preview shows how search results could look. A connected, authorized deployment is required to fetch real results.</p><hr class="preview-rule"><div class="preview-cards"><section class="preview-card"><span>Example result</span><h2>Explore the web with Fanny</h2><p>A sample result card, shown locally as part of the interface preview.</p></section><section class="preview-card"><span>About preview mode</span><h2>Search safely</h2><p>Your search isn't sent to an external search engine in this prototype.</p></section></div></article>`;
      return;
    }

    documentPage.innerHTML = `<article class="preview-page"><div class="preview-topline"><span class="preview-domain"><span class="preview-favicon">${escapeHtml((title || "S").charAt(0).toLowerCase())}</span> ${domain}</span><span>Sample page · local preview</span></div><p class="preview-eyebrow">A FANNY SAMPLE PAGE</p><h1>A calmer corner of the internet.</h1><p class="preview-intro">This local sample page is here to preview the interface. Enter an address above to browse a real page through Scramjet.</p><button class="preview-action" type="button" data-page-action="home">Back to Fanny home <span aria-hidden="true">→</span></button><hr class="preview-rule"><div class="preview-cards"><section class="preview-card"><span>Simple by design</span><h2>Space for what matters</h2><p>Thoughtful spacing and a quieter palette keep the page feeling clear.</p></section><section class="preview-card"><span>Yours to shape</span><h2>A familiar way to browse</h2><p>Keep this tab open, start another, and find your way around with the toolbar.</p></section></div></article>`;
  }

  function failRemoteNavigation(tab, entry, error) {
    if (tab.history[tab.historyIndex] !== entry) return;
    window.clearTimeout(tab.timer);
    tab.state = "error";
    tab.kind = "error";
    tab.errorMessage = error.message;
    entry.state = "error";
    entry.kind = "error";
    renderTabs();
    if (activeTabId === tab.id) {
      renderPage(tab);
      setStatus("This page couldn't be displayed");
    }
  }

  function ensureScramjet() {
    if (!engineConfig.enabled) return Promise.resolve(null);
    if (!scramjetReady) {
      setStatus("Starting local Scramjet…", true);
      scramjetReady = import("./scramjet-engine.js")
        .then(({ initializeScramjet }) => initializeScramjet(engineConfig))
        .then((controller) => {
          document.querySelector(".engine-badge").innerHTML = '<span aria-hidden="true">◇</span> Scramjet ready';
          document.querySelector(".setting-row .setting-status").textContent = "Ready";
          const active = currentTab();
          setStatus(active?.state === "loading" ? `Loading ${active.title}…` : "Local Scramjet ready", active?.state === "loading");
          return controller;
        })
        .catch((error) => {
          scramjetFailure = error;
          console.error("Could not initialize the local Scramjet engine.", error);
          document.querySelector(".engine-badge").innerHTML = '<span aria-hidden="true">◇</span> Engine unavailable';
          document.querySelector(".setting-row .setting-status").textContent = "Unavailable";
          setStatus("Local Scramjet couldn't start");
          return null;
        });
    }
    return scramjetReady;
  }

  function completeRemoteNavigation(tab) {
    if (!tab.frame) return;
    window.clearTimeout(tab.timer);
    const entry = tab.history[tab.historyIndex];
    if (tab.kind === "error") {
      tab.kind = "remote";
      tab.state = "ready";
      if (entry) {
        entry.kind = "remote";
        entry.state = "ready";
      }
    } else if (tab.kind !== "remote") {
      return;
    }
    if (tab.state === "loading") {
      tab.state = "ready";
      if (entry) entry.state = "ready";
    }
    try {
      const pageTitle = tab.frame.element.contentDocument?.title?.trim();
      if (pageTitle) {
        tab.title = pageTitle.slice(0, 60);
        if (entry) entry.title = tab.title;
      }
    } catch (error) {
      console.warn("Could not read the proxied page title.", error);
    }
    renderTabs();
    if (activeTabId === tab.id) {
      renderPage(tab);
      setStatus("Browsing through local Scramjet");
    }
  }

  function updateRemoteUrl(tab, url) {
    if (typeof url !== "string" || !/^https?:\/\//i.test(url)) return;
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      return;
    }
    const normalized = parsed.href;
    const title = addressTitle(normalized);
    const currentEntry = tab.history[tab.historyIndex];

    if (tab.pendingHistoryIndex !== null) {
      tab.historyIndex = tab.pendingHistoryIndex;
      tab.pendingHistoryIndex = null;
    } else if (currentEntry?.url !== normalized) {
      const existingIndex = tab.history.findIndex((entry) => entry.url === normalized);
      if (tab.state === "loading" && currentEntry?.kind === "remote") {
        currentEntry.url = normalized;
        currentEntry.title = title;
      } else if (existingIndex >= 0) {
        tab.historyIndex = existingIndex;
      } else {
        tab.history = tab.history.slice(0, tab.historyIndex + 1);
        tab.history.push({ title, url: normalized, kind: "remote", state: "ready" });
        tab.historyIndex = tab.history.length - 1;
      }
    }

    const selectedEntry = tab.history[tab.historyIndex];
    tab.url = normalized;
    tab.title = title;
    tab.frameCurrentUrl = normalized;
    if (tab.frame && tab.state === "error") {
      tab.state = "ready";
      tab.kind = "remote";
      if (selectedEntry) {
        selectedEntry.state = "ready";
        selectedEntry.kind = "remote";
      }
    }
    renderTabs();
    if (activeTabId === tab.id) {
      updateAddress(tab);
      updateNavigation();
    }
  }

  function startRemoteNavigation(tab, entry) {
    const sequence = ++tab.navigationSequence;
    tab.timer = window.setTimeout(() => {
      if (tab.navigationSequence === sequence && tab.state === "loading") {
        failRemoteNavigation(tab, entry, new Error("The page took too long to load."));
      }
    }, 30000);

    ensureScramjet().then((controller) => {
      if (!controller) throw scramjetFailure || new Error("The local Scramjet service is unavailable.");
      if (tab.history[tab.historyIndex] !== entry) return;

      if (!tab.frame) {
        const iframe = document.createElement("iframe");
        iframe.className = "engine-frame";
        iframe.title = `${tab.title} page`;
        tab.frame = createScramjetFrame(controller, iframe, (url) => updateRemoteUrl(tab, url));
        iframe.addEventListener("load", () => {
          let frameUrl = "";
          try {
            frameUrl = iframe.contentWindow?.location.href || "";
          } catch (error) {
            console.warn("Could not inspect the proxied frame URL.", error);
          }
          if (frameUrl === "about:blank") return;
          completeRemoteNavigation(tab);
        });
        engineFrameHost.append(iframe);
      }

      tab.frame.go(entry.url);
      if (activeTabId === tab.id) renderPage(tab);
    }).catch((error) => failRemoteNavigation(tab, entry, error));
  }

  function navigateFromInput(value) {
    const tab = currentTab();
    if (tab) navigate(tab, value);
  }

  function reloadCurrentTab() {
    const tab = currentTab();
    if (!tab) return;
    if (tab.kind === "home") {
      renderShortcuts();
      setStatus("Ready to browse");
      return;
    }
    if (tab.kind !== "sample") {
      navigate(tab, tab.url, { replace: true });
      return;
    }

    window.clearTimeout(tab.timer);
    const entry = tab.history[tab.historyIndex];
    tab.state = "loading";
    entry.state = "loading";
    renderTabs();
    renderPage(tab);
    setStatus("Refreshing sample page…", true);
    tab.timer = window.setTimeout(() => {
      if (tab.history[tab.historyIndex] !== entry) return;
      tab.state = "ready";
      entry.state = "ready";
      renderTabs();
      if (activeTabId === tab.id) {
        renderPage(tab);
        setStatus("Local sample page");
      }
    }, 650);
  }

  function disposeTabFrame(tab) {
    if (!tab.frame) return;
    const frameIndex = tab.frame.controller.frames.indexOf(tab.frame);
    if (frameIndex >= 0) tab.frame.controller.frames.splice(frameIndex, 1);
    tab.frame.element.remove();
    tab.frame = null;
  }

  function closeTab(id) {
    const index = tabs.findIndex((tab) => tab.id === id);
    if (index < 0) return;
    const wasActive = tabs[index].id === activeTabId;
    window.clearTimeout(tabs[index].timer);
    disposeTabFrame(tabs[index]);
    tabs.splice(index, 1);
    if (tabs.length === 0) {
      createTab({ title: "New tab", kind: "home" });
      return;
    }
    if (wasActive) {
      const next = tabs[Math.min(index, tabs.length - 1)];
      activeTabId = next.id;
      activateTab(next.id);
    } else {
      renderTabs();
    }
  }

  function closeOtherTabs() {
    const active = currentTab();
    tabs.forEach((tab) => {
      if (tab.id !== active.id) {
        window.clearTimeout(tab.timer);
        disposeTabFrame(tab);
      }
    });
    tabs = [active];
    renderTabs();
    renderPage(active);
    updateAddress(active);
    showToast("Other tabs closed.");
  }

  function closeAllTabs() {
    tabs.forEach((tab) => {
      window.clearTimeout(tab.timer);
      disposeTabFrame(tab);
    });
    tabs = [];
    createTab({ title: "New tab", kind: "home" });
  }

  function goHome() {
    const tab = currentTab();
    if (!tab) return;
    window.clearTimeout(tab.timer);
    const homeEntry = { title: "Fanny", url: "", kind: "home", state: "ready" };
    tab.history = tab.history.slice(0, tab.historyIndex + 1);
    tab.history.push(homeEntry);
    tab.historyIndex = tab.history.length - 1;
    Object.assign(tab, homeEntry);
    renderTabs();
    updateAddress(tab);
    renderPage(tab);
    setStatus("Ready to browse");
  }

  function goHistory(direction) {
    const tab = currentTab();
    if (!tab) return;
    const nextIndex = tab.historyIndex + direction;
    if (nextIndex < 0 || nextIndex >= tab.history.length) return;
    window.clearTimeout(tab.timer);
    const nextEntry = tab.history[nextIndex];
    if (tab.frame && nextEntry.kind === "remote") {
      if (tab.frameCurrentUrl === nextEntry.url) {
        tab.historyIndex = nextIndex;
        Object.assign(tab, nextEntry);
        activateTab(tab.id);
        return;
      }
      tab.pendingHistoryIndex = nextIndex;
      tab.historyIndex = nextIndex;
      Object.assign(tab, nextEntry);
      activateTab(tab.id);
      setStatus(direction < 0 ? "Going back…" : "Going forward…", true);
      if (direction < 0) tab.frame.back();
      else tab.frame.forward();
      return;
    }
    tab.historyIndex = nextIndex;
    Object.assign(tab, tab.history[nextIndex]);
    activateTab(tab.id);
    if (tab.state === "loading") navigate(tab, tab.url, { replace: true });
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2300);
  }

  function shortcutIcon(index) {
    return [icons.book, icons.compass, icons.play, icons.globe][index % 4];
  }

  function renderShortcuts() {
    shortcutGrid.innerHTML = shortcutItems.map((item, index) => {
      const colors = shortcutColors[index % shortcutColors.length];
      return `<div class="shortcut-tile" role="link" tabindex="0" draggable="true" data-shortcut-id="${escapeHtml(item.id)}" aria-label="Open ${escapeHtml(item.name)}">
        <span class="shortcut-icon" style="--shortcut-color:${colors[0]};--shortcut-border:${colors[1]};--shortcut-bg:${colors[2]}">${shortcutIcon(index)}</span>
        <span class="shortcut-label">${escapeHtml(item.name)}</span>
        <button class="shortcut-overflow" type="button" data-shortcut-menu="${escapeHtml(item.id)}" aria-label="Options for ${escapeHtml(item.name)}" aria-haspopup="menu" aria-expanded="false">${icons.dots}</button>
      </div>`;
    }).join("") + `<button class="shortcut-tile add-shortcut" id="add-shortcut-button" type="button" aria-label="Add a shortcut">
        <span class="shortcut-icon">${icons.plus}</span><span class="shortcut-label">Add shortcut</span>
      </button>`;
  }

  function openShortcutDialog(item = null) {
    editingShortcutId = item ? item.id : null;
    document.querySelector("#shortcut-dialog-title").textContent = item ? "Rename shortcut" : "Add a shortcut";
    document.querySelector("#shortcut-name").value = item ? item.name : "";
    document.querySelector("#shortcut-url").value = item ? item.url : "";
    document.querySelector("#shortcut-form button[type=submit]").textContent = item ? "Save changes" : "Save shortcut";
    shortcutMenu.hidden = true;
    shortcutDialog.showModal();
    document.querySelector("#shortcut-name").focus();
  }

  function openShortcutMenu(button, item) {
    const bounds = button.getBoundingClientRect();
    const index = shortcutItems.findIndex((shortcut) => shortcut.id === item.id);
    shortcutMenu.innerHTML = `<button type="button" role="menuitem" data-shortcut-action="rename" data-shortcut-id="${escapeHtml(item.id)}">${icons.edit} Rename</button>
      <button type="button" role="menuitem" data-shortcut-action="move-up" data-shortcut-id="${escapeHtml(item.id)}"${index === 0 ? " disabled" : ""}>${icons.up} Move left</button>
      <button type="button" role="menuitem" data-shortcut-action="move-down" data-shortcut-id="${escapeHtml(item.id)}"${index === shortcutItems.length - 1 ? " disabled" : ""}>${icons.down} Move right</button>
      <button type="button" role="menuitem" data-shortcut-action="remove" data-shortcut-id="${escapeHtml(item.id)}">${icons.trash} Remove</button>`;
    shortcutMenu.style.left = `${Math.max(8, Math.min(bounds.right - 160, window.innerWidth - 168))}px`;
    shortcutMenu.style.top = `${Math.min(bounds.bottom + 5, window.innerHeight - 166)}px`;
    shortcutMenu.hidden = false;
    shortcutMenu.querySelector("button:not(:disabled)")?.focus();
    shortcutGrid.querySelectorAll(".shortcut-overflow").forEach((menuButton) => {
      menuButton.setAttribute("aria-expanded", String(menuButton === button));
    });
  }

  function reorderShortcut(id, offset) {
    const index = shortcutItems.findIndex((item) => item.id === id);
    const destination = index + offset;
    if (index < 0 || destination < 0 || destination >= shortcutItems.length) return;
    [shortcutItems[index], shortcutItems[destination]] = [shortcutItems[destination], shortcutItems[index]];
    saveShortcuts();
    renderShortcuts();
    showToast("Shortcut order updated.");
  }

  function initializeSampleTabs() {
    const home = createTab({ title: "Fanny home", kind: "home" });
    createTab({ title: "Sample page", url: "https://example.com/reading", kind: "sample" , activate: false });
    const loading = createTab({ title: "Loading preview", url: "https://loading.example.com", kind: "loading", state: "loading", activate: false });
    loading.timer = window.setTimeout(() => {
      if (loading.state !== "loading") return;
      loading.title = "Page unavailable";
      loading.kind = "error";
      loading.state = "error";
      loading.history[loading.historyIndex] = { title: loading.title, url: loading.url, kind: "error", state: "error" };
      renderTabs();
      if (activeTabId === loading.id) {
        renderPage(loading);
        setStatus("This page couldn't be displayed");
      }
    }, 14000);
    const error = createTab({ title: "Unavailable preview", url: "https://offline.example.com", kind: "error", state: "error", activate: false });
    home.history = [{ title: "Fanny home", url: "", kind: "home", state: "ready" }];
    error.history[0] = { title: error.title, url: error.url, kind: error.kind, state: error.state };
    activateTab(home.id);
  }

  tabsElement.addEventListener("click", (event) => {
    const closeButton = event.target.closest("[data-close-tab]");
    if (closeButton) {
      event.stopPropagation();
      closeTab(closeButton.dataset.closeTab);
      return;
    }
    const tabElement = event.target.closest("[data-tab-id]");
    if (tabElement) activateTab(tabElement.dataset.tabId);
  });

  tabsElement.addEventListener("keydown", (event) => {
    const tabElement = event.target.closest("[data-tab-id]");
    if (!tabElement) return;
    if ((event.key === "Enter" || event.key === " ") && !event.target.closest("[data-close-tab]")) {
      event.preventDefault();
      activateTab(tabElement.dataset.tabId);
      return;
    }
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const index = tabs.findIndex((tab) => tab.id === tabElement.dataset.tabId);
    const nextIndex = event.key === "Home" ? 0
      : event.key === "End" ? tabs.length - 1
        : (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    activateTab(tabs[nextIndex].id);
    tabsElement.querySelector(".tab.active")?.focus();
  });

  document.querySelector("#new-tab").addEventListener("click", () => createTab());
  document.querySelector(".brand-mark").addEventListener("click", (event) => {
    event.preventDefault();
    goHome();
  });
  document.querySelector("#back-button").addEventListener("click", () => goHistory(-1));
  document.querySelector("#forward-button").addEventListener("click", () => goHistory(1));
  document.querySelector("#home-button").addEventListener("click", goHome);
  document.querySelector("#reload-button").addEventListener("click", reloadCurrentTab);

  addressForm.addEventListener("submit", (event) => {
    event.preventDefault();
    navigateFromInput(addressInput.value);
    addressInput.blur();
  });
  document.querySelector("#home-search-form").addEventListener("submit", (event) => {
    event.preventDefault();
    navigateFromInput(event.currentTarget.querySelector("input").value);
  });
  addressInput.addEventListener("input", () => {
    addressClear.hidden = !addressInput.value;
    const normalized = normalizeAddress(addressInput.value);
    addressForm.classList.toggle("is-url", Boolean(normalized) && !isSearchAddress(normalized));
  });
  addressClear.addEventListener("click", () => {
    addressInput.value = "";
    addressClear.hidden = true;
    addressForm.classList.remove("is-url");
    addressInput.focus();
  });
  document.querySelector("#tabs-menu-button").addEventListener("click", () => {
    const open = tabsMenu.hidden;
    tabsMenu.hidden = !open;
    tabsMenuButton.setAttribute("aria-expanded", String(open));
  });
  tabsMenu.addEventListener("click", (event) => {
    const action = event.target.closest("[data-tab-action]")?.dataset.tabAction;
    if (!action) return;
    tabsMenu.hidden = true;
    tabsMenuButton.setAttribute("aria-expanded", "false");
    if (action === "close-active") closeTab(activeTabId);
    if (action === "close-others") closeOtherTabs();
    if (action === "close-all") closeAllTabs();
  });

  document.querySelector("#settings-button").addEventListener("click", () => document.querySelector("#settings-dialog").showModal());
  document.querySelector("#footer-settings-link").addEventListener("click", () => document.querySelector("#settings-dialog").showModal());
  document.querySelector("#help-link").addEventListener("click", () => document.querySelector("#help-dialog").showModal());
  document.querySelectorAll("[data-close-dialog]").forEach((button) => {
    button.addEventListener("click", () => button.closest("dialog").close());
  });
  document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  });

  shortcutGrid.addEventListener("click", (event) => {
    if (event.target.closest("#add-shortcut-button")) {
      openShortcutDialog();
      return;
    }
    const menuButton = event.target.closest("[data-shortcut-menu]");
    if (menuButton) {
      event.stopPropagation();
      const item = shortcutItems.find((shortcut) => shortcut.id === menuButton.dataset.shortcutMenu);
      if (item) openShortcutMenu(menuButton, item);
      return;
    }
    const tile = event.target.closest("[data-shortcut-id]");
    if (tile) {
      const item = shortcutItems.find((shortcut) => shortcut.id === tile.dataset.shortcutId);
      if (item) navigate(currentTab(), item.url);
    }
  });
  shortcutGrid.addEventListener("keydown", (event) => {
    const tile = event.target.closest(".shortcut-tile[data-shortcut-id]");
    if (tile && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      const item = shortcutItems.find((shortcut) => shortcut.id === tile.dataset.shortcutId);
      if (item) navigate(currentTab(), item.url);
    }
  });
  shortcutGrid.addEventListener("dragstart", (event) => {
    const tile = event.target.closest(".shortcut-tile[data-shortcut-id]");
    if (!tile) return;
    draggedShortcutId = tile.dataset.shortcutId;
    tile.classList.add("dragging");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", draggedShortcutId);
  });
  shortcutGrid.addEventListener("dragend", (event) => {
    event.target.closest(".shortcut-tile")?.classList.remove("dragging");
    draggedShortcutId = null;
  });
  shortcutGrid.addEventListener("dragover", (event) => {
    const tile = event.target.closest(".shortcut-tile[data-shortcut-id]");
    if (tile && draggedShortcutId) event.preventDefault();
  });
  shortcutGrid.addEventListener("drop", (event) => {
    const tile = event.target.closest(".shortcut-tile[data-shortcut-id]");
    if (!tile || !draggedShortcutId || tile.dataset.shortcutId === draggedShortcutId) return;
    event.preventDefault();
    const from = shortcutItems.findIndex((item) => item.id === draggedShortcutId);
    const to = shortcutItems.findIndex((item) => item.id === tile.dataset.shortcutId);
    if (from >= 0 && to >= 0) {
      const [moved] = shortcutItems.splice(from, 1);
      shortcutItems.splice(to, 0, moved);
      saveShortcuts();
      renderShortcuts();
    }
  });

  shortcutMenu.addEventListener("click", (event) => {
    const button = event.target.closest("[data-shortcut-action]");
    if (!button) return;
    const { shortcutAction, shortcutId } = button.dataset;
    const index = shortcutItems.findIndex((item) => item.id === shortcutId);
    const item = shortcutItems[index];
    shortcutMenu.hidden = true;
    if (!item) return;
    if (shortcutAction === "rename") openShortcutDialog(item);
    if (shortcutAction === "move-up") reorderShortcut(shortcutId, -1);
    if (shortcutAction === "move-down") reorderShortcut(shortcutId, 1);
    if (shortcutAction === "remove") {
      shortcutItems.splice(index, 1);
      saveShortcuts();
      renderShortcuts();
      showToast(`${item.name} removed.`);
    }
  });

  function handleMenuKeydown(menu, event) {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const items = [...menu.querySelectorAll('[role="menuitem"]:not(:disabled)')];
    if (!items.length) return;
    const currentIndex = items.indexOf(document.activeElement);
    const nextIndex = event.key === "Home" ? 0
      : event.key === "End" ? items.length - 1
        : (currentIndex + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    event.preventDefault();
    items[nextIndex]?.focus();
  }

  tabsMenu.addEventListener("keydown", (event) => handleMenuKeydown(tabsMenu, event));
  shortcutMenu.addEventListener("keydown", (event) => handleMenuKeydown(shortcutMenu, event));

  shortcutForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.querySelector("#shortcut-name").value.trim();
    let url = document.querySelector("#shortcut-url").value.trim();
    if (!name || !url) return;
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
    try {
      const parsed = new URL(url);
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Unsupported address.");
      url = parsed.href;
    } catch {
      showToast("Enter a valid website address.");
      document.querySelector("#shortcut-url").focus();
      return;
    }
    if (editingShortcutId) {
      const item = shortcutItems.find((shortcut) => shortcut.id === editingShortcutId);
      if (item) Object.assign(item, { name, url });
    } else {
      shortcutItems.push({ id: `shortcut-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name, url });
    }
    saveShortcuts();
    renderShortcuts();
    shortcutDialog.close();
    showToast(editingShortcutId ? "Shortcut updated." : "Shortcut added.");
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".menu-anchor")) {
      tabsMenu.hidden = true;
      tabsMenuButton.setAttribute("aria-expanded", "false");
    }
    if (!event.target.closest(".shortcut-popover") && !event.target.closest(".shortcut-overflow")) {
      shortcutMenu.hidden = true;
      shortcutGrid.querySelectorAll(".shortcut-overflow").forEach((button) => button.setAttribute("aria-expanded", "false"));
    }
  });

  documentPage.addEventListener("click", (event) => {
    const cancelButton = event.target.closest("[data-cancel-load]");
    if (cancelButton) {
      const tab = tabs.find((item) => item.id === cancelButton.dataset.cancelLoad);
      if (tab) {
        window.clearTimeout(tab.timer);
        tab.kind = "error";
        tab.state = "error";
        tab.title = "Page unavailable";
        tab.history[tab.historyIndex] = { title: tab.title, url: tab.url, kind: tab.kind, state: tab.state };
        renderTabs();
        renderPage(tab);
        setStatus("This page couldn't be displayed");
      }
      return;
    }
    const action = event.target.closest("[data-page-action]")?.dataset.pageAction;
    if (action === "home") goHome();
    if (action === "retry") {
      const tab = currentTab();
      if (tab) navigate(tab, tab.url, { replace: true });
    }
  });

  document.addEventListener("keydown", (event) => {
    const modifier = event.ctrlKey || event.metaKey;
    if (modifier && event.key.toLowerCase() === "t") {
      event.preventDefault();
      createTab();
    } else if (modifier && event.key.toLowerCase() === "w") {
      event.preventDefault();
      closeTab(activeTabId);
    } else if (modifier && event.key.toLowerCase() === "r") {
      event.preventDefault();
      document.querySelector("#reload-button").click();
    } else if (modifier && event.key.toLowerCase() === "l") {
      event.preventDefault();
      addressInput.focus();
      addressInput.select();
    } else if (event.altKey && event.key === "ArrowLeft") {
      event.preventDefault();
      goHistory(-1);
    } else if (event.altKey && event.key === "ArrowRight") {
      event.preventDefault();
      goHistory(1);
    } else if (event.altKey && event.key === "Home") {
      event.preventDefault();
      goHome();
    } else if (event.key === "Escape") {
      shortcutMenu.hidden = true;
      tabsMenu.hidden = true;
      tabsMenuButton.setAttribute("aria-expanded", "false");
      shortcutGrid.querySelectorAll(".shortcut-overflow").forEach((button) => button.setAttribute("aria-expanded", "false"));
    }
  });

  renderShortcuts();
  initializeSampleTabs();
})();
