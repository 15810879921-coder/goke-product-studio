/* ==========================================================================
   GOKE AGRI · Authorized Dealer Portal Engine (5 Languages)
   Features: Pre-issued Account Login Wall, Profile Completion, Dual Pricing
   (Factory MSRP vs Dealer Net), Multi-Currency, 5-Lang A4 PDF Quote Builder,
   Quote History, CSV Export & Admin Account Provisioning Prototype.
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_ACCOUNTS = "goke_v2_dealer_accounts_v1";
  const STORAGE_SESSION = "goke_v2_dealer_session_v1";
  const STORAGE_QUOTES = "goke_v2_dealer_quotes_v1";

  // 汇率换算基准（相对 USD，演示参考）
  const RATES = {
    USD: { symbol: "$", rate: 1.0, label: "USD ($)" },
    CNY: { symbol: "¥", rate: 7.2, label: "CNY (¥)" },
    EUR: { symbol: "€", rate: 0.92, label: "EUR (€)" },
    RUB: { symbol: "₽", rate: 92.0, label: "RUB (₽)" },
  };

  // 第 1 期演示内置 4 组预开账号（生产环境切换至 backend-dealer-api/app.py 服务端校验）
  const DEFAULT_ACCOUNTS = [
    {
      username: "dealer-demo",
      passCode: "goke2026",
      role: "dealer",
      tier: "Tier-B",
      extraDisc: 0,
      region: "China / Global Demo",
      currency: "CNY",
      company: "",
      country: "China",
      taxId: "",
      contact: "",
      phone: "",
      email: "",
      port: "Qingdao / Tianjin",
      address: "",
      status: "active",
      profileDone: false,
    },
    {
      username: "eu-dealer",
      passCode: "Goke@2026",
      role: "dealer",
      tier: "Tier-A",
      extraDisc: 5,
      region: "Europe (DE / FR)",
      currency: "EUR",
      company: "EuroAgri Technik GmbH",
      country: "Germany",
      taxId: "DE319482011",
      contact: "Lukas Weber",
      phone: "+49 511 8904210",
      email: "sales@euroagri-demo.de",
      port: "CIF Hamburg",
      address: "Industriestraße 42, 30165 Hannover, Germany",
      status: "active",
      profileDone: true,
    },
    {
      username: "ru-dealer",
      passCode: "Goke@2026",
      role: "dealer",
      tier: "Tier-B",
      extraDisc: 2,
      region: "Russia / CIS",
      currency: "RUB",
      company: "ООО «АгроТех Импорт»",
      country: "Russia",
      taxId: "ИНН 7708421950",
      contact: "Алексей Смирнов",
      phone: "+7 (495) 641-22-90",
      email: "import@agrotech-demo.ru",
      port: "CIF Novorossiysk / Vladivostok",
      address: "Москва, Варшавское шоссе, д. 118",
      status: "active",
      profileDone: true,
    },
    {
      username: "goke-admin",
      passCode: "Admin@2026",
      role: "admin",
      tier: "HQ-Admin",
      extraDisc: 0,
      region: "Beijing HQ",
      currency: "USD",
      company: "Beijing Goke Agriculture Machinery Co., Ltd.",
      country: "China",
      taxId: "91110113677400000X",
      contact: "GOKE Channel Ops",
      phone: "+86 10 56299299",
      email: "info@gokeagri.com",
      port: "FOB Qingdao",
      address: "Building 28, Max Teda Technology Park, Shunyi, Beijing",
      status: "active",
      profileDone: true,
    },
  ];

  const QUOTE_I18N = {
    cn: { docTitle: "正式商业报价单", no: "报价单号", date: "报价日期", valid: "有效期", incoterm: "贸易术语", from: "报价方（授权经销商）", to: "致客户", colItem: "序号", colImg: "设备图", colModel: "品名与型号", colQty: "数量", colUnit: "单价", colTotal: "小计", sub: "设备小计", freight: "运费及保险", tax: "税费", grand: "报价总额", lead: "预计交期", pay: "付款条款", note: "备注说明", sign: "授权签章", footer: "本报价单由国科农牧（GROUP GOKE）授权经销商系统生成 · www.gokeagri.com" },
    en: { docTitle: "COMMERCIAL QUOTATION", no: "Quote No.", date: "Date", valid: "Validity", incoterm: "Incoterm", from: "Issued By (Authorized Dealer)", to: "Prepared For", colItem: "#", colImg: "Photo", colModel: "Description & Model", colQty: "Qty", colUnit: "Unit Price", colTotal: "Amount", sub: "Subtotal", freight: "Freight & Insurance", tax: "Tax / VAT", grand: "TOTAL AMOUNT", lead: "Lead Time", pay: "Payment Terms", note: "Remarks", sign: "Authorized Signature", footer: "Generated via GROUP GOKE Authorized Dealer Portal · www.gokeagri.com" },
    fr: { docTitle: "DEVIS COMMERCIAL", no: "N° de devis", date: "Date", valid: "Validité", incoterm: "Incoterm", from: "Émis par (Distributeur Agréé)", to: "Destinataire", colItem: "N°", colImg: "Visuel", colModel: "Désignation & Modèle", colQty: "Qté", colUnit: "Prix Unit.", colTotal: "Montant", sub: "Sous-total", freight: "Fret & Assurance", tax: "TVA / Taxes", grand: "TOTAL TTC / NET", lead: "Délai de livraison", pay: "Conditions de paiement", note: "Remarques", sign: "Cachet & Signature", footer: "Édité via le Portail Distributeurs Agréés GROUP GOKE · www.gokeagri.com" },
    de: { docTitle: "ANGEBOT / QUOTATION", no: "Angebots-Nr.", date: "Datum", valid: "Gültigkeit", incoterm: "Incoterm", from: "Aussteller (Vertragshändler)", to: "Angebot für", colItem: "Pos.", colImg: "Bild", colModel: "Bezeichnung & Modell", colQty: "Menge", colUnit: "Einzelpreis", colTotal: "Gesamt", sub: "Zwischensumme", freight: "Fracht & Versicherung", tax: "MwSt. / Steuer", grand: "GESAMTBETRAG", lead: "Lieferzeit", pay: "Zahlungsbedingungen", note: "Hinweise", sign: "Rechtsverbindliche Unterschrift", footer: "Erstellt über das autorisierte GROUP GOKE Händlerportal · www.gokeagri.com" },
    ru: { docTitle: "КОММЕРЧЕСКОЕ ПРЕДЛОЖЕНИЕ", no: "Номер КП", date: "Дата", valid: "Действительно", incoterm: "Условия поставки", from: "Поставщик (Официальный дилер)", to: "Покупатель", colItem: "№", colImg: "Фото", colModel: "Наименование и модель", colQty: "Кол-во", colUnit: "Цена за ед.", colTotal: "Сумма", sub: "Итого по оборудованию", freight: "Доставка и страховка", tax: "НДС / Налог", grand: "ИТОГО К ОПЛАТЕ", lead: "Срок поставки", pay: "Условия оплаты", note: "Примечания", sign: "Подпись и печать", footer: "Сформировано на портале официальных дилеров GROUP GOKE · www.gokeagri.com" },
  };

  function loadAccounts() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_ACCOUNTS) || "null");
      if (Array.isArray(saved) && saved.length) return saved;
    } catch (e) {}
    localStorage.setItem(STORAGE_ACCOUNTS, JSON.stringify(DEFAULT_ACCOUNTS));
    return JSON.parse(JSON.stringify(DEFAULT_ACCOUNTS));
  }

  function saveAccounts(list) {
    localStorage.setItem(STORAGE_ACCOUNTS, JSON.stringify(list));
  }

  function loadQuotes() {
    try { return JSON.parse(localStorage.getItem(STORAGE_QUOTES) || "[]"); } catch (e) { return []; }
  }

  function saveQuotes(list) {
    localStorage.setItem(STORAGE_QUOTES, JSON.stringify(list));
  }

  function fmtMoney(usdVal, cur) {
    const r = RATES[cur] || RATES.USD;
    const v = Math.round(usdVal * r.rate);
    return r.symbol + v.toLocaleString("en-US");
  }

  function escHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function initDealerPortal() {
    const root = document.querySelector("[data-dealer-app]");
    if (!root) return;

    const lang = root.dataset.lang || "cn";
    const isCn = lang === "cn";
    const dataUrl = root.dataset.catalogUrl;
    const prefix = root.dataset.prefix || "../";
    const T = JSON.parse(root.dataset.i18n || "{}");

    let catalog = [];
    let accounts = loadAccounts();
    let currentUser = null;
    let currency = "USD";
    let activeTab = "catalog";
    let quoteCart = []; // {slug, qty, customUnitUsd}
    let catFilter = "all";
    let searchQuery = "";

    const gateEl = document.getElementById("dealer-gate");
    const wsEl = document.getElementById("dealer-workspace");
    const loginForm = document.getElementById("dealer-login-form");
    const loginErr = document.getElementById("dealer-login-err");

    // 快捷演示账号填充
    document.querySelectorAll("[data-fill-acc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [u, p] = btn.dataset.fillAcc.split("|");
        document.getElementById("inp-user").value = u;
        document.getElementById("inp-pass").value = p;
        if (loginErr) loginErr.textContent = "";
      });
    });

    function restoreSession() {
      const uname = localStorage.getItem(STORAGE_SESSION);
      if (!uname) return;
      accounts = loadAccounts();
      const found = accounts.find((a) => a.username === uname && a.status === "active");
      if (found) {
        currentUser = found;
        currency = found.currency || (isCn ? "CNY" : "USD");
        enterWorkspace();
      }
    }

    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const u = (document.getElementById("inp-user").value || "").trim();
        const p = document.getElementById("inp-pass").value || "";
        accounts = loadAccounts();
        const acc = accounts.find((a) => a.username === u && a.passCode === p);
        if (!acc) {
          loginErr.textContent = T.errInvalid || "Invalid username or password.";
          return;
        }
        if (acc.status !== "active") {
          loginErr.textContent = T.errDisabled || "Account disabled by GOKE HQ.";
          return;
        }
        currentUser = acc;
        currency = acc.currency || "USD";
        localStorage.setItem(STORAGE_SESSION, acc.username);
        // 若首次登录尚未补全档案，自动弹出提醒但允许自由浏览
        activeTab = acc.profileDone ? "catalog" : "profile";
        enterWorkspace();
      });
    }

    async function ensureCatalogLoaded() {
      if (catalog.length) return;
      const resp = await fetch(dataUrl);
      catalog = await resp.json();
    }

    function effectiveDealerUsd(item) {
      const disc = currentUser ? Number(currentUser.extraDisc || 0) : 0;
      return Math.round(item.dealerUsd * (1 - disc / 100));
    }

    async function enterWorkspace() {
      gateEl.style.display = "none";
      wsEl.style.display = "block";
      await ensureCatalogLoaded();
      renderWorkspace();
    }

    function logout() {
      localStorage.removeItem(STORAGE_SESSION);
      currentUser = null;
      quoteCart = [];
      wsEl.style.display = "none";
      gateEl.style.display = "flex";
    }

    function renderWorkspace() {
      const topName = currentUser.company || currentUser.username;
      const tierInfo = `${currentUser.tier}${currentUser.extraDisc > 0 ? ` (-${currentUser.extraDisc}%)` : ""}`;
      const badgeProf = currentUser.profileDone
        ? `<span class="meta-chip" style="background:rgba(166,212,72,0.18);color:var(--goke-green-bright);">${escHtml(T.profOk)}</span>`
        : `<span class="meta-chip" style="background:#fff0c2;color:#6c4400;">${escHtml(T.profTodo)}</span>`;

      const curOpts = Object.keys(RATES).map((k) => `<option value="${k}" ${k === currency ? "selected" : ""}>${RATES[k].label}</option>`).join("");
      const isAdmin = currentUser.role === "admin";

      wsEl.innerHTML = `
      <div class="container">
        <div class="dealer-notice">
          <span>${escHtml(T.demoBanner)}</span>
          <a href="${prefix}roadmap.html" target="_blank" style="font-weight:700;text-decoration:underline;">${escHtml(T.viewArch)}</a>
        </div>

        <div class="dealer-topbar">
          <div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px;">
              <strong style="font-size:20px;">${escHtml(topName)}</strong>
              <span class="meta-chip" style="background:rgba(255,255,255,0.12);color:#fff;font-family:var(--font-mono);">${escHtml(tierInfo)}</span>
              ${badgeProf}
            </div>
            <div style="font-size:13px;color:var(--canopy-tint);">
              ${escHtml(T.accLabel)}: <code style="color:#fff;">${escHtml(currentUser.username)}</code> · ${escHtml(currentUser.region || currentUser.country || "Global")}
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <select id="sel-currency" class="form-control" style="width:auto;background:var(--canopy-800);color:#fff;border-color:rgba(255,255,255,0.22);">${curOpts}</select>
            <button type="button" id="btn-logout" class="btn btn-outline-light btn-sm">${escHtml(T.logout)}</button>
          </div>
        </div>

        <div class="dealer-tabs">
          <button type="button" class="cat-tab ${activeTab === "catalog" ? "active" : ""}" data-dtab="catalog">${escHtml(T.tabCatalog)} (${catalog.length})</button>
          <button type="button" class="cat-tab ${activeTab === "quote" ? "active" : ""}" data-dtab="quote">${escHtml(T.tabQuote)} (${quoteCart.reduce((s, x) => s + x.qty, 0)})</button>
          <button type="button" class="cat-tab ${activeTab === "profile" ? "active" : ""}" data-dtab="profile">${escHtml(T.tabProfile)}</button>
          <button type="button" class="cat-tab ${activeTab === "history" ? "active" : ""}" data-dtab="history">${escHtml(T.tabHistory)} (${loadQuotes().filter(q => q.owner === currentUser.username || isAdmin).length})</button>
          ${isAdmin ? `<button type="button" class="cat-tab ${activeTab === "admin" ? "active" : ""}" data-dtab="admin">${escHtml(T.tabAdmin)} (${accounts.length})</button>` : ""}
        </div>

        <div id="dealer-tab-body"></div>
      </div>`;

      document.getElementById("btn-logout").addEventListener("click", logout);
      document.getElementById("sel-currency").addEventListener("change", (e) => {
        currency = e.target.value;
        renderTabBody();
      });
      wsEl.querySelectorAll("[data-dtab]").forEach((b) => {
        b.addEventListener("click", () => {
          activeTab = b.dataset.dtab;
          renderWorkspace();
        });
      });

      renderTabBody();
    }

    function renderTabBody() {
      const box = document.getElementById("dealer-tab-body");
      if (!box) return;
      if (activeTab === "catalog") renderCatalogTab(box);
      else if (activeTab === "quote") renderQuoteTab(box);
      else if (activeTab === "profile") renderProfileTab(box);
      else if (activeTab === "history") renderHistoryTab(box);
      else if (activeTab === "admin") renderAdminTab(box);
    }

    function renderCatalogTab(box) {
      const cats = [
        ["all", T.allCats],
        ["robots", T.cats.robots], ["tmr", T.cats.tmr], ["smart", T.cats.smart],
        ["barn", T.cats.barn], ["env", T.cats.env], ["planning", T.cats.planning], ["accessories", T.cats.accessories],
      ];
      const q = searchQuery.trim().toLowerCase();
      const filtered = catalog.filter((it) => {
        if (catFilter !== "all" && it.cat !== catFilter) return false;
        if (q && !(it.search || "").toLowerCase().includes(q)) return false;
        return true;
      });

      const rows = filtered.map((it) => {
        const net = effectiveDealerUsd(it);
        const msrp = it.msrpUsd;
        const margin = msrp > 0 ? Math.round((1 - net / msrp) * 100) : 0;
        const inCart = quoteCart.find((c) => c.slug === it.slug);
        const name = (it.titles && it.titles[lang]) || it.titles.en;
        return `<tr>
          <td>${it.thumb ? `<img class="price-thumb" src="${prefix}${it.thumb}" alt="" loading="lazy">` : "-"}</td>
          <td style="font-family:var(--font-mono);font-size:12px;">${escHtml(it.code)}</td>
          <td>
            <a href="products/${it.slug}.html" target="_blank" style="font-weight:650;color:var(--ink-900);">${escHtml(name)}</a>
            <div style="font-size:12px;color:var(--ink-400);">${escHtml(it.model || T.cats[it.cat] || it.cat)}</div>
          </td>
          <td class="price-msrp">${fmtMoney(msrp, currency)}</td>
          <td class="price-net">${fmtMoney(net, currency)}</td>
          <td><span class="price-margin">${margin}%</span></td>
          <td style="font-family:var(--font-mono);font-size:12px;">${it.leadDays}d</td>
          <td>
            <button type="button" class="btn ${inCart ? "btn-primary" : "btn-dark"} btn-sm" data-add-quote="${it.slug}">
              ${inCart ? `${escHtml(T.added)} (${inCart.qty})` : escHtml(T.addQuote)}
            </button>
          </td>
        </tr>`;
      }).join("");

      box.innerHTML = `<div class="dealer-panel">
        <div class="toolbar-top" style="margin-bottom:14px;">
          <input type="search" id="dl-search" class="form-control" style="max-width:420px;" placeholder="${escHtml(T.searchPh)}" value="${escHtml(searchQuery)}">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <span class="result-counter">${filtered.length} / ${catalog.length}</span>
            <button type="button" id="btn-export-pricelist" class="btn btn-outline btn-sm">${escHtml(T.exportCsv)}</button>
            ${quoteCart.length ? `<button type="button" id="btn-goto-quote" class="btn btn-primary btn-sm">${escHtml(T.gotoQuote)} (${quoteCart.reduce((s,x)=>s+x.qty,0)}) →</button>` : ""}
          </div>
        </div>
        <div class="cat-tabs" style="margin-bottom:18px;">
          ${cats.map(([cid, clbl]) => `<button type="button" class="cat-tab ${catFilter === cid ? "active" : ""}" data-dl-cat="${cid}">${escHtml(clbl)}</button>`).join("")}
        </div>
        <div class="spec-table-wrap">
          <table class="spec-table">
            <thead>
              <tr>
                <th style="width:68px;">${escHtml(T.thImg)}</th>
                <th style="width:92px;">SKU</th>
                <th>${escHtml(T.thProduct)}</th>
                <th>${escHtml(T.thMsrp)} (${currency})</th>
                <th>${escHtml(T.thNet)} (${currency})</th>
                <th>${escHtml(T.thMargin)}</th>
                <th>${escHtml(T.thLead)}</th>
                <th style="width:136px;">${escHtml(T.thAct)}</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>`;

      const sInp = document.getElementById("dl-search");
      sInp.addEventListener("input", (e) => { searchQuery = e.target.value; renderCatalogTab(box); document.getElementById("dl-search").focus(); });
      box.querySelectorAll("[data-dl-cat]").forEach((b) => b.addEventListener("click", () => { catFilter = b.dataset.dlCat; renderCatalogTab(box); }));
      box.querySelectorAll("[data-add-quote]").forEach((b) => {
        b.addEventListener("click", () => {
          const slug = b.dataset.addQuote;
          const it = catalog.find((x) => x.slug === slug);
          if (!it) return;
          const existing = quoteCart.find((c) => c.slug === slug);
          if (existing) existing.qty += 1;
          else quoteCart.push({ slug, qty: 1, customUnitUsd: it.msrpUsd });
          renderWorkspace();
        });
      });
      const goBtn = document.getElementById("btn-goto-quote");
      if (goBtn) goBtn.addEventListener("click", () => { activeTab = "quote"; renderWorkspace(); });
      document.getElementById("btn-export-pricelist").addEventListener("click", () => {
        const rate = RATES[currency].rate;
        const lines = [["SKU", "Model", "Name", `Factory_MSRP_${currency}`, `Dealer_Net_${currency}`, "Margin_Pct", "Lead_Days"].join(",")];
        filtered.forEach((it) => {
          const net = Math.round(effectiveDealerUsd(it) * rate);
          const msrp = Math.round(it.msrpUsd * rate);
          const nm = ((it.titles && it.titles[lang]) || it.titles.en).replace(/"/g, '""');
          lines.push([it.code, `"${it.model}"`, `"${nm}"`, msrp, net, `${Math.round((1 - net / Math.max(1, msrp)) * 100)}%`, it.leadDays].join(","));
        });
        downloadBlob("\uFEFF" + lines.join("\n"), `GOKE_Dealer_PriceList_${currency}.csv`, "text/csv;charset=utf-8");
      });
    }

    function renderQuoteTab(box) {
      if (!quoteCart.length) {
        box.innerHTML = `<div class="dealer-panel" style="text-align:center;padding:56px 24px;">
          <h3 style="margin:0 0 10px;">${escHtml(T.emptyQuote)}</h3>
          <p style="color:var(--ink-500);margin:0 0 20px;">${escHtml(T.emptyQuoteSub)}</p>
          <button type="button" class="btn btn-dark" id="btn-back-cat">${escHtml(T.tabCatalog)}</button>
        </div>`;
        document.getElementById("btn-back-cat").addEventListener("click", () => { activeTab = "catalog"; renderWorkspace(); });
        return;
      }

      const r = RATES[currency].rate;
      const dealerCostUsd = quoteCart.reduce((s, c) => {
        const it = catalog.find((x) => x.slug === c.slug);
        return s + (it ? effectiveDealerUsd(it) * c.qty : 0);
      }, 0);
      const custSubUsd = quoteCart.reduce((s, c) => s + c.customUnitUsd * c.qty, 0);
      const profitUsd = custSubUsd - dealerCostUsd;
      const profitPct = custSubUsd > 0 ? ((profitUsd / custSubUsd) * 100).toFixed(1) : "0.0";

      const rows = quoteCart.map((c, idx) => {
        const it = catalog.find((x) => x.slug === c.slug);
        if (!it) return "";
        const net = effectiveDealerUsd(it);
        const nm = (it.titles && it.titles[lang]) || it.titles.en;
        return `<tr>
          <td>${idx + 1}</td>
          <td>${it.thumb ? `<img class="price-thumb" src="${prefix}${it.thumb}" alt="">` : "-"}</td>
          <td><strong>${escHtml(nm)}</strong><div style="font-size:12px;font-family:var(--font-mono);color:var(--ink-400);">${escHtml(it.code)} ${escHtml(it.model)}</div></td>
          <td class="price-net">${fmtMoney(net, currency)}</td>
          <td><input type="number" min="1" class="form-control" style="width:82px;padding:6px 8px;" data-q-qty="${idx}" value="${c.qty}"></td>
          <td><input type="number" min="0" class="form-control" style="width:130px;padding:6px 8px;font-family:var(--font-mono);" data-q-price="${idx}" value="${Math.round(c.customUnitUsd * r)}"></td>
          <td class="price-net">${fmtMoney(c.customUnitUsd * c.qty, currency)}</td>
          <td><button type="button" class="btn btn-outline btn-sm" data-q-del="${idx}">×</button></td>
        </tr>`;
      }).join("");

      box.innerHTML = `<div class="dealer-panel">
        <div class="quote-kpi-row">
          <div class="quote-kpi">
            <strong>${fmtMoney(dealerCostUsd, currency)}</strong>
            <span>${escHtml(T.kpiCost)}</span>
          </div>
          <div class="quote-kpi">
            <strong>${fmtMoney(custSubUsd, currency)}</strong>
            <span>${escHtml(T.kpiCust)}</span>
          </div>
          <div class="quote-kpi" style="background:var(--goke-green-soft);border-color:var(--goke-green);">
            <strong>${fmtMoney(profitUsd, currency)} (${profitPct}%)</strong>
            <span>${escHtml(T.kpiProfit)}</span>
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:16px;">
          <span style="font-size:13px;font-weight:600;color:var(--ink-700);">${escHtml(T.quickMarkup)}:</span>
          <button type="button" class="demo-fill-btn" data-markup="msrp">${escHtml(T.useMsrp)}</button>
          <button type="button" class="demo-fill-btn" data-markup="1.15">Net +15%</button>
          <button type="button" class="demo-fill-btn" data-markup="1.25">Net +25%</button>
          <button type="button" class="demo-fill-btn" data-markup="1.35">Net +35%</button>
        </div>

        <div class="spec-table-wrap">
          <table class="spec-table">
            <thead>
              <tr>
                <th>#</th><th>${escHtml(T.thImg)}</th><th>${escHtml(T.thProduct)}</th>
                <th>${escHtml(T.thNet)}</th><th>${escHtml(T.thQty)}</th>
                <th>${escHtml(T.thCustPrice)} (${currency})</th><th>${escHtml(T.thSub)}</th><th></th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>

        <div class="form-grid-3" style="margin:20px 0;">
          <div class="form-group"><label>${escHtml(T.fCustName)}</label><input id="q-cust" class="form-control" placeholder="e.g. Alpine Dairy Co., Ltd."></div>
          <div class="form-group"><label>${escHtml(T.fCustContact)}</label><input id="q-cust-c" class="form-control" placeholder="Name / Email / Phone"></div>
          <div class="form-group"><label>${escHtml(T.fQuoteLang)}</label>
            <select id="q-lang" class="form-control">
              <option value="cn" ${lang==="cn"?"selected":""}>简体中文报价单</option>
              <option value="en" ${lang==="en"?"selected":""}>English Quotation</option>
              <option value="fr" ${lang==="fr"?"selected":""}>Devis en Français</option>
              <option value="de" ${lang==="de"?"selected":""}>Angebot auf Deutsch</option>
              <option value="ru" ${lang==="ru"?"selected":""}>КП на русском языке</option>
            </select>
          </div>
          <div class="form-group"><label>${escHtml(T.fIncoterm)}</label>
            <select id="q-inco" class="form-control">
              <option>FOB Qingdao</option><option>EXW Factory</option><option>CIF Destination Port</option><option>DDP Customer Farm</option>
            </select>
          </div>
          <div class="form-group"><label>${escHtml(T.fFreight)} (${currency})</label><input id="q-freight" type="number" min="0" value="0" class="form-control"></div>
          <div class="form-group"><label>${escHtml(T.fTax)} (%)</label><input id="q-tax" type="number" min="0" step="0.5" value="0" class="form-control"></div>
          <div class="form-group"><label>${escHtml(T.fValid)}</label><input id="q-valid" value="30 Days" class="form-control"></div>
          <div class="form-group"><label>${escHtml(T.fPay)}</label><input id="q-pay" value="30% T/T deposit, 70% before shipment" class="form-control"></div>
          <div class="form-group"><label>${escHtml(T.fNote)}</label><input id="q-note" placeholder="Optional technical notes" class="form-control"></div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <button type="button" id="btn-print-quote" class="btn btn-dark">${escHtml(T.btnPrintPdf)}</button>
          <button type="button" id="btn-save-quote" class="btn btn-primary">${escHtml(T.btnSaveQuote)}</button>
          <button type="button" id="btn-export-qcsv" class="btn btn-outline">${escHtml(T.exportCsv)}</button>
          <button type="button" id="btn-clear-q" class="btn btn-outline" style="margin-left:auto;">${escHtml(T.btnClear)}</button>
        </div>
      </div>`;

      box.querySelectorAll("[data-q-qty]").forEach((inp) => {
        inp.addEventListener("change", () => {
          quoteCart[Number(inp.dataset.qQty)].qty = Math.max(1, parseInt(inp.value || "1", 10));
          renderQuoteTab(box);
        });
      });
      box.querySelectorAll("[data-q-price]").forEach((inp) => {
        inp.addEventListener("change", () => {
          const valCur = Math.max(0, Number(inp.value || 0));
          quoteCart[Number(inp.dataset.qPrice)].customUnitUsd = valCur / r;
          renderQuoteTab(box);
        });
      });
      box.querySelectorAll("[data-q-del]").forEach((b) => {
        b.addEventListener("click", () => { quoteCart.splice(Number(b.dataset.qDel), 1); renderWorkspace(); });
      });
      box.querySelectorAll("[data-markup]").forEach((b) => {
        b.addEventListener("click", () => {
          const mk = b.dataset.markup;
          quoteCart.forEach((c) => {
            const it = catalog.find((x) => x.slug === c.slug);
            if (!it) return;
            c.customUnitUsd = mk === "msrp" ? it.msrpUsd : Math.round(effectiveDealerUsd(it) * Number(mk));
          });
          renderQuoteTab(box);
        });
      });
      document.getElementById("btn-clear-q").addEventListener("click", () => { quoteCart = []; renderWorkspace(); });

      function buildQuoteRecord() {
        const qNo = "GKQ-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-" + Math.floor(1000 + Math.random() * 9000);
        const freightCur = Number(document.getElementById("q-freight").value || 0);
        const taxPct = Number(document.getElementById("q-tax").value || 0);
        const subCur = Math.round(custSubUsd * r);
        const taxCur = Math.round((subCur + freightCur) * (taxPct / 100));
        return {
          quoteNo: qNo,
          date: new Date().toISOString().slice(0, 10),
          owner: currentUser.username,
          currency,
          quoteLang: document.getElementById("q-lang").value,
          customer: document.getElementById("q-cust").value || "Valued Customer",
          customerContact: document.getElementById("q-cust-c").value || "",
          incoterm: document.getElementById("q-inco").value,
          freightCur, taxPct, taxCur, subCur,
          grandCur: subCur + freightCur + taxCur,
          dealerCostCur: Math.round(dealerCostUsd * r),
          valid: document.getElementById("q-valid").value,
          pay: document.getElementById("q-pay").value,
          note: document.getElementById("q-note").value,
          items: JSON.parse(JSON.stringify(quoteCart)),
        };
      }

      document.getElementById("btn-save-quote").addEventListener("click", () => {
        const rec = buildQuoteRecord();
        const all = loadQuotes();
        all.unshift(rec);
        saveQuotes(all);
        alert((T.savedMsg || "Saved Quote: ") + rec.quoteNo);
        renderWorkspace();
      });

      document.getElementById("btn-print-quote").addEventListener("click", () => {
        const rec = buildQuoteRecord();
        printFormalQuote(rec);
      });

      document.getElementById("btn-export-qcsv").addEventListener("click", () => {
        const ql = document.getElementById("q-lang").value;
        const lines = [["No", "SKU", "Model", "Product", "Qty", `UnitPrice_${currency}`, `Total_${currency}`].join(",")];
        quoteCart.forEach((c, i) => {
          const it = catalog.find((x) => x.slug === c.slug);
          const up = Math.round(c.customUnitUsd * r);
          const nm = ((it.titles && it.titles[ql]) || it.titles.en).replace(/"/g, '""');
          lines.push([i + 1, it.code, `"${it.model}"`, `"${nm}"`, c.qty, up, up * c.qty].join(","));
        });
        downloadBlob("\uFEFF" + lines.join("\n"), `GOKE_Quotation_${currency}.csv`, "text/csv;charset=utf-8");
      });
    }

    function printFormalQuote(rec) {
      const ql = QUOTE_I18N[rec.quoteLang] || QUOTE_I18N.en;
      const sym = (RATES[rec.currency] || RATES.USD).symbol;
      const rate = (RATES[rec.currency] || RATES.USD).rate;
      const logoSrc = `${prefix}assets/brand/logo_${rec.quoteLang === "cn" ? "cn" : "en"}_clean.png`;

      const trs = rec.items.map((c, idx) => {
        const it = catalog.find((x) => x.slug === c.slug);
        if (!it) return "";
        const nm = (it.titles && it.titles[rec.quoteLang]) || it.titles.en;
        const up = Math.round(c.customUnitUsd * rate);
        return `<tr>
          <td>${idx + 1}</td>
          <td>${it.thumb ? `<img src="${prefix}${it.thumb}" style="width:46px;height:46px;object-fit:contain;">` : ""}</td>
          <td><strong>${escHtml(nm)}</strong><br><span style="color:#55665b;font-size:8.5pt;">${escHtml(it.code)} ${escHtml(it.model)}</span></td>
          <td>${c.qty}</td>
          <td style="font-family:var(--font-mono);">${sym}${up.toLocaleString("en-US")}</td>
          <td style="font-family:var(--font-mono);font-weight:700;">${sym}${(up * c.qty).toLocaleString("en-US")}</td>
        </tr>`;
      }).join("");

      let sheet = document.getElementById("print-quote-sheet");
      if (!sheet) {
        sheet = document.createElement("div");
        sheet.id = "print-quote-sheet";
        document.body.appendChild(sheet);
      }

      sheet.innerHTML = `
        <div class="pq-head">
          <div>
            <img src="${logoSrc}" style="height:34px;margin-bottom:6px;">
            <div style="font-size:8.5pt;color:#55665b;">Beijing Goke Agriculture Machinery Co., Ltd. · www.gokeagri.com</div>
          </div>
          <div style="text-align:right;">
            <h1 style="margin:0 0 4px;font-size:18pt;color:#0d1f14;">${ql.docTitle}</h1>
            <div style="font-family:var(--font-mono);font-size:9pt;">${ql.no}: <strong>${rec.quoteNo}</strong> · ${ql.date}: ${rec.date}</div>
          </div>
        </div>
        <div class="pq-meta">
          <div>
            <div style="font-size:8pt;color:#55665b;font-weight:700;margin-bottom:4px;">${ql.from}</div>
            <strong>${escHtml(currentUser.company || currentUser.username)}</strong><br>
            ${currentUser.taxId ? `VAT/Tax ID: ${escHtml(currentUser.taxId)}<br>` : ""}
            ${escHtml(currentUser.contact || "")} ${escHtml(currentUser.phone || "")}<br>
            ${escHtml(currentUser.email || "")}<br>
            ${escHtml(currentUser.address || currentUser.country || "")}
          </div>
          <div>
            <div style="font-size:8pt;color:#55665b;font-weight:700;margin-bottom:4px;">${ql.to}</div>
            <strong>${escHtml(rec.customer)}</strong><br>
            ${escHtml(rec.customerContact)}<br>
            ${ql.incoterm}: <strong>${escHtml(rec.incoterm)}</strong><br>
            ${ql.valid}: ${escHtml(rec.valid)}
          </div>
        </div>
        <table class="spec-table" style="font-size:9pt;margin-bottom:16px;">
          <thead>
            <tr><th>${ql.colItem}</th><th>${ql.colImg}</th><th>${ql.colModel}</th><th>${ql.colQty}</th><th>${ql.colUnit}</th><th>${ql.colTotal}</th></tr>
          </thead>
          <tbody>${trs}</tbody>
        </table>
        <div style="display:flex;justify-content:flex-end;margin-bottom:20px;">
          <table style="min-width:280px;border-collapse:collapse;font-size:9.5pt;">
            <tr><td style="padding:5px 10px;color:#55665b;">${ql.sub}</td><td style="padding:5px 10px;text-align:right;font-family:var(--font-mono);">${sym}${rec.subCur.toLocaleString("en-US")}</td></tr>
            <tr><td style="padding:5px 10px;color:#55665b;">${ql.freight}</td><td style="padding:5px 10px;text-align:right;font-family:var(--font-mono);">${sym}${rec.freightCur.toLocaleString("en-US")}</td></tr>
            <tr><td style="padding:5px 10px;color:#55665b;">${ql.tax} (${rec.taxPct}%)</td><td style="padding:5px 10px;text-align:right;font-family:var(--font-mono);">${sym}${rec.taxCur.toLocaleString("en-US")}</td></tr>
            <tr style="border-top:2px solid #0d1f14;font-weight:700;font-size:11.5pt;"><td style="padding:8px 10px;">${ql.grand} (${rec.currency})</td><td style="padding:8px 10px;text-align:right;font-family:var(--font-mono);">${sym}${rec.grandCur.toLocaleString("en-US")}</td></tr>
          </table>
        </div>
        <div style="border-top:1px solid #dde2d8;padding-top:12px;font-size:8.5pt;color:#2f3e34;line-height:1.7;">
          <div><strong>${ql.pay}:</strong> ${escHtml(rec.pay)}</div>
          ${rec.note ? `<div><strong>${ql.note}:</strong> ${escHtml(rec.note)}</div>` : ""}
        </div>
        <div style="display:flex;justify-content:space-between;margin-top:42px;font-size:9pt;">
          <div>____________________________<br>${ql.sign} (${escHtml(currentUser.company || currentUser.username)})</div>
          <div style="color:#738479;align-self:flex-end;font-size:8pt;">${ql.footer}</div>
        </div>
      `;

      document.body.classList.add("printing-quote");
      setTimeout(() => {
        window.print();
        document.body.classList.remove("printing-quote");
      }, 150);
    }

    function renderProfileTab(box) {
      box.innerHTML = `<div class="dealer-panel" style="max-width:860px;">
        <h3 style="margin:0 0 6px;">${escHtml(T.profHeading)}</h3>
        <p style="margin:0 0 22px;color:var(--ink-500);font-size:14px;">${escHtml(T.profSub)}</p>
        <form id="dealer-prof-form">
          <div class="form-grid-2">
            <div class="form-group"><label>${escHtml(T.pCompany)} *</label><input name="company" required class="form-control" value="${escHtml(currentUser.company)}"></div>
            <div class="form-group"><label>${escHtml(T.pCountry)} *</label><input name="country" required class="form-control" value="${escHtml(currentUser.country)}"></div>
            <div class="form-group"><label>${escHtml(T.pTax)}</label><input name="taxId" class="form-control" value="${escHtml(currentUser.taxId)}" placeholder="VAT / INN / 统一社会信用代码"></div>
            <div class="form-group"><label>${escHtml(T.pContact)} *</label><input name="contact" required class="form-control" value="${escHtml(currentUser.contact)}"></div>
            <div class="form-group"><label>${escHtml(T.pPhone)}</label><input name="phone" class="form-control" value="${escHtml(currentUser.phone)}"></div>
            <div class="form-group"><label>${escHtml(T.pEmail)}</label><input name="email" type="email" class="form-control" value="${escHtml(currentUser.email)}"></div>
            <div class="form-group"><label>${escHtml(T.pPort)}</label><input name="port" class="form-control" value="${escHtml(currentUser.port)}" placeholder="CIF Hamburg / FOB Qingdao"></div>
            <div class="form-group"><label>${escHtml(T.pCurrency)}</label>
              <select name="currency" class="form-control">
                ${Object.keys(RATES).map(k => `<option value="${k}" ${currentUser.currency === k ? "selected" : ""}>${RATES[k].label}</option>`).join("")}
              </select>
            </div>
          </div>
          <div class="form-group"><label>${escHtml(T.pAddr)}</label><input name="address" class="form-control" value="${escHtml(currentUser.address)}"></div>
          <div class="form-group" style="max-width:360px;"><label>${escHtml(T.pNewPwd)}</label><input name="newPwd" type="password" class="form-control" placeholder="******"></div>
          <div style="display:flex;gap:12px;align-items:center;">
            <button type="submit" class="btn btn-dark">${escHtml(T.btnSaveProf)}</button>
            <span id="prof-saved-hint" style="font-size:13px;color:var(--goke-green-dark);font-weight:600;"></span>
          </div>
        </form>
      </div>`;

      document.getElementById("dealer-prof-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        ["company", "country", "taxId", "contact", "phone", "email", "port", "currency", "address"].forEach((k) => {
          currentUser[k] = String(fd.get(k) || "").trim();
        });
        const np = String(fd.get("newPwd") || "").trim();
        if (np.length >= 6) currentUser.passCode = np;
        currentUser.profileDone = Boolean(currentUser.company && currentUser.contact);
        currency = currentUser.currency || currency;
        accounts = accounts.map((a) => (a.username === currentUser.username ? currentUser : a));
        saveAccounts(accounts);
        document.getElementById("prof-saved-hint").textContent = T.profSaved || "Saved!";
        setTimeout(() => { activeTab = "catalog"; renderWorkspace(); }, 600);
      });
    }

    function renderHistoryTab(box) {
      const isAdmin = currentUser.role === "admin";
      const list = loadQuotes().filter((q) => q.owner === currentUser.username || isAdmin);
      if (!list.length) {
        box.innerHTML = `<div class="dealer-panel" style="text-align:center;padding:48px;">${escHtml(T.noHistory)}</div>`;
        return;
      }
      const rows = list.map((q, i) => {
        const sym = (RATES[q.currency] || RATES.USD).symbol;
        return `<tr>
          <td style="font-family:var(--font-mono);font-weight:600;">${escHtml(q.quoteNo)}</td>
          <td>${escHtml(q.date)}</td>
          <td>${escHtml(q.owner)}</td>
          <td>${escHtml(q.customer)}</td>
          <td>${q.items.length}</td>
          <td style="font-family:var(--font-mono);font-weight:700;">${sym}${Number(q.grandCur).toLocaleString("en-US")} (${q.currency})</td>
          <td>
            <button type="button" class="btn btn-outline btn-sm" data-reprint="${i}">${escHtml(T.reprint)}</button>
            <button type="button" class="btn btn-dark btn-sm" data-reload="${i}">${escHtml(T.reload)}</button>
          </td>
        </tr>`;
      }).join("");
      box.innerHTML = `<div class="dealer-panel"><div class="spec-table-wrap"><table class="spec-table">
        <thead><tr><th>Quote No.</th><th>Date</th><th>Dealer</th><th>Customer</th><th>Lines</th><th>Total</th><th>Action</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div></div>`;
      box.querySelectorAll("[data-reprint]").forEach((b) => b.addEventListener("click", () => printFormalQuote(list[Number(b.dataset.reprint)])));
      box.querySelectorAll("[data-reload]").forEach((b) => b.addEventListener("click", () => {
        quoteCart = JSON.parse(JSON.stringify(list[Number(b.dataset.reload)].items));
        currency = list[Number(b.dataset.reload)].currency;
        activeTab = "quote";
        renderWorkspace();
      }));
    }

    function renderAdminTab(box) {
      const rows = accounts.map((a, idx) => `<tr>
        <td style="font-family:var(--font-mono);font-weight:600;">${escHtml(a.username)}</td>
        <td style="font-family:var(--font-mono);">${escHtml(a.tier)} (-${a.extraDisc}%)</td>
        <td>${escHtml(a.company || "-")}</td>
        <td>${escHtml(a.region || a.country)}</td>
        <td>${a.profileDone ? "✓" : "Pending"}</td>
        <td><span class="news-tag ${a.status === "active" ? "tag-frontier" : ""}">${escHtml(a.status)}</span></td>
        <td>${a.role !== "admin" ? `<button type="button" class="btn btn-outline btn-sm" data-toggle-acc="${idx}">${a.status === "active" ? "Disable" : "Enable"}</button>` : "HQ"}</td>
      </tr>`).join("");

      box.innerHTML = `<div class="dealer-panel">
        <h3 style="margin:0 0 14px;">${escHtml(T.adminTitle)}</h3>
        <form id="admin-add-form" class="form-grid-3" style="padding:16px;background:var(--paper-50);border:1px solid var(--line-subtle);border-radius:12px;margin-bottom:22px;align-items:end;">
          <div class="form-group" style="margin:0;"><label>Username *</label><input name="username" required class="form-control" placeholder="e.g. fr-partner-02"></div>
          <div class="form-group" style="margin:0;"><label>Initial Password *</label><input name="passCode" required class="form-control" value="Goke@${Math.floor(1000+Math.random()*8999)}"></div>
          <div class="form-group" style="margin:0;"><label>Region</label><input name="region" class="form-control" placeholder="France / Benelux"></div>
          <div class="form-group" style="margin:0;"><label>Tier</label>
            <select name="tier" class="form-control"><option value="Tier-A">Tier-A (-5%)</option><option value="Tier-B" selected>Tier-B (0%)</option><option value="Tier-C">Tier-C (0%)</option></select>
          </div>
          <div class="form-group" style="margin:0;"><label>Currency</label>
            <select name="currency" class="form-control"><option>USD</option><option>EUR</option><option>CNY</option><option>RUB</option></select>
          </div>
          <div><button type="submit" class="btn btn-dark" style="width:100%;">+ ${escHtml(T.adminCreate)}</button></div>
        </form>
        <div class="spec-table-wrap"><table class="spec-table">
          <thead><tr><th>Username</th><th>Tier</th><th>Company</th><th>Region</th><th>Profile</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>${rows}</tbody>
        </table></div>
      </div>`;

      document.getElementById("admin-add-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const u = String(fd.get("username") || "").trim();
        if (accounts.some((a) => a.username === u)) { alert("Username exists"); return; }
        const tier = String(fd.get("tier") || "Tier-B");
        accounts.push({
          username: u, passCode: String(fd.get("passCode") || "Goke@2026"),
          role: "dealer", tier, extraDisc: tier === "Tier-A" ? 5 : 0,
          region: String(fd.get("region") || ""), currency: String(fd.get("currency") || "USD"),
          company: "", country: "", taxId: "", contact: "", phone: "", email: "", port: "", address: "",
          status: "active", profileDone: false,
        });
        saveAccounts(accounts);
        renderWorkspace();
      });
      box.querySelectorAll("[data-toggle-acc]").forEach((b) => {
        b.addEventListener("click", () => {
          const acc = accounts[Number(b.dataset.toggleAcc)];
          acc.status = acc.status === "active" ? "disabled" : "active";
          saveAccounts(accounts);
          renderWorkspace();
        });
      });
    }

    function downloadBlob(text, filename, mime) {
      const blob = new Blob([text], { type: mime });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }

    restoreSession();
  }

  document.addEventListener("DOMContentLoaded", initDealerPortal);
})();
