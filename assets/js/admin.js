/* RIZZ CELL — admin console
   Kredensial tidak pernah ditulis di sini. Login dan semua mutasi ditangani
   Apps Script; token disimpan di sessionStorage (bukan localStorage). */

(function () {
  "use strict";

  var CONFIG = window.RIZZ_CELL_CONFIG || {};
  var TOKEN_KEY = "rizzcell_admin_token";

  var DEFAULT_SETTINGS = {
    site_name: "RIZZ CELL",
    site_tagline: "Premium VPS, harga manusiawi.",
    telegram_url: "https://t.me/seiiz_1",
    telegram_label: "Chat Telegram",
    hero_headline: "Server Anda, siap dalam hitungan menit.",
    hero_subheadline: "VPS di Montréal dengan SSD enterprise, jalur 10 Gbps, dan DDoS protection — tanpa ribet, tanpa negosiasi panjang.",
    footer_note: "Infrastruktur profesional untuk produksi, pengembangan, dan proyek personal.",
    faq_json: JSON.stringify([
      { q: "Apakah VPS aktif setelah pembayaran?", a: "Setelah pembayaran dan konfirmasi selesai, tim akan mengirim detail akses ke Telegram." },
      { q: "Metode pembayaran apa yang diterima?", a: "Transfer bank, e-wallet, dan kripto. Detail pembayaran dikirim setelah konsultasi." },
      { q: "Apakah bisa pilih datacenter lain?", a: "Paket standar menggunakan datacenter Montréal, Canada. Permintaan lain dikonsultasikan dulu." }
    ], null, 2)
  };

  var FIELDS = [
    { key: "site_name", label: "Nama situs" },
    { key: "site_tagline", label: "Tagline" },
    { key: "telegram_url", label: "URL Telegram", type: "url" },
    { key: "telegram_label", label: "Label Telegram" },
    { key: "hero_headline", label: "Headline hero" },
    { key: "hero_subheadline", label: "Subheadline hero", type: "textarea", rows: 3 },
    { key: "footer_note", label: "Catatan footer", type: "textarea", rows: 2 },
    { key: "faq_json", label: "FAQ (JSON)", type: "textarea", rows: 12 }
  ];

  var state = {
    token: "",
    packages: [],
    settings: Object.assign({}, DEFAULT_SETTINGS)
  };

  var toastTimer = null;

  function byId(id) {
    return document.getElementById(id);
  }

  function toast(message) {
    var node = byId("toast");
    if (!node) {
      return;
    }
    node.textContent = message;
    node.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      node.hidden = true;
    }, 3400);
  }

  function api(action, payload) {
    var body = Object.assign({ action: action }, payload || {});
    var url = (CONFIG.APPS_SCRIPT_URL || "").trim();

    if (!url) {
      return Promise.reject(new Error("APPS_SCRIPT_URL kosong di config.js — isi URL Web App Apps Script."));
    }

    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(body),
      cache: "no-store"
    }).then(function (response) {
      return response.text().then(function (text) {
        var json;
        try {
          json = JSON.parse(text);
        } catch (error) {
          throw new Error("Respons bukan JSON (HTTP " + response.status + ")");
        }
        if (!json || json.ok !== true) {
          throw new Error((json && json.error) || "Permintaan gagal");
        }
        return json.data;
      });
    });
  }

  function getSite() {
    var url = (CONFIG.APPS_SCRIPT_URL || "").trim();
    if (!url) {
      return Promise.reject(new Error("APPS_SCRIPT_URL kosong di config.js — isi URL Web App Apps Script."));
    }

    return fetch(url + "?action=site", {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store"
    }).then(function (response) {
      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }
      return response.json();
    }).then(function (json) {
      if (!json || json.ok !== true) {
        throw new Error((json && json.error) || "Respons tidak valid");
      }
      return json.data || {};
    });
  }

  function showLogin(message) {
    byId("login-view").hidden = false;
    byId("admin-view").hidden = true;
    byId("admin-status").textContent = "Belum masuk";
    byId("session-state").textContent = "Belum ada";
    window.scrollTo({ top: 0, behavior: "instant" });

    var error = byId("login-error");
    if (message) {
      error.textContent = message;
      error.hidden = false;
    } else {
      error.hidden = true;
      error.textContent = "";
    }

    window.setTimeout(function () {
      var username = byId("username");
      if (username && document.activeElement !== username) {
        username.focus({ preventScroll: true });
      }
      window.scrollTo({ top: 0, behavior: "instant" });
    }, 0);
  }

  function showPanel() {
    byId("login-view").hidden = true;
    byId("admin-view").hidden = false;
    byId("admin-status").textContent = "Session aktif";
    byId("session-state").textContent = "Terhubung";
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function logout() {
    sessionStorage.removeItem(TOKEN_KEY);
    state.token = "";
    state.packages = [];
    state.settings = Object.assign({}, DEFAULT_SETTINGS);
    byId("login-form").reset();
    showLogin();
  }

  function setLoginLoading(loading) {
    var button = byId("login-submit");
    button.disabled = loading;
    button.textContent = loading ? "Memeriksa…" : "Masuk";
  }

  function showLoginError(message) {
    var error = byId("login-error");
    error.textContent = message;
    error.hidden = false;
  }

  function renderPackages() {
    var wrap = byId("paket-list");
    wrap.replaceChildren();

    if (!state.packages.length) {
      var empty = document.createElement("p");
      empty.className = "panel-hint";
      empty.textContent = "Belum ada data paket. Perbarui atau cek koneksi sheet.";
      wrap.appendChild(empty);
      return;
    }

    var list = state.packages.slice().sort(function (a, b) {
      return Number(a.urutan || 0) - Number(b.urutan || 0);
    });

    list.forEach(function (item, index) {
      wrap.appendChild(buildPackageForm(item, index));
    });
  }

  function buildPackageForm(item, index) {
    var form = document.createElement("form");
    form.className = "admin-paket";
    form.setAttribute("data-reveal", "");
    form.style.setProperty("--reveal-delay", (index * 60) + "ms");

    var head = document.createElement("div");
    head.className = "ap-head";

    var id = document.createElement("span");
    id.className = "ap-id";
    id.textContent = "#" + item.id;
    head.appendChild(id);

    var switchLabel = document.createElement("label");
    switchLabel.className = "switch";
    var checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.name = "aktif";
    checkbox.checked = item.aktif !== false;
    var switchText = document.createElement("span");
    switchText.textContent = "Aktif";
    switchLabel.appendChild(checkbox);
    switchLabel.appendChild(switchText);
    head.appendChild(switchLabel);
    form.appendChild(head);

    var grid = document.createElement("div");
    grid.className = "ap-grid";

    grid.appendChild(field("Nama", "text", "nama", item.nama, "required"));
    grid.appendChild(field("Harga (IDR, tanpa Rp)", "text", "harga", item.harga, "required"));
    grid.appendChild(field("Badge", "text", "badge", item.badge, ""));
    grid.appendChild(field("Urutan", "number", "urutan", item.urutan, "required", { min: "1", step: "1" }));

    form.appendChild(grid);

    var fiturField = document.createElement("label");
    fiturField.className = "form-field";
    var fiturLabel = document.createElement("span");
    fiturLabel.textContent = "Fitur (pisahkan dengan |)";
    var fitur = document.createElement("textarea");
    fitur.name = "fitur";
    fitur.rows = 9;
    fitur.required = true;
    fitur.value = Array.isArray(item.fitur) ? item.fitur.join("|") : String(item.fitur || "");
    fiturField.appendChild(fiturLabel);
    fiturField.appendChild(fitur);
    form.appendChild(fiturField);

    var actions = document.createElement("div");
    actions.className = "ap-actions";

    var save = document.createElement("button");
    save.type = "submit";
    save.className = "btn btn-primary btn-small";
    save.textContent = "Simpan paket";

    var saved = document.createElement("span");
    saved.className = "ap-saved";
    saved.setAttribute("role", "status");
    saved.setAttribute("aria-live", "polite");

    actions.appendChild(save);
    actions.appendChild(saved);
    form.appendChild(actions);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var button = save;
      var status = saved;

      button.disabled = true;
      status.textContent = "Menyimpan...";

      var payload = {
        token: state.token,
        id: item.id,
        nama: form.elements.nama.value.trim(),
        harga: form.elements.harga.value.trim(),
        badge: form.elements.badge.value.trim(),
        fitur: form.elements.fitur.value.trim(),
        urutan: Number(form.elements.urutan.value) || 0,
        aktif: form.elements.aktif.checked
      };

      api("update-paket", payload).then(function () {
        item.nama = payload.nama;
        item.harga = payload.harga;
        item.badge = payload.badge;
        item.fitur = payload.fitur;
        item.urutan = payload.urutan;
        item.aktif = payload.aktif;
        status.textContent = "Tersimpan";
        toast("Paket diperbarui");
      }).catch(function (error) {
        status.textContent = "";
        toast(error.message || "Gagal menyimpan paket");
      }).finally(function () {
        button.disabled = false;
      });
    });

    checkbox.addEventListener("change", function () {
      var next = checkbox.checked;
      var original = item.aktif !== false;

      api("toggle-paket", {
        token: state.token,
        id: item.id,
        aktif: next
      }).then(function () {
        item.aktif = next;
        toast(next ? "Paket diaktifkan" : "Paket dinonaktifkan");
      }).catch(function (error) {
        checkbox.checked = original;
        toast(error.message || "Gagal mengubah status paket");
      });
    });

    return form;
  }

  function field(labelText, type, name, value, required, attrs) {
    var wrap = document.createElement("label");
    wrap.className = "form-field";

    var span = document.createElement("span");
    span.textContent = labelText;
    wrap.appendChild(span);

    var input = document.createElement("input");
    input.type = type;
    input.name = name;
    input.value = value == null ? "" : String(value);
    if (required) {
      input.required = true;
    }
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        input.setAttribute(key, attrs[key]);
      });
    }

    wrap.appendChild(input);
    return wrap;
  }

  function renderSettings() {
    var wrap = byId("setelan-form-fields");
    wrap.replaceChildren();

    FIELDS.forEach(function (field) {
      var isTextarea = field.type === "textarea" || field.key === "faq_json";
      var row = document.createElement("label");
      row.className = "form-field" + (isTextarea ? " full" : "");

      var label = document.createElement("span");
      label.textContent = field.label;
      row.appendChild(label);

      var input;
      if (isTextarea) {
        input = document.createElement("textarea");
        input.rows = field.rows || (field.key === "faq_json" ? 12 : 3);
      } else {
        input = document.createElement("input");
        input.type = field.type || "text";
      }
      input.name = field.key;
      input.value = settingValue(field.key);
      if (field.key === "faq_json") {
        input.spellcheck = false;
      }

      row.appendChild(input);
      wrap.appendChild(row);
    });
  }

  function settingValue(key) {
    if (key === "faq_json") {
      var raw = state.settings[key];
      if (!raw) {
        return DEFAULT_SETTINGS.faq_json;
      }
      try {
        return JSON.stringify(JSON.parse(raw), null, 2);
      } catch (error) {
        return raw;
      }
    }
    return state.settings[key] || DEFAULT_SETTINGS[key] || "";
  }

  function readSettings() {
    var values = {};
    var container = byId("setelan-form-fields");

    FIELDS.forEach(function (field) {
      var input = container.querySelector('[name="' + field.key + '"]');
      values[field.key] = String(input ? input.value : "").trim();
    });

    var parsed;
    try {
      parsed = JSON.parse(values.faq_json);
    } catch (error) {
      throw new Error("faq_json bukan JSON valid.");
    }

    if (!Array.isArray(parsed)) {
      throw new Error("faq_json harus berupa array JSON.");
    }

    parsed.forEach(function (item, index) {
      if (!item || typeof item.q !== "string" || typeof item.a !== "string") {
        throw new Error("Item FAQ ke-" + (index + 1) + " harus memuat string q dan a.");
      }
    });

    return values;
  }

  function loadPackages() {
    return api("list-paket", { token: state.token }).then(function (data) {
      state.packages = data && Array.isArray(data.paket) ? data.paket : [];
      renderPackages();
    });
  }

  function loadSettings() {
    return getSite().then(function (data) {
      state.settings = Object.assign({}, DEFAULT_SETTINGS, data.setelan || {});
      renderSettings();
    });
  }

  function loadAll() {
    return Promise.all([loadPackages(), loadSettings()]);
  }

  function switchTab(name) {
    var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
    tabs.forEach(function (tab) {
      var active = tab.dataset.tab === name;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });

    ["paket", "setelan"].forEach(function (panel) {
      byId("tab-" + panel).hidden = panel !== name;
    });
  }

  function bindEvents() {
    byId("login-form").addEventListener("submit", function (event) {
      event.preventDefault();
      var username = byId("username").value.trim();
      var password = byId("password").value;

      byId("login-error").hidden = true;

      if (!username || !password) {
        showLoginError("Isi username dan password.");
        return;
      }

      setLoginLoading(true);

      api("login", { username: username, password: password }).then(function (data) {
        if (!data || !data.token) {
          throw new Error("Respons login tidak valid.");
        }
        state.token = data.token;
        sessionStorage.setItem(TOKEN_KEY, data.token);
        byId("password").value = "";
        return loadAll().then(showPanel);
      }).catch(function (error) {
        showLoginError(error.message || "Login gagal.");
      }).finally(function () {
        setLoginLoading(false);
      });
    });

    byId("logout-btn").addEventListener("click", logout);
    byId("refresh-paket").addEventListener("click", function () {
      loadPackages().then(function () {
        toast("Data paket diperbarui");
      }).catch(function (error) {
        toast(error.message || "Gagal memuat paket");
      });
    });

    byId("refresh-setelan").addEventListener("click", function () {
      loadSettings().then(function () {
        toast("Data setelan diperbarui");
      }).catch(function (error) {
        toast(error.message || "Gagal memuat setelan");
      });
    });

    byId("setelan-form").addEventListener("submit", function (event) {
      event.preventDefault();
      var status = byId("setelan-status");
      var button = byId("save-setelan");

      var values;
      try {
        values = readSettings();
      } catch (error) {
        status.textContent = "";
        toast(error.message || "Setelan tidak valid");
        return;
      }

      var keys = FIELDS.map(function (field) {
        return field.key;
      }).filter(function (key) {
        return values[key] !== String(state.settings[key] || DEFAULT_SETTINGS[key] || "").trim();
      });

      if (!keys.length) {
        status.textContent = "Tidak ada perubahan";
        return;
      }

      button.disabled = true;
      status.textContent = "Menyimpan...";

      var chain = Promise.resolve();
      keys.forEach(function (key) {
        chain = chain.then(function () {
          status.textContent = "Menyimpan " + key + "...";
          return api("update-setelan", {
            token: state.token,
            key: key,
            value: values[key]
          }).then(function () {
            state.settings[key] = values[key];
          });
        });
      });

      chain.then(function () {
        status.textContent = "Tersimpan";
        toast("Setelan diperbarui");
      }).catch(function (error) {
        status.textContent = "";
        toast(error.message || "Gagal menyimpan setelan");
      }).finally(function () {
        button.disabled = false;
      });
    });

    document.querySelectorAll(".tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        switchTab(tab.dataset.tab);
      });
    });
  }

  function bootstrap() {
    var token = sessionStorage.getItem(TOKEN_KEY);
    if (!token) {
      showLogin();
      return;
    }

    state.token = token;

    loadAll().then(function () {
      showPanel();
    }).catch(function (error) {
      sessionStorage.removeItem(TOKEN_KEY);
      state.token = "";
      showLogin("Sesi berakhir atau data tidak bisa dimuat: " + error.message);
    });
  }

  bindEvents();
  bootstrap();
})();
