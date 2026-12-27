(function () {
  "use strict";

  var CONFIG = window.RIZZ_CELL_CONFIG || {};
  var PAGE = document.body.getAttribute("data-page") || "home";

  function byId(id) {
    return document.getElementById(id);
  }

  function showSection(sectionId) {
    document.querySelectorAll(".admin-list-item").forEach(function (el) {
      el.style.display = "none";
    });
    document.getElementById(sectionId).style.display = "block";
  }

  function loadPaket() {
    showSection("paket-list");
    // Fetch packages from API
    var url = String(CONFIG.APPS_SCRIPT_URL || "").trim();
    if (!url) {
      alert("APPS_SCRIPT_URL belum diisi di config.js");
      return;
    }

    fetch(url + "?action=list-paket", {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({})
    }).then(function (response) {
      return response.json().catch(function () { return {}; });
    }).then(function (json) {
      if (!json.ok) {
        alert("Gagal muat paket: " + (json && json.error));
        return;
      }
      renderPaketList(json.data || []);
    }).catch(function (error) {
      alert("Error: " + error.message);
    });
  }

  function renderPaketList(packages) {
    var wrap = byId("paket-list");
    if (!wrap) return;

    var list = packages.sort(function (a, b) {
      return Number(a.urutan || 0) - Number(b.urutan || 0);
    });

    if (!list.length) {
      wrap.innerHTML = '<p class="empty-state">Belum ada paket. Gunakan panel utama untuk menambahpaket.</p>';
      return;
    }

    var table = document.createElement("table");
    table.className = "data-table";

    var thead = document.createElement("thead");
    var headerRow = document.createElement("tr");
    ["Nama", "Harga", "Fitur", "Status"].forEach(function (h) {
      var th = document.createElement("th");
      th.textContent = h;
      headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    table.appendChild(thead);

    var tbody = document.createElement("tbody");
    list.forEach(function (item, index) {
      var tr = document.createElement("tr");

      var tdNama = document.createElement("td");
      tdNama.textContent = item.nama || "-";
      tr.appendChild(tdNama);

      var tdHarga = document.createElement("td");
      tdHarga.textContent = item.harga ? "Rp " + item.harga.toLocaleString("id-ID") : "-";
      tr.appendChild(tdHarga);

      var tdFitur = document.createElement("td");
      var fitur = item.fitur || [];
      if (Array.isArray(fitur)) {
        tdFitur.textContent = fitur.slice(0, 3).join(" | ") || "-";
      } else {
        tdFitur.textContent = fitur || "-";
      }
      tr.appendChild(tdFitur);

      var tdStatus = document.createElement("td");
      var statusText = item.aktif ? "Aktif" : "Nonaktif";
      tdStatus.textContent = statusText;
      tr.appendChild(tdStatus);

      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.innerHTML = "";
    wrap.appendChild(table);
  }

  function loadSetelan() {
    showSection("setelan-list");
    // Fetch settings from API
    var url = String(CONFIG.APPS_SCRIPT_URL || "").trim();
    if (!url) {
      alert("APPS_SCRIPT_URL belum diisi di config.js");
      return;
    }

    fetch(url + "?action=site", {
      method: "GET",
      headers: { Accept: "application/json" }
    }).then(function (response) {
      return response.json().catch(function () { return {}; });
    }).then(function (json) {
      if (!json.ok) {
        alert("Gagal muat setelan: " + (json && json.error));
        return;
      }
      renderSetelan(json.data || {});
    }).catch(function (error) {
      alert("Error: " + error.message);
    });
  }

  function renderSetelan(setelan) {
    var wrap = byId("setelan-list");
    if (!wrap) return;

    var html = "";
    Object.keys(setelan).forEach(function (key) {
      if (key === "admin_username" || key === "admin_password") return;
      html += '<div class="settings-group">';
      html += '<strong>' + key + '</strong>';
      html += '<p>' + (setelan[key] || "-") + '</p>';
      html += '</div>';
    });
    wrap.innerHTML = html;
  }

  function refreshData() {
    try { window.localStorage.removeItem("rizz_cell_site_cache_v2"); } catch (e) {}
    try { window.sessionStorage.removeItem("rizz_cell_site_cache_v2"); } catch (e) {}
    location.reload();
  }

  // Init: show home section
  document.addEventListener("DOMContentLoaded", function () {
    showSection("paket-list");
  });
})();