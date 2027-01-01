

(function () {
  "use strict";

  var CONFIG = window.RIZZ_CELL_CONFIG || {};
  var TOKEN_KEY = "rizz_admin_token";
  var DEFAULT_TELEGRAM = "https://t.me/seiiz_1";
  var DATA_REFRESH_INTERVAL = 5 * 60 * 1000;

  var TABS = [
    { id: "summary", label: "Ringkasan" },
    { id: "paket", label: "Paket" },
    { id: "kategori", label: "Kategori" },
    { id: "halaman", label: "Halaman" },
    { id: "faq", label: "FAQ" },
    { id: "usecase", label: "Pengguna" },
    { id: "pesan", label: "Pesan" },
    { id: "setelan", label: "Setelan" }
  ];

  var SETTING_GROUPS = [
    {
      title: "Umum",
      fields: [
        { key: "site_name", label: "Nama situs" },
        { key: "site_tagline", label: "Tagline" },
        { key: "telegram_url", label: "URL Telegram" },
        { key: "telegram_label", label: "Label Telegram" },
        { key: "footer_tagline", label: "Tagline footer" },
        { key: "footer_note", label: "Catatan footer", type: "textarea" },
        { key: "hero_note", label: "Catatan hero" },
        { key: "cta_headline", label: "Judul CTA" },
        { key: "cta_text", label: "Teks CTA" },
        { key: "cta_label", label: "Tombol CTA" }
      ]
    },
    {
      title: "Hero & seksi",
      fields: [
        { key: "hero_headline", label: "Judul hero" },
        { key: "hero_subheadline", label: "Subjudul hero", type: "textarea" },
        { key: "plans_intro", label: "Pengantar paket", type: "textarea" },
        { key: "specs_intro", label: "Pengantar spesifikasi", type: "textarea" },
        { key: "faq_intro", label: "Pengantar FAQ", type: "textarea" },
        { key: "usecase_intro", label: "Pengantar cocok untuk", type: "textarea" },
        { key: "datacenter_intro", label: "Pengantar datacenter", type: "textarea" },
        { key: "about_intro", label: "Pengantar tentang", type: "textarea" },
        { key: "contact_intro", label: "Pengantar kontak", type: "textarea" },
        { key: "contact_response", label: "Respons kontak", type: "textarea" },
        { key: "contact_hours", label: "Jam layanan", type: "textarea" },
        { key: "contact_note", label: "Catatan kontak", type: "textarea" }
      ]
    },
    {
      title: "Spesifikasi & SEO",
      fields: [
        { key: "spec_processor", label: "Prosesor" },
        { key: "spec_ram", label: "RAM" },
        { key: "spec_storage", label: "Storage" },
        { key: "spec_network", label: "Jaringan" },
        { key: "spec_ipv4", label: "IPv4" },
        { key: "spec_ddos", label: "Proteksi DDoS" },
        { key: "spec_support", label: "Dukungan" },
        { key: "seo_title", label: "SEO title" },
        { key: "seo_description", label: "SEO description", type: "textarea" },
        { key: "seo_og_image", label: "OG image path" },
        { key: "seo_site_url", label: "Domain situs" }
      ]
    },
    {
      title: "Akses admin",
      fields: [
        { key: "admin_username", label: "Username admin" },
        { key: "admin_password", label: "Password admin", type: "password" }
      ]
    },
    {
      title: "Data terstruktur (JSON)",
      hint: "Simpan JSON array yang valid. Sisanya akan ditolak bila gagal parse.",
      fields: [
        { key: "about_values_json", label: "Nilai / about_values_json", type: "textarea json-field" },
        { key: "about_process_json", label: "Proses / about_process_json", type: "textarea json-field" },
        { key: "datacenter_specs_json", label: "Spesifikasi datacenter / datacenter_specs_json", type: "textarea json-field" },
        { key: "datacenter_points_json", label: "Poin datacenter / datacenter_points_json", type: "textarea json-field" }
      ]
    }
  ];

  var state = {
    token: sessionStorage.getItem(TOKEN_KEY),
    tab: "paket",
    packages: [],
    categories: [],
    pages: [],
    faq: [],
    usecases: [],
    messages: [],
    settings: {},
    editingPackageId: null,
    editingCategoryId: null,
    editingPageSlug: null,
    newPage: false,
    editingFaqId: null,
    editingUseCaseId: null,
    newCategory: false,
    newFaq: false,
    newUseCase: false,
    loading: false,
    loaded: false,
    panelDirty: false
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function button(label, className, handler) {
    var node = el("button", className, label);
    node.type = "button";
    node.addEventListener("click", handler);
    return node;
  }

  function asArray(value) {
    return Array.isArray(value) ? value : [];
  }

  function formatRp(value) {
    var digits = String(value == null ? "" : value).replace(/[^0-9]/g, "");
    if (!digits) return String(value == null ? "" : value);
    var number = Number(digits);
    if (!Number.isFinite(number)) return String(value);
    return "Rp " + number.toLocaleString("id-ID");
  }

  function toast(message) {
    var node = byId("toast");
    if (!node) return;
    node.textContent = message;
    node.hidden = false;
    window.clearTimeout(node._timer);
    node._timer = window.setTimeout(function () { node.hidden = true; }, 3400);
  }

  function postRaw(payload) {
    var url = String(CONFIG.APPS_SCRIPT_URL || "").trim();
    if (!url) {
      return Promise.reject(new Error("APPS_SCRIPT_URL kosong di config.js."));
    }
    var separator = url.indexOf("?") === -1 ? "?" : "&";
    return fetch(url + separator + "_=" + Date.now(), {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      cache: "no-store",
      body: JSON.stringify(payload)
    }).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (json) {
        if (!json || json.ok !== true) {
          throw new Error((json && json.error) || "Respons tidak valid.");
        }
        return json.data;
      });
    });
  }

  function api(action, payload) {
    var body = Object.assign({ action: action, token: state.token }, payload || {});
    return postRaw(body);
  }

  function login(username, password) {
    return postRaw({ action: "login", username: username, password: password });
  }

  function showLogin() {
    stopAdminRefresh();
    closeAdminSidebar();
    state.token = null;
    state.loading = false;
    state.loaded = false;
    sessionStorage.removeItem(TOKEN_KEY);
    byId("admin-view").hidden = true;
    byId("login-view").hidden = false;
    byId("admin-status").textContent = "Belum masuk";
    byId("admin-status").setAttribute("data-state", "off");
    byId("admin-nav-toggle").hidden = true;
    window.scrollTo({ top: 0, behavior: "instant" });
    window.setTimeout(function () {
      byId("username").focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }, 40);
  }

  function showPanel() {
    byId("login-view").hidden = true;
    byId("admin-view").hidden = false;
    byId("admin-status").textContent = "Session aktif";
    byId("admin-status").setAttribute("data-state", "on");
    byId("admin-nav-toggle").hidden = false;
    window.scrollTo({ top: 0, behavior: "instant" });
    renderTabs();
    syncAdminSidebar();
    loadAll();
    startAdminRefresh();
  }

  function logout() {
    showLogin();
    toast("Sesi berakhir.");
  }

  function doLogin(event) {
    event.preventDefault();
    var username = byId("username").value.trim();
    var password = byId("password").value;
    var error = byId("login-error");
    var submit = byId("login-submit");

    if (!username || !password) {
      error.textContent = "Isi username dan password.";
      error.hidden = false;
      return;
    }

    error.hidden = true;
    submit.disabled = true;
    submit.textContent = "Memasukkan…";

    login(username, password).then(function (data) {
      if (!data || !data.token) throw new Error("Respons login tidak berisi token.");
      state.token = data.token;
      sessionStorage.setItem(TOKEN_KEY, data.token);
      byId("password").value = "";
      byId("login-form").reset();
      showPanel();
    }).catch(function (err) {
      error.textContent = err && err.message ? err.message : "Login gagal.";
      error.hidden = false;
    }).finally(function () {
      submit.disabled = false;
      submit.textContent = "Masuk";
    });
  }

  var refreshTimer = 0;
  var refreshQueued = false;

  function loadAll(options) {
    options = options || {};
    if (!state.token || state.loading) {
      if (state.loading) refreshQueued = true;
      return Promise.resolve();
    }

    state.loading = true;
    refreshQueued = false;
    window.clearTimeout(refreshTimer);
    setRefreshStatus(options.manual ? "Memuat…" : "Menyinkronkan…", "loading");

    var next = {
      packages: [],
      categories: [],
      pages: [],
      faq: [],
      usecases: [],
      messages: [],
      settings: {}
    };
    var requests = [
      api("list-paket").then(function (data) { next.packages = asArray(data && data.paket); }),
      api("list-kategori").then(function (data) { next.categories = asArray(data && data.kategori); }),
      api("list-halaman").then(function (data) { next.pages = asArray(data && data.halaman); }),
      api("list-faq").then(function (data) { next.faq = asArray(data && data.faq); }),
      api("list-usecase").then(function (data) { next.usecases = asArray(data && data.usecase); }),
      api("list-pesan").then(function (data) { next.messages = asArray(data && data.pesan); }),
      api("list-setelan").then(function (data) { next.settings = (data && data.setelan) || {}; })
    ];

    return Promise.all(requests).then(function () {
      state.packages = next.packages;
      state.categories = next.categories;
      state.pages = next.pages;
      state.faq = next.faq;
      state.usecases = next.usecases;
      state.messages = next.messages;
      state.settings = next.settings;
      state.loaded = true;
      if (!state.editingPackageId && state.packages.length) state.editingPackageId = state.packages[0].id;
      if (!state.editingCategoryId && state.categories.length) state.editingCategoryId = state.categories[0].id;
      if (!state.editingPageSlug && state.pages.length) state.editingPageSlug = state.pages[0].slug;
      if (!state.editingFaqId && state.faq.length) state.editingFaqId = state.faq[0].id;
      if (!state.editingUseCaseId && state.usecases.length) state.editingUseCaseId = state.usecases[0].id;
      if (!options.background || canRefreshPanel()) renderTab();
      setRefreshStatus("Diperbarui " + new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }), "success");
      if (options.manual) toast("Data admin diperbarui.");
    }).catch(function (err) {
      var message = err && err.message ? err.message : "Gagal memuat data.";
      if (message.indexOf("Token") !== -1) {
        logout();
      } else {
        setRefreshStatus("Koneksi terputus · coba lagi otomatis", "error");
        if (options.manual || !state.loaded) toast(message);
      }
    }).finally(function () {
      state.loading = false;
      scheduleAdminRefresh();
      if (refreshQueued) loadAll();
    });
  }

  function setRefreshStatus(message, status) {
    var node = byId("session-state");
    if (!node) return;
    node.textContent = message;
    node.setAttribute("data-refresh-state", status || "");
  }

  function canRefreshPanel() {
    if (state.panelDirty) return false;
    if (state.tab === "summary" || state.tab === "pesan") return true;
    var active = document.activeElement;
    if (active && active.closest("#admin-panels input, #admin-panels textarea, #admin-panels select")) {
      return false;
    }
    var form = document.querySelector("#admin-panels form");
    if (!form) return true;
    var initial = form.getAttribute("data-initial-values");
    if (!initial) return true;
    try {
      return initial === JSON.stringify(Object.fromEntries(new FormData(form).entries()));
    } catch (error) {
      return false;
    }
  }

  function scheduleAdminRefresh() {
    window.clearTimeout(refreshTimer);
    if (!state.token || document.hidden) return;
    refreshTimer = window.setTimeout(function () { loadAll({ background: true }); }, DATA_REFRESH_INTERVAL);
  }

  function startAdminRefresh() {
    stopAdminRefresh();
    scheduleAdminRefresh();
  }

  function stopAdminRefresh() {
    window.clearTimeout(refreshTimer);
    refreshQueued = false;
  }

  function renderTabs() {
    var wrap = byId("admin-tabs");
    if (!wrap) return;
    wrap.querySelectorAll("[role='tab']").forEach(function (node) { node.remove(); });
    TABS.forEach(function (tab) {
      var node = button(tab.label, "tab" + (state.tab === tab.id ? " is-active" : ""), function () {
        showTab(tab.id);
        closeAdminSidebar();
      });
      node.type = "button";
      node.id = "tab-" + tab.id + "-btn";
      node.role = "tab";
      node.tabIndex = state.tab === tab.id ? 0 : -1;
      node.setAttribute("aria-selected", String(state.tab === tab.id));
      node.setAttribute("aria-controls", "panel-" + tab.id);
      node.setAttribute("data-tab", tab.id);
      node.addEventListener("keydown", handleAdminTabKeys);
      wrap.appendChild(node);
    });
  }

  function handleAdminTabKeys(event) {
    var keys = ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft", "Home", "End"];
    if (keys.indexOf(event.key) === -1) return;
    event.preventDefault();
    var current = TABS.findIndex(function (tab) { return tab.id === state.tab; });
    var next = current;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = TABS.length - 1;
    else if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (current + 1) % TABS.length;
    else next = (current - 1 + TABS.length) % TABS.length;
    showTab(TABS[next].id);
    var node = byId("tab-" + TABS[next].id + "-btn");
    if (node) node.focus();
  }

  function showTab(id) {
    state.tab = id;
    renderTabs();
    renderTab();
  }

  function renderTab() {
    var wrap = byId("admin-panels");
    if (!wrap) return;
    wrap.replaceChildren();
    var builders = {
      summary: summaryPanel,
      paket: packagePanel,
      kategori: categoryPanel,
      halaman: pagePanel,
      faq: faqPanel,
      usecase: useCasePanel,
      pesan: messagePanel,
      setelan: settingsPanel
    };
    var builder = builders[state.tab] || packagePanel;
    var panel = builder();
    state.panelDirty = false;
    var form = panel.querySelector("form");
    if (form) {
      try {
        form.setAttribute("data-initial-values", JSON.stringify(Object.fromEntries(new FormData(form).entries())));
      } catch (error) {
      }
      form.addEventListener("input", function () { state.panelDirty = true; });
      form.addEventListener("change", function () { state.panelDirty = true; });
    }
    panel.setAttribute("data-reveal", "");
    panel.id = "panel-" + state.tab;
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", "tab-" + state.tab + "-btn");
    wrap.appendChild(panel);
  }

  var adminSidebarOpen = false;
  var adminPreviousFocus = null;
  var adminMobile = window.matchMedia("(max-width: 900px)");

  function setAdminSidebar(open) {
    var toggle = byId("admin-nav-toggle");
    var overlay = byId("admin-nav-overlay");
    var tabs = byId("admin-tabs");
    if (!toggle || !overlay || !tabs || !state.token) open = false;
    if (!adminMobile.matches) open = false;
    if (adminSidebarOpen === open) return;

    adminSidebarOpen = open;
    if (open) adminPreviousFocus = document.activeElement;
    document.body.classList.toggle("admin-sidebar-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    overlay.hidden = !open;
    tabs.removeAttribute("inert");
    if (open) {
      window.requestAnimationFrame(function () {
        var close = byId("admin-nav-close");
        if (close) close.focus({ preventScroll: true });
      });
    } else {
      if (adminMobile.matches) tabs.setAttribute("inert", "");
      if (adminPreviousFocus && typeof adminPreviousFocus.focus === "function") {
        adminPreviousFocus.focus({ preventScroll: true });
      }
      adminPreviousFocus = null;
    }
  }

  function closeAdminSidebar() {
    setAdminSidebar(false);
  }

  function syncAdminSidebar() {
    closeAdminSidebar();
    var tabs = byId("admin-tabs");
    if (!tabs) return;
    if (adminMobile.matches && state.token) tabs.setAttribute("inert", "");
    else tabs.removeAttribute("inert");
  }

  function initAdminSidebar() {
    byId("admin-nav-toggle").addEventListener("click", function () {
      setAdminSidebar(!adminSidebarOpen);
    });
    byId("admin-nav-close").addEventListener("click", closeAdminSidebar);
    byId("admin-nav-overlay").addEventListener("click", closeAdminSidebar);
    document.addEventListener("keydown", function (event) {
      if (!adminSidebarOpen) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeAdminSidebar();
        return;
      }
      if (event.key !== "Tab") return;
      var tabs = byId("admin-tabs");
      var focusable = Array.from(tabs.querySelectorAll("button:not([disabled]), [href]"));
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    if (typeof adminMobile.addEventListener === "function") {
      adminMobile.addEventListener("change", syncAdminSidebar);
    } else {
      adminMobile.addListener(syncAdminSidebar);
    }
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && state.token) loadAll({ background: true });
    });
    window.addEventListener("online", function () {
      if (state.token) loadAll({ background: true });
    });
    syncAdminSidebar();
  }

  function emptyState(message) {
    var node = el("div", "empty-state", message);
    return node;
  }

  function listItem(title, meta, actions) {
    var item = el("div", "admin-list-item");
    var head = el("div", "admin-list-item-summary");
    head.appendChild(el("strong", null, title));
    item.appendChild(head);
    if (meta) item.appendChild(el("div", "admin-list-item-meta", meta));
    if (actions) item.appendChild(actions);
    return item;
  }

  function dataTable(label, headers) {
    var wrap = el("div", "admin-table-wrap");
    var table = el("table", "admin-data-table");
    table.setAttribute("aria-label", label);
    var head = el("thead");
    var headRow = el("tr");
    headers.forEach(function (labelText) {
      var heading = el("th", null, labelText);
      heading.setAttribute("scope", "col");
      headRow.appendChild(heading);
    });
    head.appendChild(headRow);
    var body = el("tbody");
    body.setAttribute("data-labels", headers.join("\u001f"));
    table.appendChild(head);
    table.appendChild(body);
    wrap.appendChild(table);
    return { wrap: wrap, body: body, columnCount: headers.length };
  }

  function appendTableRow(body, values) {
    var labels = String(body.getAttribute("data-labels") || "").split("\u001f");
    var row = el("tr");
    values.forEach(function (value, index) {
      var cell = el("td");
      if (labels[index]) cell.setAttribute("data-label", labels[index]);
      if (value && value.nodeType === 1) cell.appendChild(value);
      else cell.textContent = value == null ? "" : String(value);
      row.appendChild(cell);
    });
    body.appendChild(row);
    return row;
  }

  function appendTableEmpty(table, message) {
    var row = el("tr");
    var cell = el("td");
    cell.colSpan = table.columnCount;
    cell.setAttribute("data-empty-cell", "");
    cell.appendChild(emptyState(message));
    row.appendChild(cell);
    table.body.appendChild(row);
  }

  function tableActions() {
    return el("div", "admin-table-actions");
  }



  function summaryPanel() {
    var wrap = el("div", "admin-layout");
    var col = el("div", "summary-col");

    var head = el("div", "panel-head");
    head.appendChild(el("h3", null, "Ringkasan & monitoring"));
    head.appendChild(button("Perbarui data", "btn btn-ghost btn-small", function () {
      loadAll();
      toast("Data disegarkan.");
    }));
    col.appendChild(head);

    var note = el("p", "summary-note",
      "Semua angka di bawah dibaca langsung dari Google Sheet lewat Apps Script. Tidak ada data yang disimpan di browser.");
    col.appendChild(note);

    var paketCount = state.packages.length;
    var activePaket = state.packages.filter(function (p) { return p.aktif !== false; }).length;
    var pageActive = state.pages.filter(function (p) { return p.status === "active" && p.aktif !== false; }).length;
    var baru = state.messages.filter(function (m) { return String(m.status || "") === "baru"; }).length;
    var lastMsg = state.messages.length ? state.messages[0].timestamp : "";

    var stats = el("div", "summary-grid");
    function stat(label, value, sub) {
      var card = el("div", "stat-card");
      card.appendChild(el("p", "stat-card__label", label));
      card.appendChild(el("p", "stat-card__value", value));
      if (sub) card.appendChild(el("p", "stat-card__sub", sub));
      return card;
    }
    stats.appendChild(stat("Paket", String(paketCount), activePaket + " aktif"));
    stats.appendChild(stat("Halaman", String(state.pages.length), pageActive + " aktif"));
    stats.appendChild(stat("Pesan baru", String(baru), state.messages.length + " total"));
    stats.appendChild(stat("Kategori", String(state.categories.length), state.faq.length + " FAQ / " + state.usecases.length + " pengguna"));
    col.appendChild(stats);

    var mon = el("div", "monitoring-grid");
    function row(name, count, detail, ok) {
      var line = el("div", "mon-row");
      var left = el("div", "mon-row__left");
      var dot = el("span", "mon-dot" + (ok ? " is-ok" : " is-warn"));
      left.appendChild(dot);
      left.appendChild(el("div", "mon-row__text", name));
      line.appendChild(left);
      var right = el("div", "mon-row__right");
      right.appendChild(el("span", "mon-row__count", String(count)));
      if (detail) right.appendChild(el("span", "mon-row__detail", detail));
      line.appendChild(right);
      mon.appendChild(line);
    }
    row("Paket", paketCount, activePaket + " aktif", true);
    row("Kategori", state.categories.length, "", state.categories.length > 0);
    row("Halaman", state.pages.length, pageActive + " aktif", true);
    row("FAQ", state.faq.length, "", state.faq.length > 0);
    row("Pengguna (use case)", state.usecases.length, "", state.usecases.length > 0);
    row("Pesan", state.messages.length, baru + " baru", true);
    row("Setelan", Object.keys(state.settings || {}).length, "", Object.keys(state.settings || {}).length > 0);
    col.appendChild(mon);

    var refresh = el("div", "summary-foot");
    refresh.appendChild(el("span", "mono-label",
      "Pesan terakhir: " + (lastMsg ? String(lastMsg) : "belum ada")));
    col.appendChild(refresh);

    wrap.appendChild(col);

    var side = el("div", "summary-side");
    var recentHead = el("div", "panel-head");
    recentHead.appendChild(el("h3", null, "Pesan terbaru"));
    side.appendChild(recentHead);

    var recent = el("div", "recent-list");
    if (!state.messages.length) {
      recent.appendChild(emptyState("Belum ada pesan. Pesan dari kontak akan muncul di sini."));
    } else {
      state.messages.slice(0, 6).forEach(function (m) {
        var item = el("div", "recent-item");
        var top = el("div", "recent-item__top");
        top.appendChild(el("strong", null, m.nama || "Tanpa nama"));
        var badge = el("span", "badge" + (String(m.status || "") === "baru" ? " badge--new" : ""), String(m.status || "-"));
        top.appendChild(badge);
        item.appendChild(top);
        item.appendChild(el("div", "recent-item__meta",
          (m.paket || "Tanpa paket") + " · " + (m.telegram || "-")));
        item.appendChild(el("div", "recent-item__body", String(m.pesan || "").slice(0, 160)));
        side.appendChild(item);
      });
    }
    wrap.appendChild(side);

    return wrap;
  }

  function packagePanel() {
    var wrap = el("div", "admin-layout");
    var listCol = el("div");

    var head = el("div", "panel-head");
    head.appendChild(el("h3", null, "Daftar paket"));
    head.appendChild(button("Tambah paket", "btn btn-primary btn-small", function () {
      state.editingPackageId = null;
      renderTab();
    }));
    listCol.appendChild(head);

    var table = dataTable("Daftar paket", ["Paket", "Harga / bulan", "Kategori", "Status", "Aksi"]);
    if (!state.packages.length) {
      appendTableEmpty(table, "Belum ada paket. Tambahkan paket pertama di kolom editor.");
    } else {
      state.packages.slice().sort(function (a, b) { return Number(a.urutan || 0) - Number(b.urutan || 0); })
        .forEach(function (item) {
          var actions = tableActions();
          actions.appendChild(button("Edit", "btn btn-ghost btn-small", function () {
            state.editingPackageId = item.id;
            renderTab();
          }));
          actions.appendChild(button(item.aktif ? "Nonaktifkan" : "Aktifkan", "btn btn-ghost btn-small", function () {
            togglePackage(item.id);
          }));
          actions.appendChild(button("Hapus", "btn btn-danger btn-small", function () {
            deletePackage(item.id);
          }));

          var name = el("div", "admin-table-primary");
          name.appendChild(el("strong", null, item.nama || "Paket"));
          if (item.deskripsi) name.appendChild(el("span", "admin-table-secondary", item.deskripsi));
          appendTableRow(table.body, [
            name,
            formatRp(item.harga),
            item.kategori && item.kategori.nama || "Umum",
            el("span", "pill" + (item.aktif ? " pill--acid" : " pill--muted"), item.aktif ? "Aktif" : "Nonaktif"),
            actions
          ]);
        });
    }
    listCol.appendChild(table.wrap);
    wrap.appendChild(listCol);

    var selected = state.packages.filter(function (item) { return item.id === state.editingPackageId; })[0] || null;
    var editor = el("div", "admin-editor");
    editor.appendChild(packageForm(selected));
    wrap.appendChild(editor);

    return wrap;
  }

  function packageForm(item) {
    var form = el("form", "form-grid");
    form.setAttribute("novalidate", "");
    form.innerHTML =
      '<label class="form-field"><span>Nama</span><input name="nama" type="text" required placeholder="Nama paket"></label>' +
      '<label class="form-field"><span>Harga (IDR/bulan)</span><input name="harga" type="text" inputmode="numeric" required placeholder="40000"></label>' +
      '<label class="form-field"><span>Badge</span><input name="badge" type="text" placeholder="PALING LENGKAP"></label>' +
      '<label class="form-field"><span>Kategori</span><select name="kategori"></select></label>' +
      '<label class="form-field"><span>Urutan</span><input name="urutan" type="number" value="0"></label>' +
      '<div class="form-field"><span>Status</span><label class="check"><input type="checkbox" name="aktif" checked> Paket aktif</label></div>' +
      '<label class="form-field full"><span>Deskripsi singkat</span><textarea name="deskripsi" rows="3" placeholder="Deskripsi untuk kartu paket."></textarea></label>' +
      '<label class="form-field full"><span>Fitur (pisahkan dengan |)</span><textarea name="fitur" rows="7" placeholder="2 GB RAM|1 vCPU|20 GB NVMe"></textarea></label>' +
      '<label class="form-field full"><span>Cocok untuk (pisahkan dengan |)</span><textarea name="cocok_for" rows="3" placeholder="website & blog|api & backend"></textarea></label>' +
      '<div class="form-row">' +
      '<label class="form-field"><span>vCPU</span><input name="vcpu" type="text" placeholder="1"></label>' +
      '<label class="form-field"><span>RAM</span><input name="ram" type="text" placeholder="2 GB"></label>' +
      '</div>' +
      '<div class="form-row">' +
      '<label class="form-field"><span>Storage</span><input name="storage" type="text" placeholder="20 GB"></label>' +
      '<label class="form-field"><span>Network</span><input name="network" type="text" placeholder="10 Gbps"></label>' +
      '</div>' +
      '<div class="form-actions full">' +
      '<button class="btn btn-primary" type="submit">Simpan paket</button>' +
      '<button class="btn btn-ghost" type="button" data-cancel>Batal</button>' +
      '</div>';

    var select = form.elements.kategori;
    state.categories.slice().sort(function (a, b) { return Number(a.urutan || 0) - Number(b.urutan || 0); })
      .forEach(function (category) {
        var option = el("option", null, category.nama);
        option.value = category.id;
        select.appendChild(option);
      });

    function setValue(name, value) {
      var node = form.elements[name];
      if (node) node.value = value == null ? "" : String(value);
    }

    setValue("nama", item && item.nama);
    setValue("harga", item && item.harga);
    setValue("badge", item && item.badge);
    if (item && item.kategori && item.kategori.id) select.value = item.kategori.id;
    setValue("urutan", item && item.urutan != null ? item.urutan : 0);
    form.elements.aktif.checked = !(item && item.aktif === false);
    setValue("deskripsi", item && item.deskripsi);
    setValue("fitur", item && asArray(item.fitur).join("|"));
    setValue("cocok_for", item && asArray(item.cocok_for).join("|"));
    setValue("vcpu", item && item.vcpu);
    setValue("ram", item && item.ram);
    setValue("storage", item && item.storage);
    setValue("network", item && item.network);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var payload = Object.fromEntries(new FormData(form).entries());
      payload.aktif = form.elements.aktif.checked;
      payload.urutan = Number(payload.urutan || 0);
      if (item && item.id) payload.id = item.id;
      savePackage(payload, item, form);
    });

    form.querySelector("[data-cancel]").addEventListener("click", function () {
      state.editingPackageId = null;
      renderTab();
    });

    return form;
  }

  function savePackage(payload, original, form) {
    var submit = form.querySelector('button[type="submit"]');
    if (submit) submit.disabled = true;
    var action = original && original.id ? "update-paket" : "create-paket";

    api(action, payload).then(function (data) {
      toast("Paket disimpan.");
      state.editingPackageId = data && data.id ? data.id : (original && original.id);
      return loadAll();
    }).then(function () {
      selectPackage(state.editingPackageId);
    }).catch(showError).finally(function () {
      if (submit) submit.disabled = false;
    });
  }

  function selectPackage(id) {
    state.editingPackageId = id;
    renderTab();
  }

  function togglePackage(id) {
    api("toggle-paket", { id: id }).then(function () {
      toast("Status paket diperbarui.");
      return loadAll();
    }).then(function () {
      if (state.editingPackageId === id) renderTab();
    }).catch(showError);
  }

  function deletePackage(id) {
    var item = state.packages.filter(function (entry) { return entry.id === id; })[0];
    if (!item) return;
    if (!window.confirm("Hapus paket " + (item.nama || id) + "? Tindakan ini tidak bisa dibatalkan.")) return;
    api("delete-paket", { id: id }).then(function () {
      toast("Paket dihapus.");
      state.editingPackageId = state.packages.length ? state.packages[0].id : null;
      return loadAll();
    }).then(function () {
      selectPackage(state.editingPackageId);
    }).catch(showError);
  }



  function categoryPanel() {
    var wrap = el("div", "admin-layout");
    var listCol = el("div");

    var head = el("div", "panel-head");
    head.appendChild(el("h3", null, "Daftar kategori"));
    head.appendChild(button("Tambah kategori", "btn btn-primary btn-small", function () {
      state.editingCategoryId = null;
      renderTab();
    }));
    listCol.appendChild(head);

    var table = dataTable("Daftar kategori", ["Kategori", "Slug", "Paket", "Aksi"]);
    if (!state.categories.length) {
      appendTableEmpty(table, "Belum ada kategori.");
    } else {
      state.categories.slice().sort(function (a, b) { return Number(a.urutan || 0) - Number(b.urutan || 0); })
        .forEach(function (item) {
          var count = state.packages.filter(function (pkg) {
            return pkg.kategori && (pkg.kategori.id === item.id || pkg.kategori.slug === item.id);
          }).length;
          var actions = tableActions();
          actions.appendChild(button("Edit", "btn btn-ghost btn-small", function () {
            state.editingCategoryId = item.id;
            renderTab();
          }));
          actions.appendChild(button("Hapus", "btn btn-danger btn-small", function () {
            deleteCategory(item.id);
          }));
          appendTableRow(table.body, [item.nama, item.slug, count, actions]);
        });
    }
    listCol.appendChild(table.wrap);
    wrap.appendChild(listCol);

    var selected = state.categories.filter(function (item) { return item.id === state.editingCategoryId; })[0] || null;
    var editor = el("div", "admin-editor");
    editor.appendChild(categoryForm(selected));
    wrap.appendChild(editor);

    return wrap;
  }

  function categoryForm(item) {
    var form = el("form", "form-grid");
    form.setAttribute("novalidate", "");
    form.innerHTML =
      '<label class="form-field"><span>Nama</span><input name="nama" type="text" required placeholder="Kategori"></label>' +
      '<label class="form-field"><span>Slug</span><input name="slug" type="text" required placeholder="kategori"></label>' +
      '<label class="form-field full"><span>Deskripsi</span><textarea name="deskripsi" rows="3"></textarea></label>' +
      '<label class="form-field"><span>Urutan</span><input name="urutan" type="number" value="0"></label>' +
      '<div class="form-field"><span>Status</span><label class="check"><input type="checkbox" name="aktif" checked> Kategori aktif</label></div>' +
      '<div class="form-actions full">' +
      '<button class="btn btn-primary" type="submit">Simpan kategori</button>' +
      '<button class="btn btn-ghost" type="button" data-cancel>Batal</button>' +
      '</div>';

    function setValue(name, value) {
      var node = form.elements[name];
      if (node) node.value = value == null ? "" : String(value);
    }

    setValue("nama", item && item.nama);
    setValue("slug", item && item.slug);
    setValue("deskripsi", item && item.deskripsi);
    setValue("urutan", item && item.urutan != null ? item.urutan : 0);
    form.elements.aktif.checked = !(item && item.aktif === false);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var payload = Object.fromEntries(new FormData(form).entries());
      payload.aktif = form.elements.aktif.checked;
      payload.urutan = Number(payload.urutan || 0);
      if (item && item.id) payload.id = item.id;
      saveCategory(payload, item, form);
    });

    form.querySelector("[data-cancel]").addEventListener("click", function () {
      state.editingCategoryId = null;
      renderTab();
    });

    return form;
  }

  function saveCategory(payload, original, form) {
    var submit = form.querySelector('button[type="submit"]');
    if (submit) submit.disabled = true;
    var action = original && original.id ? "update-kategori" : "create-kategori";

    api(action, payload).then(function () {
      toast("Kategori disimpan.");
      state.editingCategoryId = original && original.id ? original.id : null;
      return loadAll();
    }).then(function () {
      if (state.editingCategoryId) renderTab();
    }).catch(showError).finally(function () {
      if (submit) submit.disabled = false;
    });
  }

  function deleteCategory(id) {
    var item = state.categories.filter(function (entry) { return entry.id === id; })[0];
    if (!item) return;
    if (!window.confirm("Hapus kategori " + (item.nama || id) + "? Paket yang memakainya akan dipindahkan ke kategori lain.")) return;
    api("delete-kategori", { id: id }).then(function () {
      toast("Kategori dihapus.");
      state.editingCategoryId = state.categories.length ? state.categories[0].id : null;
      return loadAll();
    }).then(function () {
      selectCategory(state.editingCategoryId);
    }).catch(showError);
  }

  function selectCategory(id) {
    state.editingCategoryId = id;
    renderTab();
  }



  function slugify(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function pagePanel() {
    var wrap = el("div", "admin-layout page-admin-layout");
    var listCol = el("div");
    var head = el("div", "panel-head");
    head.appendChild(el("h3", null, "Daftar halaman"));
    head.appendChild(button("Tambah halaman", "btn btn-primary btn-small", function () {
      state.newPage = true;
      state.editingPageSlug = null;
      renderTab();
    }));
    listCol.appendChild(head);

    var table = dataTable("Daftar halaman", ["Halaman", "Slug", "Status", "Aksi"]);
    if (!state.pages.length) {
      appendTableEmpty(table, "Belum ada halaman.");
    } else {
      state.pages.slice().sort(function (a, b) { return Number(a.urutan || 0) - Number(b.urutan || 0); })
        .forEach(function (item) {
          var actions = tableActions();
          actions.appendChild(button("Pilih", "btn btn-ghost btn-small", function () {
            state.newPage = false;
            state.editingPageSlug = item.slug;
            renderTab();
          }));
          var status = item.aktif === false ? "Nonaktif" : (item.status || "Active");
          var isActive = String(status).toLowerCase() === "active";
          appendTableRow(table.body, [
            item.nama || "Tanpa nama",
            item.slug,
            el("span", "pill" + (isActive ? " pill--acid" : " pill--muted"), status),
            actions
          ]);
        });
    }
    listCol.appendChild(table.wrap);
    wrap.appendChild(listCol);

    var selected = state.newPage ? null : (state.pages.filter(function (item) { return item.slug === state.editingPageSlug; })[0] || state.pages[0] || null);
    var editor = el("div", "admin-editor");

    if (selected) {
      editor.appendChild(pageForm(selected, false));
      editor.appendChild(button("Hapus halaman", "btn btn-danger btn-small", function () {
        deletePage(selected.slug);
      }));
      editor.appendChild(el("p", "panel-hint",
        "Slug tidak diubah agar URL dan tautan tetap stabil. Halaman tetap muncul di navigasi sesuai daftar halaman ini."));
    } else if (state.newPage) {
      editor.appendChild(pageForm(null, true));
      editor.appendChild(el("p", "panel-hint",
        "Slug dibuat otomatis dari nama halaman. Bisa diubah sebelum simpan; gunakan URL yang pendek dan unik."));
    } else {
      editor.appendChild(emptyState("Belum ada halaman untuk diedit."));
    }
    wrap.appendChild(editor);

    return wrap;
  }

  function pageForm(item, isNew) {
    var form = el("form", "form-grid");
    form.setAttribute("novalidate", "");
    form.innerHTML =
      '<label class="form-field"><span>Nama halaman</span><input name="nama" type="text" required></label>' +
      '<label class="form-field"><span>Slug</span><input name="slug" type="text" required' + (isNew ? '' : ' readonly') + ' placeholder="alamat-halaman"></label>' +
      '<label class="form-field"><span>Status</span><select name="status"><option value="active">Active</option><option value="draft">Draft</option></select></label>' +
      '<label class="form-field full"><span>Hero headline</span><input name="hero_headline" type="text"></label>' +
      '<label class="form-field full"><span>Hero subheadline</span><textarea name="hero_subheadline" rows="2"></textarea></label>' +
      '<label class="form-field full"><span>Isi halaman (HTML)</span><textarea name="body_html" rows="10" class="json-field" placeholder="<p>...</p>"></textarea></label>' +
      '<label class="form-field"><span>Meta title</span><input name="meta_title" type="text"></label>' +
      '<label class="form-field"><span>Meta description</span><textarea name="meta_description" rows="2"></textarea></label>' +
      '<label class="form-field"><span>SEO title</span><input name="seo_title" type="text"></label>' +
      '<label class="form-field"><span>SEO description</span><textarea name="seo_description" rows="2"></textarea></label>' +
      '<label class="form-field"><span>Urutan</span><input name="urutan" type="number" value="0"></label>' +
      '<div class="form-field"><span>Status tampil</span><label class="check"><input type="checkbox" name="aktif" checked> Halaman aktif</label></div>' +
      '<div class="form-actions full">' +
      '<button class="btn btn-primary" type="submit">' + (isNew ? 'Tambah halaman' : 'Simpan halaman') + '</button>' +
      '<button class="btn btn-ghost" type="button" data-cancel>Batal</button>' +
      '</div>';

    function setValue(name, value) {
      var node = form.elements[name];
      if (node) node.value = value == null ? "" : String(value);
    }

    setValue("nama", item && item.nama);
    setValue("slug", item && item.slug);
    setValue("status", item && item.status || "active");
    setValue("hero_headline", item && item.hero_headline);
    setValue("hero_subheadline", item && item.hero_subheadline);
    setValue("body_html", item && item.body_html);
    setValue("meta_title", item && item.meta_title);
    setValue("meta_description", item && item.meta_description);
    setValue("seo_title", item && item.seo_title);
    setValue("seo_description", item && item.seo_description);
    setValue("urutan", item && item.urutan != null ? item.urutan : 0);
    form.elements.aktif.checked = !(item && item.aktif === false);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var payload = Object.fromEntries(new FormData(form).entries());
      payload.slug = isNew ? slugify(payload.nama || payload.slug) : item.slug;
      if (isNew && !payload.slug) {
        toast("Slug tidak boleh kosong.");
        return;
      }
      payload.id = item && item.id;
      payload.aktif = form.elements.aktif.checked;
      payload.urutan = Number(payload.urutan || 0);
      api(isNew ? "create-halaman" : "update-halaman", payload).then(function () {
        toast(isNew ? "Halaman ditambahkan." : "Halaman disimpan.");
        state.editingPageSlug = payload.slug;
        state.newPage = false;
        return loadAll();
      }).then(function () {
        renderTab();
      }).catch(showError);
    });

    form.querySelector("[data-cancel]").addEventListener("click", function () {
      state.newPage = false;
      state.editingPageSlug = null;
      renderTab();
    });

    return form;
  }

  function deletePage(slug) {
    var item = state.pages.filter(function (entry) { return entry.slug === slug; })[0];
    if (!item) return;
    if (!window.confirm("Hapus halaman " + (item.nama || slug) + "?\n\nHalaman akan hilang dari situs dan URL-nya tidak lagi aktif.")) return;
    api("delete-halaman", { slug: slug }).then(function () {
      toast("Halaman dihapus.");
      state.newPage = false;
      state.editingPageSlug = null;
      return loadAll();
    }).then(function () {
      state.editingPageSlug = state.pages.length ? state.pages[0].slug : null;
      renderTab();
    }).catch(showError);
  }



  function faqPanel() {
    var wrap = el("div", "admin-layout");
    var listCol = el("div");

    var head = el("div", "panel-head");
    head.appendChild(el("h3", null, "Daftar FAQ"));
    head.appendChild(button("Tambah FAQ", "btn btn-primary btn-small", function () {
      state.editingFaqId = null;
      renderTab();
    }));
    listCol.appendChild(head);

    var table = dataTable("Daftar FAQ", ["Pertanyaan", "Urutan", "Status", "Aksi"]);
    if (!state.faq.length) {
      appendTableEmpty(table, "Belum ada FAQ.");
    } else {
      state.faq.slice().sort(function (a, b) { return Number(a.urutan || 0) - Number(b.urutan || 0); })
        .forEach(function (item) {
          var actions = tableActions();
          actions.appendChild(button("Edit", "btn btn-ghost btn-small", function () {
            state.editingFaqId = item.id;
            renderTab();
          }));
          actions.appendChild(button("Hapus", "btn btn-danger btn-small", function () {
            deleteFaq(item.id);
          }));
          var question = el("div", "admin-table-primary");
          question.appendChild(el("strong", null, item.q || "Tanpa pertanyaan"));
          if (item.a) question.appendChild(el("span", "admin-table-secondary", item.a.slice(0, 140) + (item.a.length > 140 ? "…" : "")));
          appendTableRow(table.body, [
            question,
            item.urutan == null ? "—" : item.urutan,
            el("span", "pill" + (item.aktif === false ? " pill--muted" : " pill--acid"), item.aktif === false ? "Nonaktif" : "Aktif"),
            actions
          ]);
        });
    }
    listCol.appendChild(table.wrap);
    wrap.appendChild(listCol);

    var selected = state.faq.filter(function (item) { return item.id === state.editingFaqId; })[0] || null;
    var editor = el("div", "admin-editor");
    editor.appendChild(faqForm(selected));
    wrap.appendChild(editor);

    return wrap;
  }

  function faqForm(item) {
    var form = el("form", "form-grid");
    form.setAttribute("novalidate", "");
    form.innerHTML =
      '<label class="form-field full"><span>Pertanyaan</span><input name="q" type="text" required></label>' +
      '<label class="form-field full"><span>Jawaban</span><textarea name="a" rows="5" required></textarea></label>' +
      '<label class="form-field"><span>Urutan</span><input name="urutan" type="number" value="0"></label>' +
      '<div class="form-field"><span>Status</span><label class="check"><input type="checkbox" name="aktif" checked> FAQ aktif</label></div>' +
      '<div class="form-actions full">' +
      '<button class="btn btn-primary" type="submit">Simpan FAQ</button>' +
      '<button class="btn btn-ghost" type="button" data-cancel>Batal</button>' +
      '</div>';

    function setValue(name, value) {
      var node = form.elements[name];
      if (node) node.value = value == null ? "" : String(value);
    }

    setValue("q", item && item.q);
    setValue("a", item && item.a);
    setValue("urutan", item && item.urutan != null ? item.urutan : 0);
    form.elements.aktif.checked = !(item && item.aktif === false);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var payload = Object.fromEntries(new FormData(form).entries());
      payload.aktif = form.elements.aktif.checked;
      payload.urutan = Number(payload.urutan || 0);
      if (item && item.id) payload.id = item.id;
      api(item && item.id ? "update-faq" : "create-faq", payload).then(function () {
        toast("FAQ disimpan.");
        state.editingFaqId = item && item.id ? item.id : null;
        return loadAll();
      }).then(function () {
        if (state.editingFaqId) renderTab();
      }).catch(showError);
    });

    form.querySelector("[data-cancel]").addEventListener("click", function () {
      state.editingFaqId = null;
      renderTab();
    });

    return form;
  }

  function deleteFaq(id) {
    var item = state.faq.filter(function (entry) { return entry.id === id; })[0];
    if (!item) return;
    if (!window.confirm("Hapus FAQ ini?")) return;
    api("delete-faq", { id: id }).then(function () {
      toast("FAQ dihapus.");
      state.editingFaqId = state.faq.length ? state.faq[0].id : null;
      return loadAll();
    }).then(function () {
      selectFaq(state.editingFaqId);
    }).catch(showError);
  }

  function selectFaq(id) {
    state.editingFaqId = id;
    renderTab();
  }



  function useCasePanel() {
    var wrap = el("div", "admin-layout");
    var listCol = el("div");

    var head = el("div", "panel-head");
    head.appendChild(el("h3", null, "Kebutuhan"));
    head.appendChild(button("Tambah kebutuhan", "btn btn-primary btn-small", function () {
      state.editingUseCaseId = null;
      renderTab();
    }));
    listCol.appendChild(head);

    var table = dataTable("Daftar kebutuhan", ["Kebutuhan", "Urutan", "Status", "Aksi"]);
    if (!state.usecases.length) {
      appendTableEmpty(table, "Belum ada kebutuhan.");
    } else {
      state.usecases.slice().sort(function (a, b) { return Number(a.urutan || 0) - Number(b.urutan || 0); })
        .forEach(function (item) {
          var actions = tableActions();
          actions.appendChild(button("Edit", "btn btn-ghost btn-small", function () {
            state.editingUseCaseId = item.id;
            renderTab();
          }));
          actions.appendChild(button("Hapus", "btn btn-danger btn-small", function () {
            deleteUseCase(item.id);
          }));
          var description = el("div", "admin-table-primary");
          description.appendChild(el("strong", null, item.nama || "Tanpa nama"));
          if (item.deskripsi) description.appendChild(el("span", "admin-table-secondary", item.deskripsi.slice(0, 140) + (item.deskripsi.length > 140 ? "…" : "")));
          appendTableRow(table.body, [
            description,
            item.urutan == null ? "—" : item.urutan,
            el("span", "pill" + (item.aktif === false ? " pill--muted" : " pill--acid"), item.aktif === false ? "Nonaktif" : "Aktif"),
            actions
          ]);
        });
    }
    listCol.appendChild(table.wrap);
    wrap.appendChild(listCol);

    var selected = state.usecases.filter(function (item) { return item.id === state.editingUseCaseId; })[0] || null;
    var editor = el("div", "admin-editor");
    editor.appendChild(useCaseForm(selected));
    wrap.appendChild(editor);

    return wrap;
  }

  function useCaseForm(item) {
    var form = el("form", "form-grid");
    form.setAttribute("novalidate", "");
    form.innerHTML =
      '<label class="form-field full"><span>Nama kebutuhan</span><input name="nama" type="text" required></label>' +
      '<label class="form-field full"><span>Deskripsi</span><textarea name="deskripsi" rows="4" required></textarea></label>' +
      '<label class="form-field"><span>Urutan</span><input name="urutan" type="number" value="0"></label>' +
      '<div class="form-field"><span>Status</span><label class="check"><input type="checkbox" name="aktif" checked> Tampil</label></div>' +
      '<div class="form-actions full">' +
      '<button class="btn btn-primary" type="submit">Simpan kebutuhan</button>' +
      '<button class="btn btn-ghost" type="button" data-cancel>Batal</button>' +
      '</div>';

    function setValue(name, value) {
      var node = form.elements[name];
      if (node) node.value = value == null ? "" : String(value);
    }

    setValue("nama", item && item.nama);
    setValue("deskripsi", item && item.deskripsi);
    setValue("urutan", item && item.urutan != null ? item.urutan : 0);
    form.elements.aktif.checked = !(item && item.aktif === false);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var payload = Object.fromEntries(new FormData(form).entries());
      payload.aktif = form.elements.aktif.checked;
      payload.urutan = Number(payload.urutan || 0);
      if (item && item.id) payload.id = item.id;
      api(item && item.id ? "update-usecase" : "create-usecase", payload).then(function () {
        toast("Kebutuhan disimpan.");
        state.editingUseCaseId = item && item.id ? item.id : null;
        return loadAll();
      }).then(function () {
        if (state.editingUseCaseId) renderTab();
      }).catch(showError);
    });

    form.querySelector("[data-cancel]").addEventListener("click", function () {
      state.editingUseCaseId = null;
      renderTab();
    });

    return form;
  }

  function deleteUseCase(id) {
    var item = state.usecases.filter(function (entry) { return entry.id === id; })[0];
    if (!item) return;
    if (!window.confirm("Hapus kebutuhan ini?")) return;
    api("delete-usecase", { id: id }).then(function () {
      toast("Kebutuhan dihapus.");
      state.editingUseCaseId = state.usecases.length ? state.usecases[0].id : null;
      return loadAll();
    }).then(function () {
      selectUseCase(state.editingUseCaseId);
    }).catch(showError);
  }

  function selectUseCase(id) {
    state.editingUseCaseId = id;
    renderTab();
  }



  function messagePanel() {
    var wrap = el("div");

    var head = el("div", "panel-head");
    head.appendChild(el("h3", null, "Pesan masuk"));
    head.appendChild(button("Perbarui", "btn btn-ghost btn-small", function () {
      loadAll().then(function () { toast("Pesan diperbarui."); });
    }));
    wrap.appendChild(head);
    wrap.appendChild(el("p", "panel-hint",
      "Pesan dari form kontak disimpan di sheet Pesan. Tombol ini menampilkan data terbaru; kredensial admin tetap di sheet Setelan."));

    var table = dataTable("Pesan masuk", ["Pesan", "Kontak / paket", "Waktu", "Status"]);
    if (!state.messages.length) {
      appendTableEmpty(table, "Belum ada pesan. Kirim pertanyaan melalui form kontak di halaman Kontak.");
    } else {
      state.messages.slice().reverse().forEach(function (item) {
        var message = el("div", "admin-table-primary");
        message.appendChild(el("strong", null, item.nama || "Tanpa nama"));
        if (item.pesan) message.appendChild(el("span", "admin-table-secondary", item.pesan));
        var contact = el("div", "admin-table-primary");
        contact.appendChild(el("span", null, item.telegram || "—"));
        if (item.paket) contact.appendChild(el("span", "admin-table-secondary", item.paket));
        appendTableRow(table.body, [
          message,
          contact,
          item.timestamp || "—",
          el("span", "pill pill--muted", item.status || "baru")
        ]);
      });
    }
    wrap.appendChild(table.wrap);
    return wrap;
  }



  function settingsPanel() {
    var wrap = el("div");

    wrap.appendChild(el("p", "panel-hint",
      "Semua teks situs ini disimpan ke sheet Setelan. Username/password admin juga bisa diubah di sini; simpan, lalu semua sesi admin lama akan berakhir."));

    var form = el("form", "settings-form");
    form.setAttribute("novalidate", "");

    SETTING_GROUPS.forEach(function (group) {
      var section = el("section", "settings-group");
      section.appendChild(el("h3", null, group.title));
      if (group.hint) section.appendChild(el("p", "panel-hint", group.hint));
      var grid = el("div", "form-grid");
      group.fields.forEach(function (field) {
        var input = el(field.type === "textarea" ? "textarea" : "input");
        input.name = field.key;
        input.id = "setting-" + field.key;
        if (field.type === "password") input.type = "password";
        if (field.type === "textarea") input.rows = 4;
        if (field.key.indexOf("_json") !== -1) input.classList.add("json-field");
        input.value = state.settings[field.key] == null ? "" : String(state.settings[field.key]);

        var label = el("label", "form-field");
        label.appendChild(el("span", null, field.label));
        label.appendChild(input);
        if (field.hint) label.appendChild(el("small", "muted", field.hint));
        grid.appendChild(label);
      });
      section.appendChild(grid);
      form.appendChild(section);
    });

    var actions = el("div", "form-actions");
    var save = el("button", "btn btn-primary", "Simpan semua setelan");
    save.type = "submit";
    var status = el("span", "form-status", "");
    actions.appendChild(save);
    actions.appendChild(status);
    form.appendChild(actions);
    form.addEventListener("submit", saveSettings);

    wrap.appendChild(form);
    return wrap;
  }

  function saveSettings(event) {
    event.preventDefault();
    var form = event.target;
    var status = form.querySelector(".form-status");
    var updates = [];
    var invalidKey = null;

    form.querySelectorAll("input, textarea").forEach(function (input) {
      if (!input.name) return;
      var current = state.settings[input.name];
      var value = input.value;
      if (input.name === "admin_password" && String(current == null ? "" : current) !== String(value) && String(value).trim() === "") {
        invalidKey = input.name;
        return;
      }
      if (input.name === "admin_username" && String(value).trim() === "" && String(current == null ? "" : current) !== "") {
        invalidKey = input.name;
        return;
      }
      if (String(current == null ? "" : current) !== String(value)) {
        if (input.name.indexOf("_json") !== -1) {
          try {
            JSON.parse(value);
          } catch (err) {
            invalidKey = input.name;
            return;
          }
        }
        updates.push({ key: input.name, value: value });
      }
    });

    if (invalidKey) {
      if (status) {
        status.textContent = "JSON tidak valid di " + invalidKey + ". Tidak ada setelan yang disimpan.";
        status.className = "form-status is-error";
      }
      return;
    }

    if (!updates.length) {
      toast("Tidak ada perubahan setelan.");
      return;
    }

    if (status) {
      status.textContent = "Menyimpan " + updates.length + " setelan…";
      status.className = "form-status";
    }

    var chain = Promise.resolve();
    updates.forEach(function (update) {
      chain = chain.then(function () {
        return api("update-setelan", update);
      });
    });

    var passwordChanged = updates.some(function (update) {
      return update.key === "admin_password";
    });

    chain.then(function () {
      updates.forEach(function (update) {
        state.settings[update.key] = update.value;
      });
      if (status) {
        status.textContent = updates.length + " setelan disimpan.";
        status.className = "form-status is-success";
      }
      toast("Setelan disimpan.");
      if (passwordChanged) {
        state.token = null;
        sessionStorage.removeItem(TOKEN_KEY);
        showLogin();
      }
    }).catch(function (err) {
      if (status) {
        status.textContent = err && err.message ? err.message : "Gagal menyimpan setelan.";
        status.className = "form-status is-error";
      }
      showError(err);
    });
  }

  function showError(error) {
    var message = error && error.message ? error.message : "Terjadi galat.";
    toast(message);
  }

  byId("login-form").addEventListener("submit", doLogin);
  byId("logout-btn").addEventListener("click", logout);
  byId("admin-refresh-btn").addEventListener("click", function () {
    loadAll({ manual: true });
  });
  initAdminSidebar();

  if (state.token) {
    showPanel();
  } else {
    showLogin();
  }

  window.__rizzAdminReady = true;
})();
