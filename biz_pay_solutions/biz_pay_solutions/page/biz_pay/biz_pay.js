// Everything for this screen - markup, styles, filters, dialogs - lives in this file and is scoped to .bp-app, so
// nothing here can reach the login page or any other app's pages. The look is the Face Attendance / Water Tanker
// Tracker theme. The data is the existing Biz Pay doctypes: nothing new is stored, the workflow stays as it is.

(function () {
// {% include "biz_pay_solutions/templates/includes/bizpay_updates.js" %}
const API = "biz_pay_solutions.biz_pay_solutions.pay_api.";
const IFSC_API = "biz_pay_solutions.biz_pay_solutions.api.get_ifsc_details";
// DUX Digitech logo, embedded so the page needs no separate asset file (black on transparent; inverted in dark mode)
const BP_LOGO = "data:image/png;base64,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";
const TITLES = {
	dashboard: "Dashboard",
	payments: "Payments",
	form: "New Payment",
	report: "Report",
	parties: "Parties",
	company_banks: "Company Banks",
	companies: "Companies",
	banks: "Banks",
	projects: "Projects",
	categories: "Categories",
	sub_categories: "Sub Categories",
};
const MASTER_KINDS = ["parties", "company_banks", "companies", "banks", "projects", "categories", "sub_categories"];
const STATE_TONE = { New: "amber", Approved: "", Completed: "teal" }; // DUX StatusTag: pending = amber, Approved (waiting for UTR) = iris, Completed = green
const REPORT_NAMES = { pay: "Biz Pay Report", bank: "Bizpay Bankwise Report", u2u: "Bizpay Union to Union Report" };
// Union Bank: the Bankwise selection that gives the bulk NEFT table + its two Excel files; Union to Union is its own report
const UNION_BANK = "Union Bank Of India";
const UNION_BANKS = [UNION_BANK, "United Bank of India 2"];
const REPORTS_API = "biz_pay_solutions.biz_pay_solutions.mobile_reports."; // runs the three reports (pay_api only knows two)
const MAIL_API = "biz_pay_solutions.biz_pay_solutions.bank_mail.";
const FILES_API = "/api/method/biz_pay_solutions.biz_pay_solutions.bankfiles.";
const PAGE_SIZES = [10, 25, 50, 100];

const esc = (v) => frappe.utils.escape_html(v == null ? "" : String(v));
const pad = (n) => String(n).padStart(2, "0");
// every date the page shows or takes is dd/mm/yyyy
const isoToDmy = (iso) => (iso ? String(iso).slice(0, 10).split("-").reverse().join("/") : "");
const dmyToIso = (text) => {
	const m = String(text || "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
	if (!m) return "";
	const [, d, mo, y] = m;
	const iso = `${y}-${pad(mo)}-${pad(d)}`;
	const dt = new Date(`${iso}T00:00:00`);
	return !isNaN(dt.getTime()) && dt.getFullYear() === Number(y) && dt.getMonth() + 1 === Number(mo) && dt.getDate() === Number(d) ? iso : "";
};
const fmtDay = isoToDmy;
const fmtDT = (value) => {
	const m = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
	if (!m) return value ? String(value) : "—";
	const h = Number(m[4]);
	return `${m[3]}/${m[2]}/${m[1]} ${pad(h % 12 || 12)}:${m[5]} ${h >= 12 ? "PM" : "AM"}`;
};
const nf = (v, d = 2) => Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });
const money = (v) => (v == null || v === "" ? "—" : `₹ ${nf(v)}`);
const pill = (text, tone) => `<span class="bp-pill ${tone || ""}">${esc(text)}</span>`;
const statePill = (s) => pill(s || "New", STATE_TONE[s || "New"]);

const svg = (paths) =>
	`<svg class="bp-ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
const ICONS = {
	moon: svg('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
	sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>'),
	edit: svg('<path d="M4 20h4L19 9a2.1 2.1 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),
	trash: svg('<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3"/>'),
	dashboard: svg('<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>'),
	payments: svg('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M16 15h2"/>'),
	report: svg('<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>'),
	settings: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z"/>'),
	chev: svg('<path d="M6 9l6 6 6-6"/>'),
	plus: svg('<path d="M12 5v14M5 12h14"/>'),
	refresh: svg('<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>'),
	calendar: svg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
	download: svg('<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>'),
	mail: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
	copy: svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>'),
	file: svg('<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>'),
	printer: svg('<path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>'),
	check: svg('<path d="M20 6L9 17l-5-5"/>'),
	clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
	bank: svg('<path d="M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M2 10l10-6 10 6"/>'),
};

const BP_CSS = `

/* Hides Frappe's own chrome - but only while body.bp-active is set (this page is open) AND this
   page's markup exists, so it can never reach the login page or any other app's pages.
   Frappe v15: .navbar / .page-head / .layout-side-section.  Frappe v16 adds the left .body-sidebar-container
   and puts the navbar in .main-section>header (the same rules cover both). */
body.bp-active:has(.bp-app) .navbar,
body.bp-active:has(.bp-app) .page-head,
body.bp-active:has(.bp-app) .layout-side-section,
body.bp-active:has(.bp-app) .body-sidebar-container,
body.bp-active:has(.bp-app) .main-section>header{display:none!important}
body.bp-active:has(.bp-app) .page-container,
body.bp-active:has(.bp-app) .layout-main-section-wrapper,
body.bp-active:has(.bp-app) .layout-main-section,
body.bp-active:has(.bp-app) .page-body,
body.bp-active:has(.bp-app) .page-wrapper,
body.bp-active:has(.bp-app) .layout-main,
body.bp-active:has(.bp-app) .page-content{margin:0!important;padding:0!important;max-width:none!important;width:100%!important}
body.bp-active:has(.bp-app) .bp-app{border-radius:0;min-height:100vh}
.bp-app{--bp-bg:#f3f4f7;--bp-panel:#fff;--bp-border:#dfe3eb;--bp-text:#202638;--bp-muted:#7d879c;
--bp-primary:#5b45e8;--bp-primary-soft:#eeebff;--bp-teal:#0c9d87;--bp-teal-soft:#e4f5f1;
--bp-amber:#b77b13;--bp-amber-soft:#fff3d9;--bp-red:#c94459;--bp-red-soft:#ffedf0;
--bp-shadow:0 12px 28px rgba(32,38,56,.055);
font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--bp-text);
background:var(--bp-bg);border-radius:0;padding:0}
[data-theme=dark] .bp-app{--bp-bg:#171c29;--bp-panel:#202637;--bp-border:#343d52;--bp-text:#edf1fb;--bp-muted:#a6aec0;
--bp-primary-soft:rgba(91,69,232,.22);--bp-teal-soft:rgba(12,157,135,.18);--bp-amber-soft:rgba(183,123,19,.2);--bp-red-soft:rgba(201,68,89,.2)}
.bp-app *{box-sizing:border-box}
.bp-app [hidden]{display:none!important}
.bp-shell{display:grid;grid-template-columns:232px minmax(0,1fr);gap:0;align-items:start}
.bp-nav-side{background:var(--bp-panel);border:0;border-right:1px solid var(--bp-border);border-radius:0;padding:12px;display:flex;flex-direction:column;gap:3px;position:sticky;top:0;height:100vh;overflow:auto}
.bp-logo{display:block;width:100%;max-width:168px;height:auto;margin:6px 10px 10px}
[data-theme=dark] .bp-logo{filter:invert(1)}
.bp-brand{font-size:13px;font-weight:700;padding:10px 10px 12px;color:var(--bp-primary);border-top:1px solid var(--bp-border);margin-bottom:4px}
.bp-nav{display:flex;align-items:center;justify-content:space-between;min-height:40px;padding:0 12px;border:0;border-radius:10px;background:transparent;color:var(--bp-text);font-size:13px;font-weight:600;text-align:left;cursor:pointer;width:100%}
.bp-nav:hover{background:var(--bp-primary-soft)}
.bp-nav.active{background:var(--bp-primary-soft);color:var(--bp-primary)}
.bp-nav-l{display:flex;align-items:center;gap:10px}
.bp-chev{transition:transform .15s}
.bp-group.open .bp-chev{transform:rotate(180deg)}
.bp-subnav{display:none;flex-direction:column;gap:2px;padding-left:12px}
.bp-subnav.open{display:flex}
.bp-subnav .bp-nav{font-weight:500;min-height:36px}
.bp-act{display:flex;gap:6px}
.bp-act button{min-height:32px;min-width:32px;padding:0 10px;border:1px solid var(--bp-border);border-radius:9px;background:var(--bp-panel);color:var(--bp-text);font-size:12px;font-weight:600;cursor:pointer}
.bp-act button:hover{border-color:var(--bp-primary);color:var(--bp-primary)}
.bp-act button.danger:hover{border-color:var(--bp-red);color:var(--bp-red)}
.bp-check{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;cursor:pointer}
.bp-check input{width:16px;height:16px;margin:0;accent-color:var(--bp-primary)}
.bp-wrap{white-space:normal;min-width:170px;max-width:280px}
.bp-rep-stats{margin-bottom:14px;grid-template-columns:repeat(3,minmax(0,1fr))}
.bp-rep-actions{display:flex;gap:8px;flex-wrap:wrap}
.bp-ic{flex:none;opacity:.85}
.bp-main{min-width:0}
.bp-spacer{flex:1}
.bp-field{display:flex;flex-direction:column;gap:4px;font-size:10px;font-weight:700;color:var(--bp-muted);text-transform:uppercase;letter-spacing:.04em;min-width:0}
.bp-field select,.bp-field input,.bp-field textarea,.bp-search{min-height:38px;border:1px solid var(--bp-border);border-radius:8px;background:var(--bp-panel);color:var(--bp-text);padding:0 10px;font-size:13px;text-transform:none;letter-spacing:0;font-weight:500;font-family:inherit}
.bp-field select,.bp-field input,.bp-field textarea{width:100%}
.bp-field textarea{padding:8px 10px;min-height:76px;resize:vertical}
.bp-field input[readonly]{background:var(--bp-bg);color:var(--bp-muted)}
.bp-field input:focus,.bp-field select:focus,.bp-field textarea:focus,.bp-search:focus{outline:0;border-color:var(--bp-primary);box-shadow:0 0 0 3px var(--bp-primary-soft)}
.bp-field .bp-hint{font-size:11px;font-weight:500;text-transform:none;letter-spacing:0;color:var(--bp-muted)}
.bp-req{color:var(--bp-red)}
.bp-btn-primary{min-height:44px;padding:0 24px;border:0;border-radius:12px;background:var(--bp-primary);color:#fff;font-size:14px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px}
.bp-btn-primary:hover{filter:brightness(1.08)}
.bp-btn-primary:disabled{opacity:.55;cursor:default;filter:none}
.bp-btn-ghost{min-height:44px;padding:0 20px;border:1px solid var(--bp-border);border-radius:12px;background:var(--bp-panel);color:var(--bp-text);font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;text-decoration:none}
.bp-btn-ghost:hover{border-color:var(--bp-primary);color:var(--bp-primary)}
.bp-btn-ghost:disabled{opacity:.55;cursor:default}
.bp-btn-wa{background:var(--bp-teal)}
.bp-btn-sm{min-height:34px;padding:0 14px;font-size:12px;border-radius:10px}
.bp-link{border:0;background:transparent;color:var(--bp-primary);font-size:12px;font-weight:700;cursor:pointer;padding:0}
.bp-card{background:var(--bp-panel);border:1px solid var(--bp-border);border-radius:13px;box-shadow:var(--bp-shadow);padding:14px 16px}
.bp-card h4{margin:0 0 8px;font-size:12px;font-weight:750;color:var(--bp-muted);text-transform:uppercase;letter-spacing:.04em}
.bp-title{font-size:21px;font-weight:700;margin:0}
.bp-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}
.bp-table-wrap{background:var(--bp-panel);border:1px solid var(--bp-border);border-radius:13px;box-shadow:var(--bp-shadow);overflow:auto}
.bp-table{width:100%;border-collapse:collapse;font-size:12px}
.bp-table th{text-align:left;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--bp-muted);background:var(--bp-panel);padding:11px 12px;border-bottom:1px solid var(--bp-border);white-space:nowrap}
.bp-table td{padding:10px 12px;border-bottom:1px solid var(--bp-border);vertical-align:middle}
.bp-table tr:last-child td{border-bottom:0}
.bp-table tbody tr[data-name]{cursor:pointer}
.bp-table tbody tr[data-name]:hover td{background:var(--bp-primary-soft)}
.bp-table .bp-num{font-variant-numeric:tabular-nums;white-space:nowrap}
.bp-table .bp-empty{text-align:center;color:var(--bp-muted);padding:26px}
.bp-thumb{width:46px;height:36px;border-radius:8px;object-fit:cover;background:var(--bp-primary-soft);display:block}
.bp-nophoto{color:var(--bp-muted)}
.bp-thumbs{display:flex;gap:6px;align-items:center}
.bp-thumbs a{display:block}
.bp-confirm{width:420px}
.bp-confirm-text{margin:4px 0 0;font-size:14px;line-height:1.55}
.bp-pill{display:inline-block;padding:2px 9px;border-radius:999px;font-size:10px;font-weight:700;background:var(--bp-primary-soft);color:var(--bp-primary);white-space:nowrap}
.bp-pill.teal{background:var(--bp-teal-soft);color:var(--bp-teal)}
.bp-pill.amber{background:var(--bp-amber-soft);color:var(--bp-amber)}
.bp-pill.red{background:var(--bp-red-soft);color:var(--bp-red)}
.bp-icon-btn{min-height:32px;min-width:32px;padding:0 10px;border:1px solid var(--bp-border);border-radius:9px;background:var(--bp-panel);color:var(--bp-teal);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-size:12px;font-weight:700}
.bp-icon-btn:hover{border-color:var(--bp-teal);background:var(--bp-teal-soft)}
.bp-maplink{color:var(--bp-primary);text-decoration:none;font-weight:600;white-space:nowrap}
.bp-maplink:hover{text-decoration:underline}
.bp-modal-back{position:fixed;inset:0;z-index:1050;background:rgba(20,24,40,.5);display:flex;align-items:center;justify-content:center;padding:16px}
.bp-modal{width:560px;max-width:100%;max-height:92vh;overflow:auto;background:var(--bp-bg);border:1px solid var(--bp-border);border-radius:13px;box-shadow:var(--bp-shadow);padding:18px}
.bp-modal.wide{width:780px}
.bp-modal-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px}
.bp-modal-head b{font-size:16px}
.bp-x{border:0;background:transparent;color:var(--bp-muted);font-size:18px;cursor:pointer}
.bp-modal-foot{display:flex;gap:10px;margin-top:16px;flex-wrap:wrap}
.bp-form{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.bp-form .wide{grid-column:1/-1}
.bp-greet{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex-wrap:wrap;margin:0 0 22px}
.bp-eyebrow{font-size:10px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--bp-muted)}
.bp-hello{margin:6px 0 0;font-size:24px;font-weight:800;line-height:1.15;color:var(--bp-text)}
.bp-grad{background:linear-gradient(90deg,var(--bp-primary),#1fb8c9);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}
.bp-greet-r{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap}
.bp-today{text-align:right}
.bp-datebox{margin-top:6px;min-width:150px;padding:9px 16px;border:1px solid var(--bp-border);border-radius:10px;background:var(--bp-panel);font-size:13px;font-weight:700;text-align:center}
.bp-side-foot{margin-top:auto;padding:12px 10px 4px;border-top:1px solid var(--bp-border);display:flex;flex-direction:column;gap:8px}
.bp-user{font-size:12px;font-weight:600;color:var(--bp-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bp-side-foot .bp-btn-ghost{width:100%}
.bp-menu,.bp-backdrop{display:none}
.bp-navbar{display:flex;align-items:center;gap:10px;min-height:66px;padding:10px 28px;background:var(--bp-panel);border-bottom:1px solid var(--bp-border)}
.bp-content{max-width:1406px;margin:0 auto;padding:28px 32px}
.bp-crumb{display:flex;align-items:center;gap:8px;font-size:13px;min-width:0;white-space:nowrap}
.bp-crumb .bp-crumb-root{color:var(--bp-muted)}
.bp-crumb .bp-crumb-sep{color:var(--bp-muted);font-size:11px}
.bp-crumb b{font-weight:700;overflow:hidden;text-overflow:ellipsis}
.bp-nb-btn{width:38px;height:38px;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--bp-border);border-radius:10px;background:var(--bp-panel);color:var(--bp-text);cursor:pointer;padding:0}
.bp-nb-btn:hover{border-color:var(--bp-primary);color:var(--bp-primary)}
.bp-nb-btn.spin svg{animation:bp-spin .6s linear}
@keyframes bp-spin{to{transform:rotate(360deg)}}
.bp-avatar{width:38px;height:38px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:var(--bp-primary-soft);color:var(--bp-primary);font-size:12px;font-weight:800;letter-spacing:.02em}
.bp-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:16px}
.bp-stat{background:var(--bp-panel);border:1px solid var(--bp-border);border-radius:13px;box-shadow:var(--bp-shadow);padding:16px}
.bp-stat-ic{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:var(--bp-primary-soft);color:var(--bp-primary)}
.bp-stat-ic.teal{background:var(--bp-teal-soft);color:var(--bp-teal)}
.bp-stat-ic.amber{background:var(--bp-amber-soft);color:var(--bp-amber)}
.bp-stat-n{font-size:28px;font-weight:800;margin-top:12px;line-height:1.1;font-variant-numeric:tabular-nums}
.bp-stat-l{font-size:12px;color:var(--bp-muted);margin-top:3px}
.bp-dash-card{padding:14px 0 0;overflow:hidden}
.bp-dash-card h4{padding:0 16px;display:flex;align-items:center;gap:8px;margin-bottom:10px}
.bp-flat{border:0;border-radius:0;box-shadow:none}
.bp-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--bp-primary)}
.bp-dot.teal{background:var(--bp-teal)}
.bp-dot.amber{background:var(--bp-amber)}
.bp-search{min-width:200px}
.bp-more{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;font-size:12px;color:var(--bp-muted)}
.bp-sub{color:var(--bp-muted);margin:6px 0 0;font-size:13px}
.bp-pagehead{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap;margin-bottom:18px}
.bp-pagehead .bp-title{margin:0}
.bp-panel{padding:22px}
.bp-section-head{font-size:13px;font-weight:800;color:var(--bp-primary);margin:26px 0 14px;padding-bottom:9px;border-bottom:1px solid var(--bp-border)}
.bp-section-head:first-child{margin-top:0}
.bp-grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.bp-grid3 .full{grid-column:1/-1}
.bp-uploads{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.bp-upload{border:2px dashed var(--bp-border);border-radius:13px;padding:17px;background:var(--bp-bg);text-align:center;min-width:0}
.bp-upload strong{display:block;font-size:13px}
.bp-upload p{font-size:12px;color:var(--bp-muted);margin:6px 0 12px}
.bp-upload .bp-shot-img{max-height:260px}
.bp-upload .bp-shot-meta{margin-top:8px}
.bp-upload .bp-shot-btns{justify-content:center;margin-top:8px}
.bp-upload.bp-optional:not(.has-shot){border:0;background:transparent;padding:0;text-align:left}
.bp-upload.bp-optional:not(.has-shot) .bp-shot-empty{align-items:flex-start;justify-content:flex-start;gap:0;min-height:0;text-align:left}
.bp-upload.bp-optional:not(.has-shot) p{margin:8px 0 0}
.bp-tiny{font-size:12px;color:var(--bp-muted)}
.bp-toolbar{display:grid;grid-template-columns:2fr 1.2fr 1fr 1fr 1fr 1fr auto;gap:12px;align-items:end}
.bp-toolbar-card{margin-bottom:14px}
.bp-dash-head{padding:0 16px 10px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.bp-dash-card .bp-dash-head h4{padding:0;margin:0}
.bp-seg{display:flex;flex-wrap:wrap;background:var(--bp-panel);border:1px solid var(--bp-border);border-radius:12px;padding:3px;gap:2px}
.bp-seg button{flex:1;min-height:40px;padding:0 16px;border:0;border-radius:9px;background:transparent;color:var(--bp-muted);font-size:13px;font-weight:700;cursor:pointer}
.bp-seg button.active{background:var(--bp-primary);color:#fff}
.bp-seg button.active[data-level=Full]{background:var(--bp-teal)}
.bp-seg button.active[data-level=Partial]{background:var(--bp-amber)}
.bp-seg button.active[data-level=Low]{background:var(--bp-red)}
.bp-label{font-size:10px;font-weight:700;color:var(--bp-muted);text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px}
.bp-shots{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.bp-shot{border:1px dashed var(--bp-border);border-radius:13px;background:var(--bp-bg);padding:12px;display:flex;flex-direction:column;gap:10px;min-width:0}
.bp-shot-head{font-size:12px;font-weight:700}
.bp-shot-empty{min-height:150px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;color:var(--bp-muted);font-size:12px}
.bp-shot-img{width:100%;border-radius:10px;display:block;background:#0b0f19;aspect-ratio:4/3;object-fit:cover}
.bp-shot-meta{font-size:11px;color:var(--bp-muted);line-height:1.5}
.bp-shot-btns{display:flex;gap:8px;flex-wrap:wrap}
.bp-ev{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.bp-ev-v,.bp-fact-v{font-size:13px;font-weight:600;word-break:break-word}
.bp-fact-v.mute{color:var(--bp-muted);font-weight:500}
.bp-actions{display:flex;gap:10px;flex-wrap:wrap}
.bp-done{max-width:640px;text-align:center;padding:26px 20px}
.bp-done-ic{width:60px;height:60px;border-radius:50%;margin:0 auto 14px;display:grid;place-items:center;font-size:30px;font-weight:700;color:#fff;background:var(--bp-teal)}
.bp-done h3{margin:0;font-size:20px}
.bp-done p{color:var(--bp-muted);font-size:13px;margin:8px 0 0}
.bp-done .bp-actions{justify-content:center;margin-top:18px}
.bp-facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.bp-fact-wide{grid-column:1/-1}
.bp-sec{margin:16px 0 8px;font-size:11px;font-weight:750;color:var(--bp-muted);text-transform:uppercase;letter-spacing:.05em}
.bp-photos{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.bp-photos a{display:block}
.bp-photos img{width:100%;border-radius:10px;display:block;border:1px solid var(--bp-border);background:#0b0f19}
.bp-photos small{display:block;margin-top:4px;color:var(--bp-muted);font-size:11px}
.bp-cam-modal{width:560px}
.bp-cam-box{position:relative;background:#0b0f19;border-radius:11px;overflow:hidden;aspect-ratio:4/3}
.bp-cam-box video,.bp-cam-box .bp-cam-shot{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.bp-cam-box video{transform:scaleX(-1)}
.bp-cam-box.back video{transform:none}
.bp-cam-note{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px;color:#dfe3eb;font-size:13px;line-height:1.5}
.bp-gps{margin-top:10px;padding:9px 12px;border-radius:10px;font-size:12px;font-weight:600;line-height:1.45;background:var(--bp-primary-soft);color:var(--bp-primary)}
.bp-gps[data-state=ok]{background:var(--bp-teal-soft);color:var(--bp-teal)}
.bp-gps[data-state=bad]{background:var(--bp-red-soft);color:var(--bp-red)}
.bp-gps .bp-link{color:inherit;text-decoration:underline;margin-left:6px}
@media (max-width:900px){
.bp-content{padding:16px 14px}
.bp-navbar{padding:10px 14px;min-height:60px}
.bp-menu{display:inline-flex;align-items:center;justify-content:center;min-height:38px;min-width:38px;border:1px solid var(--bp-border);border-radius:10px;background:var(--bp-panel);color:var(--bp-text);font-size:18px;cursor:pointer}
.bp-shell{grid-template-columns:1fr}
.bp-nav-side{position:fixed;z-index:1040;left:0;top:0;bottom:0;min-height:0;height:auto;width:260px;max-width:82vw;border-radius:0 13px 13px 0;border:1px solid var(--bp-border);transform:translateX(-105%);transition:transform .2s ease;overflow:auto}
.bp-menu-open .bp-nav-side{transform:none}
.bp-menu-open .bp-backdrop{display:block;position:fixed;inset:0;z-index:1039;background:rgba(20,24,40,.45)}
.bp-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
.bp-ev{grid-template-columns:repeat(2,minmax(0,1fr))}
.bp-grid3{grid-template-columns:repeat(2,minmax(0,1fr))}
.bp-toolbar{grid-template-columns:repeat(2,minmax(0,1fr))}
.bp-toolbar>:first-child{grid-column:1/-1}
}
@media (max-width:720px){
.bp-form{grid-template-columns:1fr}
.bp-shots,.bp-photos,.bp-uploads,.bp-grid3{grid-template-columns:1fr}
.bp-panel{padding:15px}
.bp-upload.bp-optional:not(.has-shot) .bp-shot-empty,.bp-upload.bp-optional:not(.has-shot) .bp-shot-empty .bp-btn-ghost{width:100%}
.bp-facts{grid-template-columns:repeat(2,minmax(0,1fr))}
.bp-cam-box{aspect-ratio:3/4;max-height:62vh;width:100%;margin:0 auto}
.bp-field select,.bp-field input,.bp-field textarea,.bp-search{font-size:16px}
.bp-search{min-width:0;flex:1}
.bp-head .bp-spacer{display:none}
.bp-head .bp-btn-primary{flex:1}
.bp-actions>*{flex:1}
.bp-hello{font-size:21px}
.bp-greet-r{width:100%}
.bp-greet-r .bp-btn-primary{flex:1}
.bp-modal-foot>*{flex:1}
.bp-reg thead{display:none}
.bp-reg,.bp-reg tbody,.bp-reg tr,.bp-reg td{display:block;width:100%}
.bp-reg tr{padding:10px 14px;border-bottom:1px solid var(--bp-border)}
.bp-reg tr:last-child{border-bottom:0}
.bp-reg td{border:0;padding:4px 0;display:flex;justify-content:space-between;align-items:center;gap:12px;text-align:right}
.bp-reg td::before{content:attr(data-label);flex:none;color:var(--bp-muted);font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;text-align:left}
.bp-reg td.bp-empty{display:block;text-align:center}
.bp-reg td.bp-empty::before{content:none}
}
@media (max-width:440px){.bp-stat-n{font-size:24px}.bp-seg button{padding:0 10px}}

.bp-date{position:relative;display:block;width:100%}
.bp-date .bp-date-t{width:100%;padding-right:38px}
.bp-date .bp-date-n{position:absolute;right:0;top:0;width:38px;height:100%;opacity:0;pointer-events:none;border:0;padding:0;min-height:0}
.bp-date .bp-date-b{position:absolute;right:3px;top:50%;transform:translateY(-50%);border:0;background:transparent;color:var(--bp-muted);cursor:pointer;padding:7px;display:grid;place-items:center;border-radius:8px}
.bp-date .bp-date-b:hover{color:var(--bp-primary)}
.bp-filters{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;align-items:end}
.bp-rfilters{grid-template-columns:repeat(4,minmax(0,1fr))}
.bp-bulk{display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:10px 14px;margin-bottom:12px;background:var(--bp-primary-soft);border:1px solid var(--bp-border);border-radius:12px}
.bp-bulk[hidden]{display:none}
.bp-bulk b{font-size:13px}
.bp-th-check,.bp-td-check{width:34px;padding-right:0}
.bp-th-check input,.bp-td-check input{width:16px;height:16px;margin:0;accent-color:var(--bp-primary);cursor:pointer}
.bp-td-act{width:1%;white-space:nowrap}
.bp-amt{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.bp-stat-s{font-size:12px;font-weight:700;color:var(--bp-text);margin-top:6px;min-height:16px}
.bp-click{cursor:pointer}
.bp-click:hover{border-color:var(--bp-primary)}
.bp-facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.bp-fact-wide{grid-column:1/-1}
.bp-fact-v{font-size:13px;font-weight:600;word-break:break-word}
.bp-fact-v.mute{color:var(--bp-muted);font-weight:500}
.bp-sumline{margin:0 0 10px;font-size:13px}
.bp-pickrow:hover td{background:var(--bp-primary-soft)}
.bp-fail{margin:0;padding-left:18px;font-size:13px;line-height:1.6}
.bp-utr-tools{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;margin-bottom:12px}
.bp-utr-tools .bp-field{min-width:190px}
.bp-denied{max-width:560px}
.bp-denied h3{margin:0 0 8px}
.bp-denied p{color:var(--bp-muted);margin:0;font-size:13px;line-height:1.5}
.bp-rtabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.bp-rtab{border:1px solid var(--bp-border);background:var(--bp-panel);color:var(--bp-text);padding:9px 16px;border-radius:10px;font-weight:700;font-size:13px;cursor:pointer}
.bp-rtab.active{background:var(--bp-primary);border-color:var(--bp-primary);color:#fff}
.bp-rep-msg{margin-bottom:14px;overflow:auto;background:var(--bp-panel);border:1px solid var(--bp-border);border-radius:13px;padding:6px}
.bp-rep-msg[hidden]{display:none}
.bp-table input[type=text],.bp-table input:not([type]){min-height:34px;border:1px solid var(--bp-border);border-radius:8px;background:var(--bp-panel);color:var(--bp-text);padding:0 10px;font:inherit;font-size:13px;width:100%;min-width:130px}
.bp-table input[type=text]:focus,.bp-table input:not([type]):focus{outline:0;border-color:var(--bp-primary);box-shadow:0 0 0 3px var(--bp-primary-soft)}
.bp-formcard{max-width:1100px}
@media (max-width:900px){
.bp-filters,.bp-rfilters{grid-template-columns:repeat(2,minmax(0,1fr))}
.bp-filters>:first-child{grid-column:1/-1}
}
.bp-app .bp-selall{display:none}
@media (max-width:720px){
.bp-app .bp-selall{display:flex;min-height:46px;padding:0 14px;margin-bottom:12px;background:var(--bp-surface);border:1px solid var(--bp-border);border-radius:12px}
.bp-selall input,.bp-reg .bp-td-check input{width:20px;height:20px}
.bp-selall:has(:disabled){cursor:default;color:var(--bp-muted)}
.bp-selall small{margin-left:auto;text-align:right;font-weight:400}
.bp-selall span{white-space:nowrap}
.bp-filters,.bp-rfilters{grid-template-columns:1fr}
.bp-facts{grid-template-columns:repeat(2,minmax(0,1fr))}
.bp-reg td.bp-td-check{justify-content:flex-start}
.bp-reg td.bp-td-act{width:100%}
.bp-bulk>*{flex:1 1 auto}
}

.bp-sel{position:relative;display:block;width:100%}
.bp-sel>select{position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none}
.bp-sel-t{width:100%;min-height:38px;display:flex;align-items:center;justify-content:space-between;gap:8px;border:1px solid var(--bp-border);border-radius:8px;background:var(--bp-panel);color:var(--bp-text);padding:0 10px;font:inherit;font-size:13px;font-weight:500;text-align:left;cursor:pointer;text-transform:none;letter-spacing:0}
.bp-sel-t .bp-ic{flex:none;opacity:.6}
.bp-sel-t.ph .bp-sel-label{color:var(--bp-muted)}
.bp-sel-t:focus,.bp-sel-t.open{outline:0;border-color:var(--bp-primary);box-shadow:0 0 0 3px var(--bp-primary-soft)}
.bp-sel-t:disabled{background:var(--bp-bg);color:var(--bp-muted);cursor:default}
.bp-sel-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bp-sel-panel{position:fixed;z-index:1200;background:var(--bp-panel);border:1px solid var(--bp-border);border-radius:12px;box-shadow:0 18px 40px rgba(20,24,40,.18);padding:8px;display:flex;flex-direction:column;gap:8px}
.bp-sel-panel[hidden]{display:none}
.bp-sel-search{min-height:38px;border:1px solid var(--bp-primary);border-radius:8px;padding:0 12px;font:inherit;font-size:13px;background:var(--bp-panel);color:var(--bp-text);outline:0;box-shadow:0 0 0 3px var(--bp-primary-soft);width:100%}
.bp-sel-list{list-style:none;margin:0;padding:0;overflow:auto}
.bp-sel-opt{padding:10px 12px;border-radius:8px;font-size:13px;cursor:pointer;color:var(--bp-text)}
.bp-sel-opt:hover,.bp-sel-opt.active{background:var(--bp-primary-soft)}
.bp-sel-opt.selected{color:var(--bp-primary);font-weight:600}
.bp-sel-none{padding:12px;color:var(--bp-muted);font-size:13px}

.bp-sr{width:1%;white-space:nowrap;color:var(--bp-muted);font-variant-numeric:tabular-nums}
.bp-pager{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:12px;font-size:12px;color:var(--bp-muted)}
.bp-pager[hidden]{display:none}
.bp-pg-nav{display:flex;gap:4px;align-items:center;flex-wrap:wrap}
.bp-pg-btn{min-width:34px;height:34px;padding:0 10px;border:1px solid var(--bp-border);background:var(--bp-panel);color:var(--bp-text);border-radius:8px;font:inherit;font-size:13px;font-weight:600;cursor:pointer}
.bp-pg-btn:hover:not(:disabled){border-color:var(--bp-primary);color:var(--bp-primary)}
.bp-pg-btn.active{background:var(--bp-primary);border-color:var(--bp-primary);color:#fff}
.bp-pg-btn:disabled{opacity:.45;cursor:default}
.bp-pg-gap{padding:0 4px}
.bp-pg-size-wrap{display:flex;align-items:center;gap:8px}
.bp-pg-size-wrap .bp-sel{width:84px}
.bp-rep-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;margin-bottom:14px}
.bp-rep-cards[hidden]{display:none}
.bp-rep-card{display:flex;flex-direction:column;gap:4px;text-align:left;background:var(--bp-panel);border:1px solid var(--bp-border);border-radius:13px;box-shadow:var(--bp-shadow);padding:14px 16px;font:inherit;color:var(--bp-text);cursor:pointer}
.bp-rep-card:hover{border-color:var(--bp-primary)}
.bp-rep-card.active{border-color:var(--bp-primary);background:var(--bp-primary-soft);box-shadow:0 0 0 3px var(--bp-primary-soft)}
.bp-rep-card-l{font-size:12px;font-weight:700;color:var(--bp-muted);text-transform:uppercase;letter-spacing:.03em}
.bp-rep-card-v{font-size:20px;font-weight:800;font-variant-numeric:tabular-nums}
.bp-rep-card.total .bp-rep-card-v{color:#16a34a}
.bp-rep-card-n{font-size:12px;color:var(--bp-muted)}
@media (max-width:720px){
.bp-rep-cards{grid-template-columns:repeat(2,minmax(0,1fr))}
.bp-pager{justify-content:center}
}

.bp-rep-sec{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin:22px 0 12px}
.bp-rep-sec[hidden]{display:none}
.bp-rep-sec h3{margin:0;font-size:16px;font-weight:800;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.bp-rep-sec p{margin:3px 0 0;font-size:12px;color:var(--bp-muted)}
.bp-rep-sec .bp-pill{font-size:12px}
.bp-rep-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px;margin-bottom:6px}
.bp-rep-card{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:0;text-align:left;background:var(--bp-panel);border:1px solid var(--bp-border);border-top:3px solid transparent;border-radius:13px;box-shadow:var(--bp-shadow);padding:16px;font:inherit;color:var(--bp-text);cursor:pointer;transition:border-color .15s,box-shadow .15s,transform .15s}
.bp-rep-card:hover{border-color:var(--bp-teal);transform:translateY(-1px)}
.bp-rep-card.active{border-color:var(--bp-teal);background:var(--bp-panel);box-shadow:0 0 0 3px var(--bp-teal-soft),var(--bp-shadow)}
.bp-rep-card .bp-stat-ic{margin-bottom:12px}
.bp-rep-card-v{font-size:22px;font-weight:800;line-height:1.15;font-variant-numeric:tabular-nums;text-transform:none;letter-spacing:0;color:var(--bp-text)}
.bp-rep-card.total .bp-rep-card-v{color:#16a34a}
.bp-rep-card-l{font-size:13px;font-weight:600;color:var(--bp-text);margin-top:4px;text-transform:none;letter-spacing:0}
.bp-rep-card-n{font-size:12px;color:var(--bp-muted);margin-top:2px}
.bp-rep-bar{display:block;width:100%;height:4px;border-radius:4px;background:var(--bp-primary-soft);margin-top:10px;overflow:hidden}
.bp-rep-bar i{display:block;height:100%;border-radius:4px;background:var(--bp-primary)}
.bp-rep-sec-list{margin-top:18px}
@media (max-width:720px){
.bp-rep-cards{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.bp-rep-card{padding:13px}
.bp-rep-card-v{font-size:18px}
}

/* compact filter bars (Payments + Report) */
.bp-toolbar-card{padding:12px 14px}
.bp-filters,.bp-rfilters{grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:10px 12px}
.bp-filters>:first-child{grid-column:auto}
.bp-filters .bp-field,.bp-rfilters .bp-field{gap:3px}
.bp-filters .bp-field select,.bp-filters .bp-field input,.bp-rfilters .bp-field select,.bp-rfilters .bp-field input,.bp-filters .bp-sel-t,.bp-rfilters .bp-sel-t{min-height:36px}
.bp-filters .bp-btn-ghost,.bp-rfilters .bp-btn-ghost{min-height:36px;padding:0 16px;border-radius:8px;align-self:end;font-size:12px}
@media (max-width:560px){
.bp-filters,.bp-rfilters{grid-template-columns:repeat(2,minmax(0,1fr))}
.bp-filters>:first-child{grid-column:1/-1}
}

/* compact category cards: icon beside the text, one colour per card */
.bp-rep-sec{margin:16px 0 10px}
.bp-rep-sec h3{font-size:15px}
.bp-rep-cards{grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;margin-bottom:2px}
.bp-rep-card{--tone:var(--bp-primary);--tone-soft:var(--bp-primary-soft);display:grid;grid-template-columns:38px minmax(0,1fr);grid-template-areas:"ic l" "ic v" "ic n" "bar bar";column-gap:12px;row-gap:0;align-items:center;justify-items:start;padding:11px 14px 12px;border:1px solid var(--bp-border);border-top-width:1px;border-radius:12px;box-shadow:none;transform:none}
.bp-rep-card.tone-p{--tone:var(--bp-primary);--tone-soft:var(--bp-primary-soft)}
.bp-rep-card.tone-t{--tone:var(--bp-teal);--tone-soft:var(--bp-teal-soft)}
.bp-rep-card.tone-a{--tone:var(--bp-amber);--tone-soft:var(--bp-amber-soft)}
.bp-rep-card.tone-b{--tone:#2563eb;--tone-soft:rgba(37,99,235,.13)}
.bp-rep-card.tone-r{--tone:var(--bp-red);--tone-soft:var(--bp-red-soft)}
.bp-rep-card.tone-g{--tone:#16a34a;--tone-soft:rgba(22,163,74,.13)}
.bp-rep-card:hover{border-color:var(--tone);transform:none;box-shadow:0 4px 14px var(--tone-soft)}
.bp-rep-card.active{border-color:var(--tone);background:var(--tone-soft);box-shadow:0 0 0 2px var(--tone-soft)}
.bp-rep-card .bp-stat-ic{grid-area:ic;width:38px;height:38px;margin:0;background:var(--tone-soft);color:var(--tone)}
.bp-rep-card-l{grid-area:l;font-size:12px;font-weight:600;color:var(--bp-muted);margin:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bp-rep-card-v{grid-area:v;font-size:17px;font-weight:800;line-height:1.25}
.bp-rep-card.total .bp-rep-card-v{color:#16a34a}
.bp-rep-card-n{grid-area:n;font-size:11px;margin:0}
.bp-rep-bar{grid-area:bar;height:3px;margin-top:9px;background:var(--tone-soft)}
.bp-rep-bar i{background:var(--tone)}
.bp-rep-card.active .bp-rep-bar{background:rgba(255,255,255,.55)}
@media (max-width:720px){
.bp-rep-cards{grid-template-columns:repeat(2,minmax(0,1fr))}
.bp-rep-card{grid-template-columns:32px minmax(0,1fr);column-gap:9px;padding:10px}
.bp-rep-card .bp-stat-ic{width:32px;height:32px}
.bp-rep-card-v{font-size:14px}
}

/* no progress bar; hover shows the colour accent on top (like the Agriventure cards) */
.bp-rep-cards{grid-template-columns:repeat(auto-fill,minmax(232px,1fr))}
.bp-rep-card{grid-template-areas:"ic l" "ic v" "ic n";padding:12px 14px;transition:border-color .15s,box-shadow .15s}
.bp-rep-card-v{font-size:16px;white-space:nowrap}
.bp-rep-card:hover{border-color:var(--tone);box-shadow:inset 0 3px 0 var(--tone),0 6px 16px var(--tone-soft)}
.bp-rep-card.active{border-color:var(--tone);background:var(--tone-soft);box-shadow:none}
.bp-rep-card.active:hover{box-shadow:inset 0 3px 0 var(--tone),0 6px 16px var(--tone-soft)}
@media (max-width:720px){
.bp-rep-cards{grid-template-columns:repeat(2,minmax(0,1fr))}
.bp-rep-card-v{font-size:13px}
}

/* chosen card: its icon tile keeps a visible colour (solid, white icon) on a lighter tint */
.bp-rep-card.active{background:var(--tone-soft)}
@supports (background:color-mix(in srgb,red 10%,white)){
.bp-rep-card.active{background:color-mix(in srgb,var(--tone) 7%,var(--bp-panel))}
}
.bp-rep-card.active .bp-stat-ic{background:var(--tone);color:#fff}

/* ==========================================================================================================
   DUX Digitech design system theme (tokens from dux-digitech-design-system/project/tokens/*.css)
   Iris = interactive, Cyan = data (numbers, IDs, amounts, dates in mono), Geist for UI, thin-stroke icons,
   hairlines + soft ambient shadows, one hairline iris -> cyan gradient accent, light + dark ("instrument").
   Written last so it re-maps the page's own --bp-* variables; the rules above stay as the structure.
   ========================================================================================================== */
.bp-app{
--bp-bg:#F3F4F7;--bp-panel:#FFFFFF;--bp-surface:#FFFFFF;--bp-card:#FFFFFF;
--bp-border:#E7E9EE;--bp-border-2:#DCDFE6;
--bp-text:#1A2030;--bp-text-2:#586273;--bp-muted:#8A93A3;
--bp-primary:#5C4DE6;--bp-primary-deep:#4A3CD0;--bp-primary-soft:rgba(92,77,230,.10);
--bp-teal:#0E9C8B;--bp-teal-soft:rgba(14,156,139,.12);
--bp-amber:#B0741A;--bp-amber-soft:rgba(176,116,26,.11);
--bp-red:#C8475E;--bp-red-soft:rgba(200,71,94,.09);
--bp-ok:#15916A;--bp-ok-soft:rgba(21,145,106,.10);
--bp-th:#FAFAFC;--bp-hover:rgba(92,77,230,.045);--bp-hdr:rgba(255,255,255,.82);
--bp-shadow:0 6px 26px rgba(22,28,46,.07);--bp-pop:0 10px 34px rgba(22,28,46,.10);--bp-inset:inset 0 1px 0 rgba(255,255,255,.6);
--bp-brand-glow:0 6px 18px rgba(109,94,246,.40);
--bp-grad:linear-gradient(90deg,#5C4DE6 0%,#4F9FD8 55%,#0E9C8B 100%);
--bp-grad-line:linear-gradient(90deg,rgba(92,77,230,.6) 0%,rgba(79,159,216,.6) 55%,rgba(14,156,139,.6) 100%);
--bp-ambient:radial-gradient(120% 64% at 50% -16%,rgba(92,77,230,.06),transparent 60%),radial-gradient(80% 50% at 88% 6%,rgba(14,156,139,.045),transparent 55%);
--bp-font:'Geist','Geist Variable',system-ui,-apple-system,'Segoe UI',sans-serif;
--bp-mono:'JetBrains Mono',ui-monospace,'SF Mono',Menlo,monospace;
--bp-spring:cubic-bezier(.22,1,.36,1);--bp-ease:cubic-bezier(.4,0,.2,1);
font-family:var(--bp-font);background:var(--bp-ambient),var(--bp-bg);-webkit-font-smoothing:antialiased;line-height:1.5}
[data-theme=dark] .bp-app{
--bp-bg:#0A0D13;--bp-panel:#161A25;--bp-surface:#11151E;--bp-card:linear-gradient(180deg,#181D29,#161A25);
--bp-border:#232938;--bp-border-2:#2C3344;
--bp-text:#E8EAF1;--bp-text-2:#9AA3B7;--bp-muted:#9AA3B7;
--bp-primary:#6D5EF6;--bp-primary-deep:#5B4DE0;--bp-primary-soft:rgba(109,94,246,.14);
--bp-teal:#2DD4BF;--bp-teal-soft:rgba(45,212,191,.14);
--bp-amber:#E0A85C;--bp-amber-soft:rgba(224,168,92,.11);
--bp-red:#E8738A;--bp-red-soft:rgba(232,115,138,.10);
--bp-ok:#34D39A;--bp-ok-soft:rgba(52,211,154,.10);
--bp-th:#141926;--bp-hover:rgba(109,94,246,.06);--bp-hdr:rgba(17,21,30,.80);
--bp-shadow:0 18px 50px rgba(0,0,0,.42);--bp-pop:0 14px 40px rgba(0,0,0,.40);--bp-inset:inset 0 1px 0 rgba(255,255,255,.045);
--bp-grad-line:linear-gradient(90deg,rgba(109,94,246,.6) 0%,rgba(79,159,216,.6) 55%,rgba(45,212,191,.6) 100%);
--bp-grad:linear-gradient(90deg,#6D5EF6 0%,#4F9FD8 55%,#2DD4BF 100%);
--bp-ambient:radial-gradient(120% 70% at 50% -12%,rgba(109,94,246,.16),transparent 60%),radial-gradient(90% 60% at 88% 8%,rgba(45,212,191,.07),transparent 55%)}
body.bp-active:has(.bp-app){background:var(--bp-bg,#F3F4F7)}
.bp-app :focus-visible{outline:2px solid var(--bp-primary);outline-offset:2px}
.bp-app ::selection{background:var(--bp-primary-soft)}

/* shell: sidebar + blurred header */
.bp-nav-side{background:var(--bp-surface);border-right-color:var(--bp-border)}
.bp-brand{border-top-color:var(--bp-border);font-weight:600;letter-spacing:-.01em}
.bp-nav{border-radius:12px;font-weight:500;color:var(--bp-text-2);transition:background .18s var(--bp-ease),color .18s var(--bp-ease),transform .25s var(--bp-spring)}
.bp-nav:hover{background:var(--bp-primary-soft);color:var(--bp-text);transform:translateX(3px)}
.bp-nav.active{background:var(--bp-primary-soft);color:var(--bp-primary);font-weight:600}
.bp-navbar{position:sticky;top:0;z-index:30;background:var(--bp-hdr);-webkit-backdrop-filter:blur(14px) saturate(1.4);backdrop-filter:blur(14px) saturate(1.4);border-bottom-color:var(--bp-border)}
.bp-crumb b{font-weight:600}
.bp-nb-btn,.bp-menu{border-radius:12px;border-color:var(--bp-border-2);background:var(--bp-surface);box-shadow:var(--bp-inset);transition:all .25s var(--bp-spring)}
.bp-nb-btn:hover{transform:translateY(-1px);border-color:var(--bp-primary);color:var(--bp-primary)}
.bp-avatar{background:var(--bp-primary-soft);color:var(--bp-primary);box-shadow:0 0 0 1px var(--bp-primary-soft)}
.bp-side-foot{border-top-color:var(--bp-border)}
.bp-user{color:var(--bp-text-2);font-weight:500}

/* type */
.bp-title{font-size:22px;font-weight:600;letter-spacing:-.025em}
.bp-hello{font-size:26px;font-weight:600;letter-spacing:-.025em}
.bp-grad{background:var(--bp-grad);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}
.bp-eyebrow,.bp-label,.bp-sec,.bp-card h4,.bp-field{font-size:11px;font-weight:600;letter-spacing:.08em;color:var(--bp-muted)}
.bp-field .bp-hint{letter-spacing:0}
.bp-sub,.bp-tiny,.bp-stat-l,.bp-more{color:var(--bp-muted)}
.bp-section-head{font-weight:600;color:var(--bp-primary);border-bottom-color:var(--bp-border)}

/* numbers, IDs, amounts and dates: mono + tabular, cyan */
.bp-amt,.bp-num,.bp-sr,.bp-id,.bp-stat-n,.bp-rep-card-v,.bp-datebox,.bp-pg-btn{font-family:var(--bp-mono);font-variant-numeric:tabular-nums}
.bp-amt,.bp-num,.bp-id,.bp-stat-n{color:var(--bp-teal)}
.bp-id{font-weight:500}
.bp-stat-n{font-weight:600;letter-spacing:-.02em}
.bp-rep-card-v{font-weight:600;font-size:15.5px;letter-spacing:-.02em}
.bp-sr{font-weight:400}
.bp-datebox{font-weight:500;color:var(--bp-teal)}
.bp-table .bp-num,.bp-table .bp-amt{font-size:12.5px}

/* cards: hairline + ambient shadow + lit top edge, hairline gradient accent on filter bar and tables */
.bp-card,.bp-stat,.bp-table-wrap,.bp-datebox,.bp-seg,.bp-rep-msg{background:var(--bp-card);border-color:var(--bp-border);box-shadow:var(--bp-shadow),var(--bp-inset)}
.bp-card,.bp-stat,.bp-table-wrap,.bp-rep-msg{border-radius:16px}
.bp-toolbar-card,.bp-table-wrap,.bp-dash-card{background:var(--bp-grad-line) top/100% 2px no-repeat,var(--bp-card)}
.bp-flat{background:transparent;box-shadow:none}
.bp-stat{transition:transform .25s var(--bp-spring),border-color .18s var(--bp-ease)}
.bp-stat.bp-click:hover{transform:translateY(-2px);border-color:var(--bp-primary)}
.bp-stat-ic{border-radius:10px}
.bp-stat-s{color:var(--bp-text-2)}
.bp-modal{background:var(--bp-surface);border-color:var(--bp-border);border-radius:18px;box-shadow:var(--bp-pop),var(--bp-inset)}
.bp-modal-back{background:rgba(10,13,19,.46);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
.bp-modal-head b{font-weight:600;letter-spacing:-.01em}
.bp-upload,.bp-shot{border-color:var(--bp-border-2);background:var(--bp-bg)}

/* tables */
.bp-table{font-size:13px}
.bp-table th{font-size:11px;font-weight:600;letter-spacing:.08em;color:var(--bp-muted);background:var(--bp-th);border-bottom-color:var(--bp-border)}
.bp-table td{border-bottom-color:var(--bp-border)}
.bp-table tbody tr[data-name]:hover td,.bp-table tbody tr[data-pay]:hover td,.bp-table tbody tr.bp-pickrow:hover td{background:var(--bp-hover)}
.bp-table tbody tr[data-pay]{cursor:pointer}
.bp-table .bp-empty{color:var(--bp-muted)}
.bp-table input[type=text],.bp-table input:not([type]){border-radius:10px;border-color:var(--bp-border-2);background:var(--bp-surface)}

/* inputs: 12px radius, hairline, iris focus ring */
.bp-field select,.bp-field input,.bp-field textarea,.bp-search,.bp-sel-t{border-radius:12px;border-color:var(--bp-border-2);background:var(--bp-surface);box-shadow:var(--bp-inset);color:var(--bp-text);font-weight:450;transition:border-color .25s var(--bp-ease),box-shadow .25s var(--bp-ease)}
.bp-field input:focus,.bp-field select:focus,.bp-field textarea:focus,.bp-search:focus,.bp-sel-t:focus,.bp-sel-t.open{border-color:var(--bp-primary);box-shadow:0 0 0 3px var(--bp-primary-soft)}
.bp-field input[readonly]{background:var(--bp-bg)}
.bp-date .bp-date-b{color:var(--bp-muted)}
.bp-sel-panel{background:var(--bp-surface);border-color:var(--bp-border-2);border-radius:14px;box-shadow:var(--bp-pop)}
.bp-sel-search{border-radius:10px;background:var(--bp-surface)}
.bp-sel-opt{border-radius:10px}
.bp-sel-opt:hover,.bp-sel-opt.active{background:var(--bp-hover)}
.bp-check input,.bp-pick,.bp-pick-all{accent-color:var(--bp-primary)}

/* buttons: pills; primary = iris gradient with brand glow */
.bp-btn-primary,.bp-btn-ghost{border-radius:999px;font-weight:500;min-height:40px;transition:all .25s var(--bp-spring)}
.bp-btn-primary{background:linear-gradient(150deg,var(--bp-primary),var(--bp-primary-deep));box-shadow:var(--bp-brand-glow),inset 0 1px 0 rgba(255,255,255,.22)}
.bp-btn-primary:hover:not(:disabled){filter:none;transform:translateY(-1px)}
.bp-btn-ghost{background:var(--bp-surface);border-color:var(--bp-border-2);box-shadow:var(--bp-inset);color:var(--bp-text)}
.bp-btn-ghost:hover:not(:disabled){transform:translateY(-1px);border-color:var(--bp-primary);color:var(--bp-primary)}
.bp-btn-sm{min-height:32px;padding:0 14px;border-radius:999px}
.bp-btn-wa{background:linear-gradient(150deg,var(--bp-teal),var(--bp-teal));box-shadow:none}
.bp-link{font-weight:600}
.bp-act button,.bp-icon-btn{border-radius:10px;border-color:var(--bp-border-2);background:var(--bp-surface);box-shadow:var(--bp-inset);transition:all .25s var(--bp-spring);display:inline-flex;align-items:center;justify-content:center}
.bp-act button:hover,.bp-icon-btn:hover{transform:translateY(-1px)}
.bp-act button .bp-ic{width:16px;height:16px}
.bp-btn-ghost.bp-d-delete,.bp-btn-ghost.bp-d-del{color:var(--bp-red)}
.bp-seg button{font-weight:500;border-radius:10px}
.bp-seg button.active{background:linear-gradient(150deg,var(--bp-primary),var(--bp-primary-deep));box-shadow:var(--bp-brand-glow)}

/* status tags: dot + tinted pill (DUX StatusTag): New = pending amber, Approved = iris, Completed = ok green */
.bp-pill{display:inline-flex;align-items:center;gap:6px;font-size:10.5px;font-weight:500;line-height:1;padding:4px 9px;border-radius:999px;background:var(--bp-primary-soft);color:var(--bp-primary)}
.bp-pill::before{content:"";width:5px;height:5px;border-radius:50%;background:currentColor;flex:none}
.bp-pill.amber{background:var(--bp-amber-soft);color:var(--bp-amber)}
.bp-pill.teal{background:var(--bp-ok-soft);color:var(--bp-ok)}
.bp-pill.red{background:var(--bp-red-soft);color:var(--bp-red)}
.bp-rep-sec .bp-pill::before{display:none}
.bp-gps{border-radius:12px}

/* report cards + pager */
.bp-rep-card{background:var(--bp-card);border-color:var(--bp-border);border-radius:14px;transition:border-color .18s var(--bp-ease),box-shadow .25s var(--bp-spring),background .18s var(--bp-ease)}
.bp-rep-card.tone-g{--tone:var(--bp-teal);--tone-soft:var(--bp-teal-soft)}
.bp-rep-card-l{color:var(--bp-text-2);font-weight:500}
.bp-rep-card-v,.bp-rep-card.total .bp-rep-card-v{color:var(--bp-text)}
.bp-rep-sec h3{font-weight:600;letter-spacing:-.02em}
.bp-pg-btn{border-radius:10px;border-color:var(--bp-border-2);background:var(--bp-surface);font-weight:500;font-size:12.5px}
.bp-pg-btn.active{background:linear-gradient(150deg,var(--bp-primary),var(--bp-primary-deep));border-color:transparent;box-shadow:var(--bp-brand-glow)}
.bp-pg-info{color:var(--bp-muted)}

/* icons: thin 1.7 stroke */
.bp-ic{opacity:1}
.bp-app svg.bp-ic *{stroke-width:1.7}

/* scrollbars */
.bp-app ::-webkit-scrollbar{width:10px;height:10px}
.bp-app ::-webkit-scrollbar-thumb{background:var(--bp-border-2);border-radius:10px;border:2px solid transparent;background-clip:content-box}

@media (prefers-reduced-motion:reduce){.bp-app *,.bp-app *::before{transition:none!important;animation:none!important}}

/* settings (masters) tables: first column strong, codes / numbers cyan mono, the rest secondary - not all one black */
.bp-mtable td{color:var(--bp-text-2)}
.bp-mtable td.bp-first{color:var(--bp-text);font-weight:500}
.bp-mtable td.bp-first b{font-weight:500}
.bp-mtable td.bp-num{color:var(--bp-teal)}
.bp-mtable .bp-sr{color:var(--bp-muted)}
.bp-subnav .bp-nav{color:var(--bp-text-2)}
.bp-subnav .bp-nav.active{color:var(--bp-primary)}

/* Union Bank: Union to Union copy cards + the email dialog */
.bp-u2u{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:12px;margin-bottom:14px}
.bp-uc{background:var(--bp-panel);border:1px solid var(--bp-border);border-radius:13px;padding:14px 16px;min-width:0}
.bp-uc-h{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:6px}
.bp-uc-id{margin-top:4px;font-size:12px;color:var(--bp-muted)}
.bp-uc-all{flex:0 0 auto;white-space:nowrap}
.bp-uc-l{display:flex;align-items:baseline;gap:10px;padding:6px 0;border-top:1px solid var(--bp-border);font-size:13px}
.bp-uc-k{flex:0 0 108px;font-size:10px;font-weight:700;color:var(--bp-muted);text-transform:uppercase;letter-spacing:.04em}
.bp-uc-v{flex:1;min-width:0;display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:2px 6px;margin:-2px -6px;border:0;border-radius:6px;background:transparent;color:var(--bp-text);font:inherit;text-align:left;cursor:pointer;word-break:break-word}
.bp-uc-v svg.bp-ic{flex:0 0 auto;width:13px;height:13px;opacity:.35}
.bp-uc-v:hover{background:var(--bp-primary-soft)}
.bp-uc-v:hover svg.bp-ic{opacity:.9}
.bp-uc-v.empty{color:var(--bp-muted);cursor:default}
.bp-uc-empty{grid-column:1/-1;padding:28px;text-align:center;color:var(--bp-muted)}
.bp-ml .bp-field{margin-bottom:10px}


`;

class BizPayApp {
	constructor(wrapper, page) {
		this.wrapper = wrapper;
		this.page = page;
		this.tab = "dashboard";
		this.boot = null;
		this.dashTimer = null;
		this.searchTimer = null;
		this.today = frappe.datetime.get_today();
		this.pf = this.emptyFilters(); // the Payments list's filters
		this.pg = { payments: { page: 1, size: 25 }, report: { page: 1, size: 25 }, master: { page: 1, size: 25 } }; // page + rows per page of each list
		this.prows = [];
		this.paymentRequest = 0;
		this.paymentListState = "idle";
		this.ptotal = { total: 0, amount: 0, net: 0 };
		this.sel = new Set(); // names ticked in the list
		this.kind = "pay"; // which report is open
		this.rep = this.emptyReport();
		this.master = null;
		this.formTouched = false;
		this.editing = null;
		this.injectStyle();
		this.render();
		this.initSelects();
		this.bind();
		// This page ships its own inline script and CSS. Don't reuse an old copy on the next Desk boot.
		try { localStorage.removeItem("_page:biz_pay"); } catch (_) { /* storage may be disabled */ }
		document.addEventListener("visibilitychange", () => {
			if (!document.hidden) this.resumePayments();
		});
		window.addEventListener("pageshow", (event) => {
			if (event.persisted) this.resumePayments();
		});
		frappe.router.on("change", () => {
			if (frappe.get_route()[0] !== "biz_pay") {
				this.stopDashboard();
				this.setChrome(false);
			}
		});
		this.start();
	}

	// ---- small helpers ----------------------------------------------------------------------------------

	$(selector) {
		return $(this.page.main).find(selector);
	}

	call(method, args, api = API) {
		return new Promise((resolve, reject) =>
			frappe.call({ method: api + method, args, callback: (r) => resolve(r.message), error: () => reject(new Error("call failed")) })
		);
	}

	warn(message, indicator = "red") {
		frappe.show_alert({ message, indicator }, 6);
	}

	setChrome(on) {
		document.body.classList.toggle("bp-active", on);
		this.applyTheme(on);
	}

	/** DUX light / dark. The choice is remembered per browser (shared with the other DUX pages); the desk's own theme comes back when this page is left. */
	applyTheme(on) {
		const root = document.documentElement;
		if (on) {
			if (this.deskTheme === undefined) this.deskTheme = root.getAttribute("data-theme");
			let saved = "";
			try {
				saved = window.localStorage.getItem("dux_theme") || "";
			} catch (e) {
				saved = "";
			}
			if (saved === "dark" || saved === "light") root.setAttribute("data-theme", saved);
		} else if (this.deskTheme !== undefined) {
			if (this.deskTheme === null) root.removeAttribute("data-theme");
			else root.setAttribute("data-theme", this.deskTheme);
			this.deskTheme = undefined;
		}
		this.paintThemeBtn();
	}

	paintThemeBtn() {
		const dark = document.documentElement.getAttribute("data-theme") === "dark";
		this.$(".bp-theme").html(dark ? ICONS.sun : ICONS.moon).attr("title", dark ? __("Light theme") : __("Dark theme"));
	}

	toggleTheme() {
		const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
		document.documentElement.setAttribute("data-theme", next);
		try {
			window.localStorage.setItem("dux_theme", next);
		} catch (e) {
			/* private window: the choice just is not remembered */
		}
		this.paintThemeBtn();
	}

	injectStyle() {
		if (document.getElementById("bp-style")) return;
		const style = document.createElement("style");
		style.id = "bp-style";
		style.textContent = BP_CSS;
		document.head.appendChild(style);
		if (!document.getElementById("dux-fonts")) {
			const link = document.createElement("link");
			link.id = "dux-fonts";
			link.rel = "stylesheet";
			link.href = "https://fonts.googleapis.com/css2?family=Geist:wght@300;400;450;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap";
			document.head.appendChild(link);
		}
	}

	initials() {
		const words = String(frappe.session.user_fullname || frappe.session.user || "").trim().split(/\s+/).filter(Boolean);
		return ((words[0] || "?")[0] + (words.length > 1 ? words[words.length - 1][0] : "")).toUpperCase();
	}

	// the same day last month (clamped to that month's length), as yyyy-mm-dd
	prevMonthDay() {
		const [y, m, d] = this.today.split("-").map(Number);
		const py = m === 1 ? y - 1 : y;
		const pm = m === 1 ? 12 : m - 1;
		const last = new Date(py, pm, 0).getDate();
		return `${py}-${String(pm).padStart(2, "0")}-${String(Math.min(d, last)).padStart(2, "0")}`;
	}

	// lists open on the last month up to today; Reset goes back to this
	emptyFilters() {
		return { search: "", status: "", company: "", project: "", party: "", bank: "", category: "", from_date: this.prevMonthDay(), to_date: this.today };
	}

	emptyReport() {
		return { from_date: this.prevMonthDay(), to_date: this.today, pd_company_name: "", pd_bank_name: "", pd_party_name: "", workflow_state: "", bank_name: "", ustatus: "All" };
	}

	can(kind, action) {
		return !!(this.boot && this.boot.perms[kind] && this.boot.perms[kind][action]);
	}

	// ---- a date box that always shows dd/mm/yyyy --------------------------------------------------------------

	/** A text box that takes and shows dd/mm/yyyy, with a calendar button; the value is read with dateVal(). */
	dateBox(cls, iso = "") {
		return `<span class="bp-date"><input type="text" class="bp-date-t ${cls}" inputmode="numeric" maxlength="10" autocomplete="off" value="${esc(isoToDmy(iso))}" data-last="${esc(iso)}"><input type="date" class="bp-date-n" tabindex="-1" aria-hidden="true" value="${esc(iso)}"><button type="button" class="bp-date-b" tabindex="-1" aria-label="${__("Pick a date")}">${ICONS.calendar}</button></span>`;
	}

	dateVal(selectorOrEl) {
		const el = typeof selectorOrEl === "string" ? this.$(selectorOrEl) : $(selectorOrEl);
		return dmyToIso(el.val());
	}

	setDate(selectorOrEl, iso) {
		const el = typeof selectorOrEl === "string" ? this.$(selectorOrEl) : $(selectorOrEl);
		el.val(isoToDmy(iso)).attr("data-last", iso || "");
		el.siblings(".bp-date-n").val(iso || "");
	}

	/** Tell the page a date box now holds a different valid date (or none). */
	commitDate(el) {
		const text = String(el.val() || "");
		const iso = dmyToIso(text);
		if (text && text.length < 10) return;
		if (text && !iso) return;
		if ((el.attr("data-last") || "") === iso) return;
		el.attr("data-last", iso).siblings(".bp-date-n").val(iso);
		el.trigger("bpdate");
	}

	bindDates(root) {
		root.on("input", ".bp-date-t", (e) => {
			const el = $(e.currentTarget);
			const digits = String(el.val() || "").replace(/[^\d]/g, "").slice(0, 8);
			let out = digits.slice(0, 2);
			if (digits.length > 2) out += "/" + digits.slice(2, 4);
			if (digits.length > 4) out += "/" + digits.slice(4, 8);
			el.val(out);
			this.commitDate(el);
		});
		root.on("change", ".bp-date-t", (e) => {
			// leaving the box with something that is not a date: say so and put the last good date back
			const el = $(e.currentTarget);
			const text = String(el.val() || "");
			if (text && !dmyToIso(text)) {
				this.warn(__("Enter the date as dd/mm/yyyy"));
				el.val(isoToDmy(el.attr("data-last")));
			}
		});
		root.on("click", ".bp-date-b", (e) => {
			const native = $(e.currentTarget).siblings(".bp-date-n")[0];
			if (native.showPicker) {
				try {
					native.showPicker();
				} catch (err) {
					native.focus();
				}
			} else native.focus();
		});
		root.on("change", ".bp-date-n", (e) => {
			const native = $(e.currentTarget);
			const el = native.siblings(".bp-date-t");
			el.val(isoToDmy(native.val()));
			this.commitDate(el);
		});
	}

	/** From can never be after To: each box is limited to the other, and a date that breaks it is put right. */
	coupleDates(fromSel, toSel, changed) {
		let a = this.dateVal(fromSel);
		let b = this.dateVal(toSel);
		if (a && b && a > b) {
			this.warn(__("From date cannot be after To date"));
			if (changed === "to") this.setDate(toSel, a);
			else this.setDate(fromSel, b);
			a = this.dateVal(fromSel);
			b = this.dateVal(toSel);
		}
		const from = this.$(fromSel).siblings(".bp-date-n");
		const to = this.$(toSel).siblings(".bp-date-n");
		if (a) to.attr("min", a);
		else to.removeAttr("min");
		if (b) from.attr("max", b);
		else from.removeAttr("max");
	}

	// ---- dropdowns with a search box: this page's own look instead of the browser's select ---------------------------------
	// Every <select> keeps working underneath (its value is read and its change event fires as before); what the person sees
	// is a button that opens a panel with a Search box and a scrolling list, the chosen option in the theme colour.

	initSelects() {
		this.selPanel = $(`<div class="bp-sel-panel" hidden><input class="bp-sel-search" placeholder="${__("Search...")}" autocomplete="off" aria-label="${__("Search")}"><ul class="bp-sel-list" role="listbox"></ul></div>`);
		this.$(".bp-app").append(this.selPanel);
		this.selOpen = null;
		this.selObserver = new MutationObserver(() => {
			window.clearTimeout(this.selTimer);
			this.selTimer = window.setTimeout(() => this.enhanceSelects(), 0);
		});
		this.selObserver.observe(this.$(".bp-app")[0], { childList: true, subtree: true });
		this.enhanceSelects();
		$(document)
			.off("mousedown.bpsel")
			.on("mousedown.bpsel", (e) => {
				if (this.selOpen && !$(e.target).closest(".bp-sel-panel, .bp-sel-t").length) this.closeSel();
			});
		$(window)
			.off("resize.bpsel scroll.bpsel")
			.on("resize.bpsel", () => this.placeSel());
			// the page scrolls in the window on Frappe v15 but inside .main-section on v16: scroll does not bubble, so listen in the capture phase to see both
			if (this.selScrollFn) document.removeEventListener("scroll", this.selScrollFn, true);
			this.selScrollFn = (e) => {
				if (!(e.target && this.selPanel[0] && this.selPanel[0].contains(e.target))) this.placeSel(); // the list scrolling inside the open panel does not move it
			};
			document.addEventListener("scroll", this.selScrollFn, true);
	}

	/** Give every select that has no button yet one; selects that appear later (forms, dialogs) are picked up too. */
	enhanceSelects() {
		this.$(".bp-app select").not("[data-bpsel]").each((_, el) => {
			const select = $(el).attr("data-bpsel", "1").attr("tabindex", "-1");
			select.wrap('<span class="bp-sel"></span>');
			select.after(`<button type="button" class="bp-sel-t" aria-haspopup="listbox"><span class="bp-sel-label"></span>${ICONS.chev}</button>`);
		});
		this.refreshSelects();
	}

	/** Show each button's label from its select's current value (call after a value is set from code). */
	refreshSelects() {
		this.$(".bp-app select[data-bpsel]").each((_, el) => {
			const select = $(el);
			const t = select.siblings(".bp-sel-t");
			const chosen = select.find("option:selected").first();
			const label = t.find(".bp-sel-label");
			const shown = chosen.length ? chosen.text() : "";
			if (label.text() !== shown) label.text(shown);
			t.toggleClass("ph", !select.val()).prop("disabled", !!select.prop("disabled"));
		});
	}

	bindSelects(root) {
		root.on("click", ".bp-sel-t", (e) => {
			e.preventDefault();
			this.openSel($(e.currentTarget));
		});
		root.on("click", ".bp-sel-opt", (e) => this.chooseSel($(e.currentTarget).attr("data-v")));
		root.on("input", ".bp-sel-search", (e) => this.paintSelList(String($(e.currentTarget).val() || "")));
		root.on("keydown", ".bp-sel-search", (e) => this.selKey(e));
		root.on("keydown", ".bp-sel-t", (e) => {
			if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
				e.preventDefault();
				this.openSel($(e.currentTarget));
			}
		});
	}

	openSel(trigger) {
		if (trigger.prop("disabled")) return;
		if (this.selOpen && this.selOpen.trigger[0] === trigger[0]) return this.closeSel(true);
		this.closeSel();
		this.selOpen = { select: trigger.siblings("select"), trigger };
		trigger.addClass("open");
		this.selPanel.prop("hidden", false).find(".bp-sel-search").val("");
		this.paintSelList("");
		this.placeSel();
		this.selPanel.find(".bp-sel-search").trigger("focus");
	}

	closeSel(focusTrigger) {
		if (!this.selOpen) return;
		const { trigger } = this.selOpen;
		trigger.removeClass("open");
		this.selPanel.prop("hidden", true);
		this.selOpen = null;
		if (focusTrigger) trigger.trigger("focus");
	}

	paintSelList(term) {
		if (!this.selOpen) return;
		const select = this.selOpen.select;
		const current = String(select.val() == null ? "" : select.val());
		const needle = term.toLowerCase().trim();
		const items = select
			.find("option")
			.map((_, o) => ({ v: $(o).attr("value") == null ? $(o).text() : $(o).attr("value"), t: $(o).text() }))
			.get()
			.filter((i) => !needle || i.t.toLowerCase().includes(needle));
		const list = this.selPanel.find(".bp-sel-list");
		list.html(
			items.length
				? items.map((i) => `<li class="bp-sel-opt ${i.v === current ? "selected" : ""}" data-v="${esc(i.v)}" role="option">${esc(i.t)}</li>`).join("")
				: `<li class="bp-sel-none">${__("No results")}</li>`
		);
		const start = list.find(".selected").first().length ? list.find(".selected").first() : list.find(".bp-sel-opt").first();
		start.addClass("active");
		if (start[0] && start[0].scrollIntoView) start[0].scrollIntoView({ block: "nearest" });
	}

	selKey(e) {
		const list = this.selPanel.find(".bp-sel-list");
		const opts = list.find(".bp-sel-opt");
		const at = opts.index(list.find(".bp-sel-opt.active"));
		if (e.key === "ArrowDown" || e.key === "ArrowUp") {
			e.preventDefault();
			const next = opts.eq(Math.max(0, Math.min(opts.length - 1, at + (e.key === "ArrowDown" ? 1 : -1))));
			opts.removeClass("active");
			next.addClass("active");
			if (next[0] && next[0].scrollIntoView) next[0].scrollIntoView({ block: "nearest" });
		} else if (e.key === "Enter") {
			e.preventDefault();
			const pick = list.find(".bp-sel-opt.active");
			if (pick.length) this.chooseSel(pick.attr("data-v"));
		} else if (e.key === "Escape" || e.key === "Tab") {
			this.closeSel(e.key === "Escape");
		}
	}

	chooseSel(value) {
		if (!this.selOpen) return;
		const { select } = this.selOpen;
		select.val(value).trigger("change");
		this.closeSel(true);
		this.refreshSelects();
	}

	/** The panel sits under its button (or above it when there is no room), as wide as the button. */
	placeSel() {
		if (!this.selOpen) return;
		const rect = this.selOpen.trigger[0].getBoundingClientRect();
		const below = window.innerHeight - rect.bottom;
		const above = rect.top;
		const up = below < 260 && above > below;
		this.selPanel.css({
			left: Math.max(8, rect.left),
			width: Math.max(rect.width, 220),
			top: up ? "auto" : rect.bottom + 4,
			bottom: up ? window.innerHeight - rect.top + 4 : "auto",
		});
		this.selPanel.find(".bp-sel-list").css("max-height", Math.max(120, Math.min(260, (up ? above : below) - 80)));
	}

	// ---- dialogs ----------------------------------------------------------------------------------------------

	modal(title, body, foot, cls = "") {
		const node = $(`<div class="bp-modal-back"><div class="bp-modal ${cls}">
			<div class="bp-modal-head"><b>${title}</b><button type="button" class="bp-x" aria-label="${__("Close")}">✕</button></div>
			<div class="bp-modal-body">${body}</div>
			<div class="bp-modal-foot">${foot}</div>
		</div></div>`);
		this.$(".bp-app").append(node);
		node.on("click", ".bp-x, .bp-close", () => node.remove());
		node.on("click", (e) => {
			if ($(e.target).hasClass("bp-modal-back")) node.remove();
		});
		return node;
	}

	/** A question in this page's own look (Yes in the theme colour). */
	confirm(message, onYes, onNo) {
		const node = $(`<div class="bp-modal-back bp-confirm-back"><div class="bp-modal bp-confirm" role="alertdialog">
			<div class="bp-modal-head"><b>${__("Confirm")}</b><button type="button" class="bp-x" aria-label="${__("Close")}">✕</button></div>
			<p class="bp-confirm-text">${esc(message)}</p>
			<div class="bp-modal-foot" style="justify-content:flex-end"><button type="button" class="bp-btn-ghost bp-btn-sm bp-confirm-no">${__("No")}</button><button type="button" class="bp-btn-primary bp-btn-sm bp-confirm-yes">${__("Yes")}</button></div>
		</div></div>`);
		this.$(".bp-app").append(node);
		const no = () => {
			node.remove();
			if (onNo) onNo();
		};
		node.on("click", ".bp-confirm-no, .bp-x", no);
		node.on("click", (e) => {
			if ($(e.target).hasClass("bp-modal-back")) no();
		});
		node.on("click", ".bp-confirm-yes", () => {
			node.remove();
			if (onYes) onYes();
		});
		node.find(".bp-confirm-yes").trigger("focus");
		return node;
	}

	/** What happened to each payment of a bulk action: a short message, or a list of the ones that did not go through. */
	showResults(title, results, doneText) {
		const ok = results.filter((r) => r.ok).length;
		const failed = results.filter((r) => !r.ok);
		if (!failed.length) {
			this.warn(`${doneText}: ${ok}`, "green");
			return;
		}
		const list = failed.map((r) => `<li><b>${esc(r.name)}</b> · ${esc(r.error || "")}</li>`).join("");
		this.modal(
			esc(title),
			`<p style="margin:0 0 10px">${ok ? esc(__("{0} done, {1} could not be done:", [ok, failed.length])) : esc(__("Nothing could be done:"))}</p><ul class="bp-fail">${list}</ul>`,
			`<button type="button" class="bp-btn-primary bp-close">${__("OK")}</button>`
		);
	}

	// ---- shell ---------------------------------------------------------------------------------------------------

	render() {
		$(this.page.main).html(`
			<div class="bp-app">
				<div class="bp-backdrop"></div>
				<div class="bp-shell">
					<aside class="bp-nav-side">
						<img class="bp-logo" src="${BP_LOGO}" alt="DUX Digitech">
						<div class="bp-brand">${__("Biz Pay Solutions")}</div>
						<div class="bp-nav-list"></div>
						<div class="bp-side-foot">
							<div class="bp-user">${esc(frappe.session.user_fullname || frappe.session.user)}</div>
							<button type="button" class="bp-btn-ghost bp-btn-sm bp-logout">${__("Logout")}</button>
						</div>
					</aside>
					<main class="bp-main">
						<div class="bp-navbar">
							<button type="button" class="bp-menu" aria-label="${__("Menu")}">☰</button>
							<div class="bp-crumb"><span class="bp-crumb-root">${__("Biz Pay Solutions")}</span><span class="bp-crumb-sep">›</span><b class="bp-crumb-now">${__(TITLES.dashboard)}</b></div>
							<div class="bp-spacer"></div>
							<button type="button" class="bp-nb-btn bp-theme" aria-label="${__("Theme")}"></button>
							<button type="button" class="bp-nb-btn bp-refresh" title="${__("Refresh")}" aria-label="${__("Refresh")}">${ICONS.refresh}</button>
							<span class="bp-avatar" title="${esc(frappe.session.user_fullname || frappe.session.user)}">${esc(this.initials())}</span>
						</div>
						<div class="bp-content">
							<section data-pane="dashboard">${this.dashboardHtml()}</section>
							<section data-pane="payments" hidden>${this.paymentsHtml()}</section>
							<section data-pane="form" hidden></section>
							<section data-pane="report" hidden></section>
							<section data-pane="master" hidden></section>
							<section data-pane="denied" hidden><div class="bp-card bp-denied"><h3>${__("No access")}</h3><p>${__("You do not have permission to use Biz Pay. Ask your administrator to give you a Biz Pay role.")}</p></div></section>
						</div>
					</main>
				</div>
			</div>`);
	}

	/** The sidebar shows only what this user's permissions allow. */
	renderNav() {
		const b = this.boot;
		const item = (tab, icon, label) => `<button type="button" class="bp-nav" data-tab="${tab}"><span class="bp-nav-l">${icon}${__(label)}</span></button>`;
		const reportOk = b.reports[REPORT_NAMES.pay] || b.reports[REPORT_NAMES.bank];
		const masters = MASTER_KINDS.filter((k) => b.perms[k] && b.perms[k].read);
		const html = [
			item("dashboard", ICONS.dashboard, "Dashboard"),
			item("payments", ICONS.payments, "Payments"),
			reportOk ? item("report", ICONS.report, "Report") : "",
			masters.length
				? `<button type="button" class="bp-nav bp-group" data-group="settings"><span class="bp-nav-l">${ICONS.settings}${__("Settings")}</span>${ICONS.chev}</button>
					<div class="bp-subnav" data-subnav="settings">${masters.map((k) => `<button type="button" class="bp-nav" data-tab="${k}"><span class="bp-nav-l">${__(TITLES[k])}</span></button>`).join("")}</div>`
				: "",
		].join("");
		this.$(".bp-nav-list").html(html);
		this.$(`.bp-nav[data-tab="${this.tab}"]`).addClass("active");
	}

	bind() {
		const root = $(this.page.main);
		this.bindDates(root);
		this.bindSelects(root);
		root.on("click", ".bp-nav[data-tab]", (e) => this.open($(e.currentTarget).data("tab")));
		root.on("click", ".bp-menu, .bp-backdrop", () => this.$(".bp-app").toggleClass("bp-menu-open"));
		root.on("click", ".bp-logout", () => this.confirm(__("Log out of Biz Pay?"), () => frappe.app.logout()));
		root.on("click", ".bp-refresh", () => this.refresh());
		root.on("click", ".bp-theme", () => this.toggleTheme());
		root.on("click", ".bp-group", () => {
			this.$('[data-subnav="settings"]').toggleClass("open");
			this.$(".bp-group").toggleClass("open");
		});
		root.on("click", ".bp-new-payment", () => this.showForm());
		root.on("click", ".bp-back", () => this.backToList());
		root.on("click", ".bp-goto-payments", () => this.open("payments"));

		// dashboard cards open the list on that status
		root.on("click", "[data-open-status]", (e) => {
			this.pf = this.emptyFilters();
			const key = $(e.currentTarget).data("open-status");
			if (key === "month") {
				this.pf.from_date = `${this.today.slice(0, 8)}01`;
				this.pf.to_date = this.today;
			} else {
				this.pf.status = key;
				this.pf.from_date = ""; // the card counts every date, so the list shows every date too
				this.pf.to_date = "";
			}
			this.open("payments");
		});

		// payments list
		root.on("click", ".bp-pay-retry", () => this.loadPayments(false));
		root.on("input", ".bp-pf-search", (e) => {
			window.clearTimeout(this.searchTimer);
			const term = $(e.currentTarget).val();
			this.searchTimer = window.setTimeout(() => {
				this.readFilters();
				this.pf.search = String(term || "");
				this.loadPayments(true);
			}, 350);
		});
		root.on("change", ".bp-pf-status, .bp-pf-company, .bp-pf-project, .bp-pf-party, .bp-pf-bank, .bp-pf-category", () => {
			this.readFilters();
			this.loadPayments(true);
		});
		root.on("bpdate", ".bp-pf-from, .bp-pf-to", (e) => {
			this.coupleDates(".bp-pf-from", ".bp-pf-to", $(e.currentTarget).is(".bp-pf-to") ? "to" : "from");
			this.readFilters();
			this.loadPayments(true);
		});
		root.on("click", ".bp-pf-reset", () => {
			this.pf = this.emptyFilters();
			this.syncFilters();
			this.loadPayments(true);
		});
		root.on("click", "tr[data-pay]", (e) => {
			if ($(e.target).closest("a,button,input,label").length) return;
			this.showPayment($(e.currentTarget).data("pay"));
		});
		root.on("change", ".bp-pick", (e) => {
			const name = $(e.currentTarget).data("name");
			if ($(e.currentTarget).prop("checked")) this.sel.add(name);
			else this.sel.delete(name);
			this.paintBulk();
		});
		root.on("change", ".bp-pick-all", (e) => {
			const on = $(e.currentTarget).prop("checked");
			this.prows.filter((r) => this.canPick(r)).forEach((r) => (on ? this.sel.add(r.name) : this.sel.delete(r.name)));
			this.paintRows();
			this.paintBulk();
		});
		root.on("click", ".bp-bulk-clear", () => {
			this.sel.clear();
			this.paintRows();
			this.paintBulk();
		});
		root.on("click", ".bp-bulk-approve", () => this.openApprove(this.selectedRows("New")));
		root.on("click", ".bp-bulk-utr", () => this.openUtr(this.selectedRows("Approved")));
		root.on("click", ".bp-bulk-date", () => this.openUpdateDates(this.selectedRows("New")));
		root.on("click", "[data-edit-pay]", (e) => this.editPayment($(e.currentTarget).data("edit-pay")));
		root.on("click", "[data-del-pay]", (e) => this.deletePayment($(e.currentTarget).data("del-pay")));

		this.bindForm(root);
		this.bindPager(root);
		this.bindReport(root);
		this.bindMaster(root);
	}

	open(tab) {
		this.closeSel();
		this.tab = tab;
		this.$(".bp-app").removeClass("bp-menu-open");
		this.$(".bp-nav").removeClass("active");
		this.$(`.bp-nav[data-tab="${tab}"]`).addClass("active");
		const pane = MASTER_KINDS.includes(tab) ? "master" : tab;
		this.$("[data-pane]").attr("hidden", true);
		this.$(`[data-pane="${pane}"]`).removeAttr("hidden");
		const title = TITLES[tab] || tab;
		this.page.set_title(__(title));
		this.$(".bp-crumb-now").text(__(title));
		if (tab === "dashboard") this.startDashboard();
		else this.stopDashboard();
		if (tab === "payments") {
			this.syncFilters();
			this.loadPayments(true);
		}
		if (tab === "report") this.showReport();
		if (MASTER_KINDS.includes(tab)) {
			this.$('[data-subnav="settings"]').addClass("open");
			this.$(".bp-group").addClass("open");
			this.openMaster(tab);
		}
		window.scrollTo(0, 0);
		const main = document.querySelector(".main-section"); // Frappe v16 scrolls inside this box instead of the window (no effect on v15)
		if (main) main.scrollTop = 0;
	}

	onShow() {
		this.setChrome(true);
		this.checkBizPayUpdate?.();
		if (this.boot && this.tab === "dashboard") this.startDashboard();
		this.resumePayments();
	}

	resumePayments() {
		if (!this.boot || this.tab !== "payments" || frappe.get_route()[0] !== "biz_pay") return;
		if (this.paymentListState === "loading" || this.sel.size || this.$(".bp-modal-back").length) return;
		if (this.paymentListState === "error" || !this.prows.some((r) => this.canPick(r)) || Date.now() - this.paymentsLoadedAt > 60000) {
			this.loadPayments(false);
		}
	}

	refresh() {
		const button = this.$(".bp-refresh").addClass("spin");
		window.setTimeout(() => button.removeClass("spin"), 650);
		if (this.tab === "dashboard") this.loadDashboard();
		else if (this.tab === "payments") this.loadPayments(true);
		else if (this.tab === "report") this.loadReport();
		else if (MASTER_KINDS.includes(this.tab)) this.openMaster(this.tab);
	}

	async start() {
		try {
			this.boot = await this.call("boot");
		} catch (e) {
			this.$("[data-pane]").attr("hidden", true);
			this.$('[data-pane="denied"]').removeAttr("hidden");
			this.$(".bp-nav-list").html("");
			return;
		}
		this.renderNav();
		this.fillLists();
		if (!this.can("payments", "create")) this.$(".bp-new-payment").hide();
		const restore = takeBizPayView("desk");
		if (restore?.tab === "payments") {
			this.pf.status = restore.status;
			this.open("payments");
		} else this.startDashboard();
		this.checkBizPayUpdate = watchBizPayUpdates({
			client: "desk",
			active: () => !!this.boot && frappe.get_route()[0] === "biz_pay",
			safe: () => this.safeToUpdate(),
			snapshot: () => ({ tab: this.tab, status: this.pf.status }),
		});
	}

	safeToUpdate() {
		if (!["dashboard", "payments"].includes(this.tab) || this.formTouched || this.sel.size) return false;
		if (this.paymentListState === "loading" || this.selOpen || $.active || frappe.request?.ajax_count) return false;
		if ($(".bp-modal-back, .modal.show, [role=dialog]:visible, #freeze:visible").length) return false;
		if (this.tab === "payments") {
			const defaults = this.emptyFilters();
			if (Object.keys(defaults).some((key) => key !== "status" && this.pf[key] !== defaults[key])) return false;
		}
		// A Desk refresh also affects drafts opened on another route in this same tab.
		return !Object.values(window.locals || {}).some((docs) =>
			docs && typeof docs === "object" && Object.values(docs).some((doc) => doc?.__unsaved)
		);
	}

	/** The pick lists the filters and forms use (companies, projects, parties and so on). */
	fillLists() {
		const b = this.boot;
		const opts = (list, all) => `<option value="">${all}</option>` + list.map((x) => `<option value="${esc(x)}">${esc(x)}</option>`).join("");
		const banks = [...new Set(b.company_banks.map((x) => x.bank))];
		this.$(".bp-pf-company").html(opts(b.companies, __("All companies"))).val(this.pf.company);
		this.$(".bp-pf-project").html(opts(b.projects, __("All projects"))).val(this.pf.project);
		this.$(".bp-pf-category").html(opts(b.categories, __("All categories"))).val(this.pf.category);
		this.$(".bp-pf-bank").html(opts(banks, __("All banks"))).val(this.pf.bank);
		this.$(".bp-pf-party").html(opts(b.parties, __("All parties"))).val(this.pf.party);
		this.$(".bp-rp-party").html(opts(b.parties, __("All parties"))).val(this.rep.pd_party_name); // the Report screen's own Party list (empty until that screen is opened)
		this.refreshSelects();
	}

	// ---- dashboard ----------------------------------------------------------------------------------------------

	dashboardHtml() {
		const card = (key, icon, tone, label) =>
			`<div class="bp-stat bp-click" data-open-status="${key}"><div class="bp-stat-ic ${tone}">${icon}</div><div class="bp-stat-n" data-st="${key}-n">–</div><div class="bp-stat-l">${label}</div><div class="bp-stat-s" data-st="${key}-net">&nbsp;</div></div>`;
		return `
			<div class="bp-greet">${this.greetingHtml()}</div>
			<div class="bp-stats">
				${card("New", ICONS.clock, "amber", __("New · waiting for approval"))}
				${card("Approved", ICONS.bank, "", __("Approved · waiting for UTR"))}
				${card("Completed", ICONS.check, "teal", __("Completed"))}
				${card("month", ICONS.calendar, "", __("This month (all payments)"))}
			</div>
			<div class="bp-card bp-dash-card">
				<div class="bp-dash-head"><h4><i class="bp-dot teal"></i>${__("Recent Payments")}</h4><button type="button" class="bp-btn-ghost bp-btn-sm bp-goto-payments">${__("View all")}</button></div>
				<div class="bp-table-wrap bp-flat"><table class="bp-table bp-reg"><thead><tr><th class="bp-sr">${__("Sr. No.")}</th><th>${__("Payment")}</th><th>${__("Date")}</th><th>${__("Company")}</th><th>${__("Party")}</th><th>${__("Net Amount")}</th><th>${__("Status")}</th></tr></thead><tbody data-recent></tbody></table></div>
			</div>`;
	}

	greetingHtml() {
		const hour = new Date().getHours();
		const word = hour < 12 ? __("morning") : hour < 17 ? __("afternoon") : __("evening");
		const name = frappe.session.user_fullname || frappe.session.user;
		return `<div>
				<div class="bp-eyebrow">${__("Biz Pay Solutions")} · ${__("Dashboard")}</div>
				<h2 class="bp-hello">${__("Good")} <span class="bp-grad">${esc(word)}</span>, ${esc(name)}</h2>
			</div>
			<div class="bp-greet-r"><div class="bp-today"><div class="bp-eyebrow">${__("Today")}</div><div class="bp-datebox">${esc(fmtDay(this.today))}</div></div></div>`;
	}

	startDashboard() {
		this.loadDashboard();
		if (!this.dashTimer) this.dashTimer = window.setInterval(() => this.loadDashboard(), 60000);
	}

	stopDashboard() {
		if (this.dashTimer) window.clearInterval(this.dashTimer);
		this.dashTimer = null;
	}

	async loadDashboard() {
		let d;
		try {
			d = await this.call("dashboard", { recent: 10 });
		} catch (e) {
			return;
		}
		["New", "Approved", "Completed"].forEach((s) => {
			this.$(`[data-st="${s}-n"]`).text(nf(d.states[s].count, 0));
			this.$(`[data-st="${s}-net"]`).text(money(d.states[s].net));
		});
		this.$('[data-st="month-n"]').text(nf(d.month.count, 0));
		this.$('[data-st="month-net"]').text(money(d.month.net));
		this.$("[data-recent]").html(
			d.recent.length
				? d.recent
						.map(
							(r, i) => `<tr data-pay="${esc(r.name)}"><td class="bp-sr" data-label="${__("Sr. No.")}">${i + 1}</td><td data-label="${__("Payment")}"><b class="bp-id">${esc(r.name)}</b></td><td class="bp-num" data-label="${__("Date")}">${esc(fmtDay(r.pd_date))}</td><td data-label="${__("Company")}">${esc(r.pd_company_name)}</td><td data-label="${__("Party")}">${esc(r.pd_party_name)}</td><td class="bp-amt" data-label="${__("Net Amount")}">${money(r.pd_net_amount)}</td><td data-label="${__("Status")}">${statePill(r.workflow_state)}</td></tr>`
						)
						.join("")
				: `<tr><td class="bp-empty" colspan="7">${__("No payments yet")}</td></tr>`
		);
	}

	// ---- pager: Sr. No. + page numbers for every list ---------------------------------------------------------------

	pagerBox(key) {
		return `<div class="bp-pager" data-pager="${key}" hidden></div>`;
	}

	/** Fills the pager under a list: "Showing a-b of n", rows per page, Prev / 1 2 3 ... / Next. */
	paintPager(key, total) {
		const g = this.pg[key];
		const pages = Math.max(1, Math.ceil(total / g.size));
		g.page = Math.min(Math.max(1, g.page), pages);
		const box = this.$(`[data-pager="${key}"]`);
		if (!total || total <= PAGE_SIZES[0]) return box.prop("hidden", true).html("");
		const first = (g.page - 1) * g.size + 1;
		const last = Math.min(total, g.page * g.size);
		const nums = [];
		const near = new Set([1, pages, g.page - 1, g.page, g.page + 1]);
		for (let p = 1; p <= pages; p++) {
			if (near.has(p)) nums.push(p);
			else if (nums[nums.length - 1] !== "…") nums.push("…");
		}
		const btn = (p, label, extra, dis) => `<button type="button" class="bp-pg-btn${extra || ""}" data-pager-go="${key}" data-page="${p}" ${dis ? "disabled" : ""}>${label}</button>`;
		box.prop("hidden", false).html(
			`<span class="bp-pg-info">${__("Showing {0}–{1} of {2}", [first, last, total])}</span>
			<div class="bp-pg-nav">${btn(g.page - 1, "‹ " + __("Prev"), "", g.page <= 1)}${nums.map((p) => (p === "…" ? `<span class="bp-pg-gap">…</span>` : btn(p, p, p === g.page ? " active" : ""))).join("")}${btn(g.page + 1, __("Next") + " ›", "", g.page >= pages)}</div>
			<label class="bp-pg-size-wrap">${__("Rows")}<select class="bp-pg-size" data-pager-size="${key}">${PAGE_SIZES.map((n) => `<option value="${n}" ${n === g.size ? "selected" : ""}>${n}</option>`).join("")}</select></label>`
		);
	}

	/** Moves a list to another page and repaints it. */
	pagerChanged(key) {
		if (key === "payments") this.loadPayments(false);
		else if (key === "report") this.paintReport();
		else if (key === "master") this.paintMaster();
	}

	bindPager(root) {
		root.on("click", "[data-pager-go]", (e) => {
			const key = $(e.currentTarget).attr("data-pager-go");
			this.pg[key].page = Number($(e.currentTarget).attr("data-page")) || 1;
			this.pagerChanged(key);
		});
		root.on("change", "[data-pager-size]", (e) => {
			const key = $(e.currentTarget).attr("data-pager-size");
			this.pg[key].size = Number($(e.currentTarget).val()) || 25;
			this.pg[key].page = 1;
			this.pagerChanged(key);
		});
	}

	// ---- payments list -----------------------------------------------------------------------------------------

	paymentsHtml() {
		return `
			<div class="bp-pagehead"><div><h2 class="bp-title">${__("Payments")}</h2></div>
				<button type="button" class="bp-btn-primary bp-new-payment">${ICONS.plus}${__("New Payment")}</button></div>
			<div class="bp-card bp-toolbar-card"><div class="bp-filters">
				<label class="bp-field">${__("Search")}<input class="bp-pf-search"></label>
				<label class="bp-field">${__("Status")}<select class="bp-pf-status"><option value="">${__("All statuses")}</option><option value="New">${__("New")}</option><option value="Approved">${__("Approved")}</option><option value="Completed">${__("Completed")}</option></select></label>
				<label class="bp-field">${__("Company")}<select class="bp-pf-company"></select></label>
				<label class="bp-field">${__("Project")}<select class="bp-pf-project"></select></label>
				<label class="bp-field">${__("Party")}<select class="bp-pf-party"></select></label>
				<label class="bp-field">${__("Bank")}<select class="bp-pf-bank"></select></label>
				<label class="bp-field">${__("Category")}<select class="bp-pf-category"></select></label>
				<label class="bp-field">${__("From date")}${this.dateBox("bp-pf-from")}</label>
				<label class="bp-field">${__("To date")}${this.dateBox("bp-pf-to")}</label>
				<button type="button" class="bp-btn-ghost bp-pf-reset">${__("Reset")}</button>
			</div></div>
			<div class="bp-bulk" hidden></div>
			<label class="bp-check bp-selall"><input type="checkbox" class="bp-pick-all" disabled><span>${__("Select all")}</span><small class="bp-tiny" aria-live="polite"></small></label>
			<div class="bp-table-wrap"><table class="bp-table bp-reg"><thead><tr><th class="bp-th-check"><input type="checkbox" class="bp-pick-all" aria-label="${__("Select all")}"></th><th class="bp-sr">${__("Sr. No.")}</th><th>${__("Payment")}</th><th>${__("Date")}</th><th>${__("Company")}</th><th>${__("Project")}</th><th>${__("Party")}</th><th>${__("Category")}</th><th>${__("Amount")}</th><th>${__("Net Amount")}</th><th>${__("Status")}</th><th></th></tr></thead><tbody data-payments></tbody></table></div>
			<div class="bp-more"><span class="bp-count"></span></div>${this.pagerBox("payments")}`;
	}

	syncFilters() {
		const f = this.pf;
		this.$(".bp-pf-search").val(f.search);
		this.$(".bp-pf-status").val(f.status);
		this.$(".bp-pf-company").val(f.company);
		this.$(".bp-pf-project").val(f.project);
		this.$(".bp-pf-party").val(f.party);
		this.$(".bp-pf-bank").val(f.bank);
		this.$(".bp-pf-category").val(f.category);
		this.setDate(".bp-pf-from", f.from_date);
		this.setDate(".bp-pf-to", f.to_date);
		this.coupleDates(".bp-pf-from", ".bp-pf-to");
		this.refreshSelects();
	}

	readFilters() {
		this.pf = {
			search: String(this.$(".bp-pf-search").val() || ""),
			status: String(this.$(".bp-pf-status").val() || ""),
			company: String(this.$(".bp-pf-company").val() || ""),
			project: String(this.$(".bp-pf-project").val() || ""),
			party: String(this.$(".bp-pf-party").val() || "").trim(),
			bank: String(this.$(".bp-pf-bank").val() || ""),
			category: String(this.$(".bp-pf-category").val() || ""),
			from_date: this.dateVal(".bp-pf-from"),
			to_date: this.dateVal(".bp-pf-to"),
		};
	}

	/** A row can be ticked when some bulk action could apply to it for this user. */
	canPick(r) {
		const a = this.boot ? this.boot.actions : {};
		if (Number(r.docstatus) === 2) return false;
		return (r.workflow_state === "New" && (a.Approve || this.can("payments", "write"))) || (r.workflow_state === "Approved" && a["Add UTR"]);
	}

	/** One page of the list from the server; reset = back to page 1 (a filter changed). */
	async loadPayments(reset) {
		const g = this.pg.payments;
		if (reset) g.page = 1;
		const request = ++this.paymentRequest;
		// A response to an earlier filter must never replace the current list or its checkboxes.
		this.paymentListState = "loading";
		this.prows = [];
		this.sel.clear();
		this.paintBulk();
		this.$(".bp-count").text("");
		this.$('[data-pager="payments"]').prop("hidden", true);
		this.$("[data-payments]").html(`<tr><td class="bp-empty" colspan="12">${__("Loading payments…")}</td></tr>`);
		let data;
		try {
			data = await this.call("list_payments", { ...this.pf, start: (g.page - 1) * g.size, page_length: g.size });
			if (!data || !Array.isArray(data.rows)) throw new Error("Invalid payment list");
		} catch (e) {
			if (request !== this.paymentRequest) return;
			this.paymentListState = "error";
			this.paintPickAll();
			this.$("[data-payments]").html(`<tr><td class="bp-empty" colspan="12">${__("Could not load payments.")} <button type="button" class="bp-btn-ghost bp-btn-sm bp-pay-retry">${__("Retry")}</button></td></tr>`);
			return;
		}
		if (request !== this.paymentRequest) return;
		if (!data.rows.length && data.total && g.page > 1) {
			g.page = Math.ceil(data.total / g.size); // the last page was emptied meanwhile
			return this.loadPayments(false);
		}
		this.paymentListState = "ready";
		this.paymentsLoadedAt = Date.now();
		this.prows = data.rows;
		this.pstart = (g.page - 1) * g.size;
		this.ptotal = { total: data.total, amount: data.amount, net: data.net };
		this.paintRows();
		this.paintBulk();
		this.$(".bp-count").text(this.prows.length ? `${__("{0} payment(s)", [data.total])} · ${__("Amount")} ${money(data.amount)} · ${__("Net")} ${money(data.net)}` : "");
		this.paintPager("payments", data.total);
	}

	paintRows() {
		const rows = this.prows;
		const base = this.pstart || 0;
		this.$("[data-payments]").html(
			rows.length
				? rows.map((r, i) => this.paymentRow(r, base + i + 1)).join("")
				: `<tr><td class="bp-empty" colspan="12">${__("No payments found")}</td></tr>`
		);
	}

	/** "Select all": the header box on desktop, the bar above the cards on phones. */
	paintPickAll() {
		const pickable = (this.prows || []).filter((r) => this.canPick(r));
		const ticked = pickable.filter((r) => this.sel.has(r.name)).length;
		const hint = this.paymentListState === "loading" ? __("Loading…") :
			this.paymentListState === "error" ? __("List unavailable") :
			pickable.length ? __("On this page") : __("No eligible payments");
		const label = pickable.length ? `${__("Select all")} (${pickable.length})` : __("Select all");
		this.$(".bp-pick-all")
			.prop("disabled", !pickable.length)
			.attr("title", hint)
			.attr("aria-label", `${label} · ${hint}`)
			.prop("checked", pickable.length > 0 && ticked === pickable.length)
			.prop("indeterminate", ticked > 0 && ticked < pickable.length);
		this.$(".bp-selall span").text(label);
		this.$(".bp-selall small").text(hint);
	}

	/** Only a New payment can be edited or deleted; once it is Approved (or Completed) it is final. */
	/** Delete is allowed for New and Approved payments (not Completed). */
	canDeleteState(r) {
		return !r.workflow_state || r.workflow_state === "New" || r.workflow_state === "Approved";
	}

	isNew(r) {
		return !r.workflow_state || r.workflow_state === "New";
	}

	paymentRow(r, sr) {
		const pick = this.canPick(r)
			? `<input type="checkbox" class="bp-pick" data-name="${esc(r.name)}" ${this.sel.has(r.name) ? "checked" : ""} aria-label="${__("Select")}">`
			: "";
		const edit = r.can_write && this.isNew(r) ? `<button type="button" data-edit-pay="${esc(r.name)}" title="${__("Edit")}" aria-label="${__("Edit")}">${ICONS.edit}</button>` : "";
		const del = r.can_delete && this.canDeleteState(r) ? `<button type="button" class="danger" data-del-pay="${esc(r.name)}" title="${__("Delete")}" aria-label="${__("Delete")}">${ICONS.trash}</button>` : "";
		return `<tr data-pay="${esc(r.name)}">
			<td class="bp-td-check">${pick}</td>
			<td class="bp-sr" data-label="${__("Sr. No.")}">${sr}</td>
			<td data-label="${__("Payment")}"><b class="bp-id">${esc(r.name)}</b></td>
			<td class="bp-num" data-label="${__("Date")}">${esc(fmtDay(r.pd_date))}</td>
			<td data-label="${__("Company")}">${esc(r.pd_company_name)}</td>
			<td data-label="${__("Project")}">${esc(r.pd_project_name)}</td>
			<td data-label="${__("Party")}">${esc(r.pd_party_name)}</td>
			<td data-label="${__("Category")}">${esc(r.pd_category_name)}${r.pd_sub_category_name ? ` · ${esc(r.pd_sub_category_name)}` : ""}</td>
			<td class="bp-amt" data-label="${__("Amount")}">${money(r.pd_amount)}</td>
			<td class="bp-amt" data-label="${__("Net Amount")}">${money(r.pd_net_amount)}</td>
			<td data-label="${__("Status")}">${statePill(r.workflow_state)}</td>
			<td class="bp-td-act">${edit || del ? `<div class="bp-act">${edit}${del}</div>` : ""}</td></tr>`;
	}

	selectedRows(state) {
		return this.prows.filter((r) => this.sel.has(r.name) && (!state || r.workflow_state === state));
	}

	/** The bar that appears when payments are ticked: what is selected and the actions that apply. */
	paintBulk() {
		this.paintPickAll();
		const bar = this.$(".bp-bulk");
		const chosen = this.selectedRows();
		if (!chosen.length) {
			bar.prop("hidden", true).html("");
			return;
		}
		const a = this.boot.actions;
		const news = chosen.filter((r) => r.workflow_state === "New").length;
		const approved = chosen.filter((r) => r.workflow_state === "Approved").length;
		const net = chosen.reduce((t, r) => t + Number(r.pd_net_amount || 0), 0);
		bar.prop("hidden", false).html(
			`<b>${__("{0} selected", [chosen.length])}</b><span class="bp-tiny">${__("Net")} ${money(net)}</span><span class="bp-spacer"></span>` +
				(a.Approve && news ? `<button type="button" class="bp-btn-primary bp-btn-sm bp-bulk-approve">${ICONS.check}${__("Approve ({0})", [news])}</button>` : "") +
				(a["Add UTR"] && approved ? `<button type="button" class="bp-btn-primary bp-btn-sm bp-bulk-utr">${ICONS.bank}${__("Add UTR ({0})", [approved])}</button>` : "") +
				(this.can("payments", "write") && news ? `<button type="button" class="bp-btn-ghost bp-btn-sm bp-bulk-date">${ICONS.calendar}${__("Update Date ({0})", [news])}</button>` : "") +
				`<button type="button" class="bp-btn-ghost bp-btn-sm bp-bulk-clear">${__("Clear")}</button>`
		);
	}

	// ---- one payment: details and the actions on it ------------------------------------------------------------------

	fact(label, value, wide = false) {
		const empty = value == null || value === "" || value === "—";
		return `<div class="${wide ? "bp-fact-wide" : ""}"><div class="bp-label">${label}</div><div class="bp-fact-v ${empty ? "mute" : ""}">${empty ? "—" : value}</div></div>`;
	}

	async showPayment(name) {
		let p;
		try {
			p = await this.call("get_payment", { name });
		} catch (e) {
			return;
		}
		const body = `<div class="bp-facts">
			${this.fact(__("Payment"), `<b>${esc(p.name)}</b>`)}
			${this.fact(__("Status"), statePill(p.workflow_state))}
			${this.fact(__("Date"), esc(fmtDay(p.pd_date)))}
			${this.fact(__("Company"), esc(p.pd_company_name))}
			${this.fact(__("Project"), esc(p.pd_project_name))}
			${this.fact(__("Party"), esc(p.pd_party_name))}
			${this.fact(__("Category"), esc(p.pd_category_name))}
			${this.fact(__("Sub Category"), esc(p.pd_sub_category_name))}
			${this.fact(__("TDS %"), p.pd_tds_percentage == null ? "" : esc(nf(p.pd_tds_percentage, 0) + "%"))}
			${this.fact(__("Amount"), money(p.pd_amount))}
			${this.fact(__("Net Amount"), `<b>${money(p.pd_net_amount)}</b>`)}
			${this.fact(__("Approved by Bank"), esc(p.pd_bank_name))}
			${this.fact(__("UTR Number"), esc(p.pd_utr_number))}
			${this.fact(__("UTR Date"), esc(fmtDay(p.pd_utr_date)))}
			${this.fact(__("Remark"), esc(p.pd_remark).replace(/\n/g, "<br>"), true)}
			${this.fact(__("Created by"), esc(p.owner))}
			${this.fact(__("Created on"), esc(fmtDT(p.creation)))}
		</div>`;
		const has = (a) => (p.actions || []).includes(a);
		const foot =
			(has("Approve") ? `<button type="button" class="bp-btn-primary bp-d-approve">${ICONS.check}${__("Approve")}</button>` : "") +
			(has("Add UTR") ? `<button type="button" class="bp-btn-primary bp-d-utr">${ICONS.bank}${__("Add UTR")}</button>` : "") +
			(p.can_write && this.isNew(p) ? `<button type="button" class="bp-btn-ghost bp-d-edit">${__("Edit")}</button>` : "") +
			(p.can_delete && this.canDeleteState(p) ? `<button type="button" class="bp-btn-ghost bp-d-del">${__("Delete")}</button>` : "") +
			`<button type="button" class="bp-btn-ghost bp-close">${__("Close")}</button>`;
		const node = this.modal(`${esc(p.name)} · ${esc(p.pd_party_name)}`, body, foot, "wide");
		node.on("click", ".bp-d-approve", () => {
			node.remove();
			this.openApprove([p]);
		});
		node.on("click", ".bp-d-utr", () => {
			node.remove();
			this.openUtr([p]);
		});
		node.on("click", ".bp-d-edit", () => {
			node.remove();
			this.showForm(p);
		});
		node.on("click", ".bp-d-del", () => {
			node.hide();
			this.confirmDelete(p.name, () => node.remove(), () => node.show());
		});
	}

	async editPayment(name) {
		try {
			const p = await this.call("get_payment", { name });
			if (!this.isNew(p)) return this.warn(__("{0} is {1}. Only a New payment can be edited.", [p.name, p.workflow_state]));
			this.showForm(p);
		} catch (e) {
			/* frappe has already shown the reason */
		}
	}

	deletePayment(name) {
		this.confirmDelete(name);
	}

	confirmDelete(name, onDone, onNo) {
		this.confirm(
			__("Delete {0}? This cannot be undone.", [name]),
			async () => {
				try {
					await this.call("delete_payment", { name });
				} catch (e) {
					if (onNo) onNo();
					return;
				}
				if (onDone) onDone();
				this.warn(__("{0} deleted", [name]), "green");
				this.afterChange();
			},
			onNo
		);
	}

	/** After anything changed: bring the open screen up to date. */
	afterChange() {
		if (this.tab === "payments") this.loadPayments(true);
		else if (this.tab === "dashboard") this.loadDashboard();
	}

	/** Approve New payments: say which of the company's banks pays them. */
	openApprove(rows) {
		rows = rows.filter((r) => r.workflow_state === "New");
		if (!rows.length) return this.warn(__("Select payments that are New"));
		const companies = [...new Set(rows.map((r) => r.pd_company_name))];
		if (companies.length > 1) return this.warn(__("Select payments of one company at a time ({0})", [companies.join(", ")]));
		const company = companies[0];
		const banks = this.boot.company_banks.filter((b) => b.company === company);
		if (!banks.length) return this.warn(__("No bank account is set up for {0}. Add one under Settings > Company Banks.", [company]));
		const net = rows.reduce((t, r) => t + Number(r.pd_net_amount || 0), 0);
		const table = `<table class="bp-table"><thead><tr><th></th><th>${__("Bank")}</th><th>${__("IFSC")}</th><th>${__("Branch")}</th></tr></thead><tbody>${banks
			.map((b, i) => `<tr class="bp-pickrow" data-bank="${esc(b.bank)}" style="cursor:pointer"><td><input type="radio" name="bp-bank" ${banks.length === 1 ? "checked" : ""} aria-label="${esc(b.bank)}"></td><td><b>${esc(b.bank)}</b></td><td>${esc(b.ifsc)}</td><td>${esc(b.branch)}</td></tr>`)
			.join("")}</tbody></table>`;
		const node = this.modal(
			__("Select the bank for {0}", [esc(company)]),
			`<p class="bp-sumline">${__("{0} payment(s)", [rows.length])} · ${__("Net")} <b>${money(net)}</b></p><div class="bp-table-wrap">${table}</div>`,
			`<button type="button" class="bp-btn-primary bp-do-approve" ${banks.length === 1 ? "" : "disabled"}>${__("Confirm and Approve")}</button><button type="button" class="bp-btn-ghost bp-close">${__("Cancel")}</button>`
		);
		let chosen = banks.length === 1 ? banks[0].bank : "";
		node.on("click", ".bp-pickrow", (e) => {
			node.find("input[name=bp-bank]").prop("checked", false);
			$(e.currentTarget).find("input").prop("checked", true);
			chosen = $(e.currentTarget).data("bank");
			node.find(".bp-do-approve").prop("disabled", false);
		});
		node.on("click", ".bp-do-approve", async (e) => {
			if (!chosen) return this.warn(__("Select the bank first"));
			const button = $(e.currentTarget).prop("disabled", true);
			let results;
			try {
				results = await this.call("approve", { names: rows.map((r) => r.name), bank: chosen });
			} catch (err) {
				button.prop("disabled", false);
				return;
			}
			node.remove();
			this.showResults(__("Approve"), results, __("Approved"));
			this.afterChange();
		});
	}

	/** Complete Approved payments with their UTR number and date. */
	openUtr(rows) {
		rows = rows.filter((r) => r.workflow_state === "Approved");
		if (!rows.length) return this.warn(__("Select payments that are Approved"));
		const companies = [...new Set(rows.map((r) => r.pd_company_name))];
		const banks = companies.length === 1 ? this.boot.company_banks.filter((b) => b.company === companies[0]) : [];
		const lines = rows
			.map(
				(r) => `<tr data-name="${esc(r.name)}"><td><b>${esc(r.name)}</b></td><td>${esc(r.pd_party_name)}</td><td class="bp-amt">${money(r.pd_net_amount)}</td><td>${esc(r.pd_bank_name)}</td>
				<td><input class="bp-utr-no" data-label="${__("UTR Number")}" autocomplete="off" value="${esc(r.pd_utr_number)}"></td><td>${this.dateBox("bp-utr-d", r.pd_utr_date ? String(r.pd_utr_date).slice(0, 10) : "")}</td></tr>`
			)
			.join("");
		const bankPick = banks.length
			? `<label class="bp-field">${__("Bank (for all)")}<select class="bp-utr-bank"><option value="">${__("Keep each payment's bank")}</option>${banks.map((b) => `<option value="${esc(b.bank)}">${esc(b.bank)}</option>`).join("")}</select></label>`
			: "";
		const node = this.modal(
			__("Add UTR"),
			`<div class="bp-utr-tools"><label class="bp-field">${__("Date (for all)")}${this.dateBox("bp-utr-all", this.today)}</label>${bankPick}<button type="button" class="bp-btn-ghost bp-btn-sm bp-utr-fill">${__("Fill date")}</button><button type="button" class="bp-btn-ghost bp-btn-sm bp-utr-clear">${__("Clear")}</button></div>
			<div class="bp-table-wrap"><table class="bp-table"><thead><tr><th>${__("Payment")}</th><th>${__("Party")}</th><th>${__("Net Amount")}</th><th>${__("Bank")}</th><th>${__("UTR Number")}</th><th>${__("UTR Date")}</th></tr></thead><tbody>${lines}</tbody></table></div>`,
			`<button type="button" class="bp-btn-primary bp-do-utr">${__("Confirm and Complete")}</button><button type="button" class="bp-btn-ghost bp-close">${__("Cancel")}</button>`,
			"wide"
		);
		node.on("click", ".bp-utr-fill", () => {
			const iso = dmyToIso(node.find(".bp-utr-all").val());
			if (!iso) return this.warn(__("Enter the date as dd/mm/yyyy"));
			node.find(".bp-utr-d").each((_, el) => this.setDate(el, iso));
		});
		node.on("click", ".bp-utr-clear", () => {
			node.find(".bp-utr-no").val("");
			node.find(".bp-utr-d").each((_, el) => this.setDate(el, ""));
		});
		node.on("click", ".bp-do-utr", async (e) => {
			const items = [];
			let bad = false;
			node.find("tbody tr").each((_, tr) => {
				const row = $(tr);
				const utr = String(row.find(".bp-utr-no").val() || "").trim();
				const date = dmyToIso(row.find(".bp-utr-d").val());
				if (!utr || !date) bad = true;
				items.push({ name: row.data("name"), utr_number: utr, utr_date: date, bank: String(node.find(".bp-utr-bank").val() || "") });
			});
			if (bad) return this.warn(__("Enter the UTR Number and a valid UTR Date (dd/mm/yyyy) for every payment"));
			const button = $(e.currentTarget).prop("disabled", true);
			let results;
			try {
				results = await this.call("add_utr", { items });
			} catch (err) {
				button.prop("disabled", false);
				return;
			}
			node.remove();
			this.showResults(__("Add UTR"), results, __("Completed"));
			this.afterChange();
		});
	}

	openUpdateDates(rows) {
		rows = rows.filter((r) => r.workflow_state === "New");
		if (!rows.length) return this.warn(__("Select payments that are New"));
		this.confirm(__("Set today's date ({0}) on {1} payment(s)?", [fmtDay(this.today), rows.length]), async () => {
			let results;
			try {
				results = await this.call("update_dates", { names: rows.map((r) => r.name) });
			} catch (e) {
				return;
			}
			this.showResults(__("Update Date"), results, __("Dates updated"));
			this.afterChange();
		});
	}

	// ---- the payment form (new and edit) -----------------------------------------------------------------------------

	formHtml(r) {
		const b = this.boot;
		const req = ` <span class="bp-req">*</span>`;
		const select = (name, list, value, label, required) =>
			`<label class="bp-field"><span class="bp-lbl">${label}${required ? req : ""}</span><select data-f="${name}"><option value="">${__("Select")}</option>${list.map((x) => `<option value="${esc(x)}" ${x === value ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`;
		const subs = b.sub_categories.filter((s) => s.category === r.pd_category_name).map((s) => s.name);
		const num = (name, value, label, required, extra = "") =>
			`<label class="bp-field"><span class="bp-lbl">${label}${required ? req : ""}</span><input data-f="${name}" type="number" inputmode="decimal" min="0" step="any" value="${value == null ? "" : esc(value)}" ${extra}></label>`;
		return `
			<div class="bp-pagehead"><div><h2 class="bp-title">${r.name ? esc(__("Edit {0}", [r.name])) : __("New Payment")}</h2></div>
				<button type="button" class="bp-btn-ghost bp-back">${__("Back to List")}</button></div>
			<div class="bp-card bp-panel bp-formcard">
				<div class="bp-section-head">${__("Payment Details")}</div>
				<div class="bp-grid3">
					<label class="bp-field"><span class="bp-lbl">${__("Date")}${req}</span>${this.dateBox("bp-f-date", r.pd_date ? String(r.pd_date).slice(0, 10) : this.today)}</label>
					${select("pd_company_name", b.companies, r.pd_company_name, __("Company"), true)}
					${select("pd_project_name", b.projects, r.pd_project_name, __("Project"), true)}
					${select("pd_category_name", b.categories, r.pd_category_name, __("Category"), true)}
					<label class="bp-field"><span class="bp-lbl">${__("Sub Category")}</span><select data-f="pd_sub_category_name"><option value="">${__("None")}</option>${subs.map((x) => `<option value="${esc(x)}" ${x === r.pd_sub_category_name ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label>
					${select("pd_party_name", b.parties, r.pd_party_name, __("Party"), true)}
				</div>
				<div class="bp-section-head">${__("Amount")}</div>
				<div class="bp-grid3">
					${num("pd_amount", r.pd_amount, __("Amount"), true)}
					${num("pd_tds_percentage", r.pd_tds_percentage == null ? 0 : r.pd_tds_percentage, __("TDS %"), false, 'max="100"')}
					<label class="bp-field"><span class="bp-lbl">${__("Net Amount")}</span><input data-f="net" readonly value="${r.pd_net_amount == null ? "" : esc(nf(r.pd_net_amount))}"></label>
					<label class="bp-field full"><span class="bp-lbl">${__("Remark")}</span><textarea data-f="pd_remark" rows="3">${esc(r.pd_remark)}</textarea></label>
				</div>
				<div class="bp-actions" style="margin-top:22px">
					<button type="button" class="bp-btn-primary bp-save-payment">✓ ${r.name ? __("Save Changes") : __("Save Payment")}</button>
					${r.name ? "" : `<button type="button" class="bp-btn-ghost bp-clear-payment">${__("Clear Form")}</button>`}
				</div>
			</div>`;
	}

	showForm(row) {
		const r = row || {};
		this.editing = r.name || null;
		this.formTouched = false;
		this.$('[data-pane="form"]').html(this.formHtml(r));
		this.open("form");
		this.$(".bp-crumb-now").text(r.name ? __("Edit {0}", [r.name]) : __(TITLES.form));
		this.coupleNet();
	}

	bindForm(root) {
		root.on("input change bpdate", '[data-pane="form"] [data-f], [data-pane="form"] .bp-f-date', () => {
			this.formTouched = true;
		});
		root.on("change", '[data-f="pd_category_name"]', (e) => {
			const cat = $(e.currentTarget).val();
			const subs = this.boot.sub_categories.filter((s) => s.category === cat).map((s) => s.name);
			this.$('[data-f="pd_sub_category_name"]').html(`<option value="">${__("None")}</option>` + subs.map((x) => `<option value="${esc(x)}">${esc(x)}</option>`).join(""));
		});
		root.on("input", '[data-f="pd_amount"], [data-f="pd_tds_percentage"]', () => this.coupleNet());
		root.on("click", ".bp-save-payment", () => this.savePayment());
		root.on("click", ".bp-clear-payment", () => {
			const touched = this.formTouched;
			const reset = () => this.showForm();
			if (touched) this.confirm(__("Clear everything on this form?"), reset);
			else reset();
		});
	}

	/** Net Amount = Amount - TDS % of Amount, shown as the form is filled (the server works it out again on save). */
	coupleNet() {
		const amount = Number(this.$('[data-f="pd_amount"]').val() || 0);
		const tds = Number(this.$('[data-f="pd_tds_percentage"]').val() || 0);
		const net = amount - (tds / 100) * amount;
		this.$('[data-f="net"]').val(amount ? nf(net) : "");
	}

	backToList() {
		const leave = () => {
			this.formTouched = false;
			this.open("payments");
		};
		if (this.tab === "form" && this.formTouched) this.confirm(__("Go back without saving this payment?"), leave);
		else leave();
	}

	async savePayment() {
		if (this.saving) return;
		const v = (f) => String(this.$(`[data-f="${f}"]`).val() || "").trim();
		const date = this.dateVal(".bp-f-date");
		if (!date) return this.warn(__("Enter the date as dd/mm/yyyy"));
		for (const [f, label] of [["pd_company_name", __("Company")], ["pd_project_name", __("Project")], ["pd_category_name", __("Category")], ["pd_party_name", __("Party")]]) {
			if (!v(f)) return this.warn(__("{0} is required", [label]));
		}
		if (!this.boot.parties.includes(v("pd_party_name"))) return this.warn(__("Pick the party from the list. New parties are added under Settings > Parties."));
		if (!(Number(v("pd_amount")) > 0)) return this.warn(__("Amount must be more than zero"));
		const tds = Number(v("pd_tds_percentage") || 0);
		if (tds < 0 || tds > 100) return this.warn(__("TDS % must be between 0 and 100"));
		const button = this.$(".bp-save-payment");
		this.saving = true;
		button.prop("disabled", true);
		try {
			const saved = await this.call("save_payment", {
				data: {
					name: this.editing || "",
					pd_date: date,
					pd_company_name: v("pd_company_name"),
					pd_project_name: v("pd_project_name"),
					pd_category_name: v("pd_category_name"),
					pd_sub_category_name: v("pd_sub_category_name"),
					pd_party_name: v("pd_party_name"),
					pd_amount: v("pd_amount"),
					pd_tds_percentage: v("pd_tds_percentage") || 0,
					pd_remark: this.$('[data-f="pd_remark"]').val(),
				},
			});
			this.warn(this.editing ? __("{0} saved", [saved.name]) : __("{0} created", [saved.name]), "green");
			this.formTouched = false;
			if (!this.editing) this.pf = this.emptyFilters(); // so the new payment is in the list
			this.open("payments");
		} catch (e) {
			button.prop("disabled", false);
		} finally {
			this.saving = false;
		}
	}

	// ---- report: the two existing reports, on screen, as Excel, as PDF, for print --------------------------------------------

	reportHtml() {
		const b = this.boot;
		const tab = (kind, label) => (this.repOk(kind) ? `<button type="button" class="bp-rtab" data-kind="${kind}">${label}</button>` : "");
		return `
			<div class="bp-pagehead"><div><h2 class="bp-title">${__("Report")}</h2></div>
				<div class="bp-rep-actions">
					<button type="button" class="bp-btn-ghost bp-btn-sm bp-rp-copyall" style="display:none">${ICONS.copy}${__("Copy all details")}</button>
					<button type="button" class="bp-btn-ghost bp-btn-sm bp-rp-mail" style="display:none">${ICONS.mail}${__("Email")}</button>
					<button type="button" class="bp-btn-ghost bp-btn-sm bp-rp-excel">${ICONS.download}${__("Excel")}</button>
					<button type="button" class="bp-btn-ghost bp-btn-sm bp-rp-pdf">${ICONS.file}${__("PDF")}</button>
					<button type="button" class="bp-btn-primary bp-btn-sm bp-rp-print">${ICONS.printer}${__("Print")}</button>
				</div></div>
			<div class="bp-rtabs">${tab("pay", __("Biz Pay Report"))}${tab("bank", __("Bankwise Report"))}${tab("u2u", __("Union to Union"))}</div>
			<div class="bp-card bp-toolbar-card"><div class="bp-filters bp-rfilters">
				<label class="bp-field">${__("From date")}${this.dateBox("bp-rp-from")}</label>
				<label class="bp-field">${__("To date")}${this.dateBox("bp-rp-to")}</label>
				<label class="bp-field" data-for="pay union u2u">${__("Company")}<select class="bp-rp-company"></select></label>
				<label class="bp-field" data-for="pay">${__("Bank")}<select class="bp-rp-bank"></select></label>
				<label class="bp-field" data-for="pay">${__("Party")}<select class="bp-rp-party"></select></label>
				<label class="bp-field" data-for="pay">${__("Status")}<select class="bp-rp-status"><option value="">${__("All statuses")}</option><option value="New">${__("New")}</option><option value="Approved">${__("Approved")}</option><option value="Completed">${__("Completed")}</option></select></label>
				<label class="bp-field" data-for="bank union">${__("Bank")}<select class="bp-rp-bankname"></select></label>
				<label class="bp-field" data-for="u2u">${__("Status")}<select class="bp-rp-ustatus"><option value="All">${__("All (Approved + Completed)")}</option><option value="Approved">${__("Approved")}</option><option value="Completed">${__("Completed")}</option></select></label>
				<button type="button" class="bp-btn-ghost bp-rp-reset">${__("Reset")}</button>
			</div></div>
			<div class="bp-rep-msg" hidden></div>
			<div class="bp-rep-sec bp-rep-sec-cards" hidden><h3>${__("Category-wise Net Amount")}</h3><p>${__("Click a card to see only that category in the list below")}</p></div>
			<div class="bp-rep-cards" hidden></div>
			<div class="bp-rep-sec bp-rep-sec-list"><div><h3 class="bp-rep-list-t"></h3><p class="bp-rep-list-s"></p></div></div>
			<div class="bp-u2u" style="display:none"></div>
			<div class="bp-table-wrap"><table class="bp-table"><thead data-rhead></thead><tbody data-rbody></tbody></table></div>
			<p class="bp-tiny bp-rp-count" style="margin:10px 0 0"></p>${this.pagerBox("report")}`;
	}

	showReport() {
		const pane = this.$('[data-pane="report"]');
		if (!pane.children().length) {
			pane.html(this.reportHtml());
			const banks = [...new Set(this.boot.company_banks.map((x) => x.bank))];
			const opts = (list, all) => (all ? `<option value="">${all}</option>` : "") + list.map((x) => `<option value="${esc(x)}">${esc(x)}</option>`).join("");
			this.$(".bp-rp-company").html(opts(this.boot.companies, __("All companies")));
			this.$(".bp-rp-bank").html(opts(banks, __("All banks")));
			this.$(".bp-rp-party").html(opts(this.boot.parties, __("All parties")));
			this.$(".bp-rp-bankname").html(opts([UNION_BANK, ...banks.filter((x) => x !== UNION_BANK)], ""));
			if (!this.repOk(this.kind)) this.kind = this.repOk("pay") ? "pay" : "bank";
			if (banks.includes("United Bank of India")) this.rep.bank_name = "United Bank of India";
			else this.rep.bank_name = banks[0] || "";
		}
		this.syncReport();
		this.loadReport();
	}

	syncReport() {
		const r = this.rep;
		this.$(".bp-rtab").removeClass("active").filter(`[data-kind="${this.kind}"]`).addClass("active");
		this.paintReportTools();
		this.setDate(".bp-rp-from", r.from_date);
		this.setDate(".bp-rp-to", r.to_date);
		this.$(".bp-rp-company").val(r.pd_company_name);
		this.$(".bp-rp-bank").val(r.pd_bank_name);
		this.$(".bp-rp-party").val(r.pd_party_name);
		this.$(".bp-rp-status").val(r.workflow_state);
		this.$(".bp-rp-bankname").val(r.bank_name);
		this.$(".bp-rp-ustatus").val(r.ustatus || "All");
		this.coupleDates(".bp-rp-from", ".bp-rp-to");
		this.refreshSelects();
	}

	readReport() {
		this.rep = {
			from_date: this.dateVal(".bp-rp-from"),
			to_date: this.dateVal(".bp-rp-to"),
			pd_company_name: String(this.$(".bp-rp-company").val() || ""),
			pd_bank_name: String(this.$(".bp-rp-bank").val() || ""),
			pd_party_name: String(this.$(".bp-rp-party").val() || "").trim(),
			workflow_state: String(this.$(".bp-rp-status").val() || ""),
			bank_name: String(this.$(".bp-rp-bankname").val() || ""),
			ustatus: String(this.$(".bp-rp-ustatus").val() || "All"),
		};
	}

	/** The filters that belong to the report that is open. */
	repFilters(withCategory) {
		const r = this.rep;
		const keep =
			this.kind === "pay"
				? ["from_date", "to_date", "pd_company_name", "pd_bank_name", "pd_party_name", "workflow_state"]
				: this.kind === "u2u"
					? ["from_date", "to_date"]
					: ["from_date", "to_date", "bank_name"];
		const out = {};
		keep.forEach((k) => {
			if (r[k]) out[k] = r[k];
		});
		// the Union Bank reports call the company filter "company"; Union to Union also has its own Status filter
		if (this.kind === "u2u") out.status = r.ustatus || "All";
		if ((this.kind === "u2u" || this.scope() === "union") && r.pd_company_name) out.company = r.pd_company_name;
		if (withCategory && this.kind === "pay" && this.repCat) out.pd_category_name = this.repCat; // Excel / PDF / Print match the card that is chosen
		return out;
	}

	bindReport(root) {
		root.on("click", ".bp-rtab", (e) => {
			this.kind = $(e.currentTarget).data("kind");
			this.repCat = "";
			this.syncReport();
			this.loadReport();
		});
		root.on("change", ".bp-rp-company, .bp-rp-bank, .bp-rp-party, .bp-rp-status, .bp-rp-bankname, .bp-rp-ustatus", () => {
			this.readReport();
			this.paintReportTools(); // the Union Bank selection brings its own buttons
			this.loadReport();
		});
		root.on("bpdate", ".bp-rp-from, .bp-rp-to", (e) => {
			this.coupleDates(".bp-rp-from", ".bp-rp-to", $(e.currentTarget).is(".bp-rp-to") ? "to" : "from");
			this.readReport();
			this.loadReport();
		});
		root.on("click", ".bp-rep-card", (e) => {
			const cat = String($(e.currentTarget).attr("data-cat") || "");
			this.repCat = cat && cat === this.repCat ? "" : cat; // click again (or the Total card) to see everything
			this.pg.report.page = 1;
			this.paintReport();
		});
		root.on("click", ".bp-rp-reset", () => {
			this.repCat = "";
			const bankName = this.rep.bank_name;
			this.rep = this.emptyReport();
			this.rep.bank_name = bankName;
			this.syncReport();
			this.loadReport();
		});
		root.on("click", ".bp-rp-excel", () => {
			if (this.scope() === "union") this.askCheque(__("Download Union Bank Excel"), __("Download"), (chequeNo) => this.downloadUnion(chequeNo)); // 2 files
			else this.downloadReport("export_excel", __("Excel"));
		});
		root.on("click", ".bp-rp-mail", () => this.mailStart());
		root.on("click", ".bp-rp-copyall", () => this.copyUnion());
		root.on("click", ".bp-uc-v[data-copy]", (e) => frappe.utils.copy_to_clipboard(String($(e.currentTarget).attr("data-copy"))));
		root.on("click", ".bp-uc-all", (e) => this.copyUnion(Number($(e.currentTarget).attr("data-i"))));
		root.on("click", ".bp-rp-pdf", () => this.downloadReport("export_pdf", __("PDF")));
		root.on("click", ".bp-rp-print", () => this.printReport());
	}

	async loadReport() {
		const name = REPORT_NAMES[this.kind];
		if (this.kind === "bank" && !this.rep.bank_name) {
			this.paintListHead(0, 0);
			this.$("[data-rhead]").html("");
			this.$("[data-rbody]").html(`<tr><td class="bp-empty">${__("Choose the bank")}</td></tr>`);
			return;
		}
		let data;
		try {
			data = await this.call("report", { report_name: name, filters: JSON.stringify(this.repFilters()) }, this.kind === "u2u" ? REPORTS_API : API);
		} catch (e) {
			return;
		}
		this.repData = data;
		this.pg.report.page = 1;
		this.paintReport();
	}

	/** The heading over the list: which report, which category / bank, which dates and filters. */
	paintListHead(shown, total) {
		const r = this.rep;
		const period = r.from_date || r.to_date ? `${r.from_date ? isoToDmy(r.from_date) : "…"} – ${r.to_date ? isoToDmy(r.to_date) : "…"}` : __("All dates");
		let title;
		let tag;
		const bits = [period];
		if (this.kind === "pay") {
			title = __("Payment List");
			tag = this.repCat || __("All categories");
			[r.pd_company_name, r.pd_bank_name, r.pd_party_name, r.workflow_state].filter(Boolean).forEach((x) => bits.push(x));
		} else if (this.kind === "u2u") {
			title = __("Union to Union");
			tag = r.ustatus === "Approved" || r.ustatus === "Completed" ? r.ustatus : __("Approved + Completed");
			if (this.u2u && this.u2u.total) bits.push(money(this.u2u.total));
			if (r.pd_company_name) bits.push(r.pd_company_name);
		} else {
			title = __("Bankwise Payment File");
			tag = r.bank_name || "";
		}
		bits.unshift(this.repCat && shown !== total ? __("{0} of {1} record(s)", [shown, total]) : __("{0} record(s)", [total]));
		this.$(".bp-rep-list-t").html(`${esc(title)}${tag ? ` <span class="bp-pill">${esc(tag)}</span>` : ""}`);
		this.$(".bp-rep-list-s").text(bits.join(" · "));
	}

	/** Category cards (Biz Pay Report) over the table; the chosen card filters the rows below it. */
	paintReport() {
		if (this.kind === "u2u") return this.paintUnion();
		this.$(".bp-u2u").toggle(false);
		this.$(".bp-table-wrap, .bp-rp-count").toggle(true);
		const data = this.repData || { columns: [], rows: [] };
		// the Bankwise screen leaves out the fixed "Code" column (it is always C); the Excel / PDF / Print file still carries it
		// (the Union Bank table has its own "Sr. No." column too; this screen already numbers the rows)
		const cols = (data.columns || []).filter((col) => !(this.kind === "bank" && ["code", "sr. no.", "sr no", "sr. no", "sr.no."].includes(String(col.label || "").trim().toLowerCase())));
		const all = data.rows || [];
		const hasCats = this.kind === "pay" && all.every((r) => "pd_category_name" in r && "pd_net_amount" in r);
		let rows = all;
		if (hasCats) {
			const sums = new Map();
			let total = 0;
			all.forEach((r) => {
				const cat = r.pd_category_name || "Others";
				const amt = Number(r.pd_net_amount) || 0;
				total += amt;
				const cur = sums.get(cat) || { n: 0, amt: 0 };
				sums.set(cat, { n: cur.n + 1, amt: cur.amt + amt });
			});
			if (this.repCat && !sums.has(this.repCat)) this.repCat = ""; // that category has no rows in this selection any more
			const tones = ["p", "t", "a", "b", "r"]; // each card has its own colour; its icon, hover, chosen outline and bar all use it
			const card = (cat, label, amt, n, extra, icon, tone, share) => `<button type="button" class="bp-rep-card tone-${tone}${extra}" data-cat="${esc(cat)}"><span class="bp-stat-ic">${icon}</span><span class="bp-rep-card-v">${money(amt)}</span><span class="bp-rep-card-l">${esc(label)}</span><span class="bp-rep-card-n">${n} ${__("payment(s)")}${share == null ? "" : ` · ${share}%`}</span></button>`;
			this.$(".bp-rep-cards")
				.prop("hidden", !all.length)
				.html(
					card("", __("Total Net Amount"), total, all.length, ` total${this.repCat ? "" : " active"}`, ICONS.report, "g", null) +
						[...sums.entries()]
							.sort((a, b) => b[1].amt - a[1].amt)
							.map(([cat, v], i) => card(cat, cat, v.amt, v.n, this.repCat === cat ? " active" : "", ICONS.payments, tones[i % tones.length], total ? Math.round((v.amt / total) * 100) : 0))
							.join("")
				);
			this.$(".bp-rep-sec-cards").prop("hidden", !all.length);
			this.$(".bp-rep-msg").prop("hidden", true).html("");
			if (this.repCat) rows = all.filter((r) => (r.pd_category_name || "Others") === this.repCat);
		} else {
			this.repCat = "";
			this.$(".bp-rep-cards").prop("hidden", true).html("");
			this.$(".bp-rep-sec-cards").prop("hidden", true);
			this.$(".bp-rep-msg").prop("hidden", !data.message).html(data.message || "");
		}
		const cell = (value, col) => {
			if (value == null || value === "") return "";
			if (col.fieldtype === "Date") return `<span class="bp-num">${esc(fmtDay(value))}</span>`;
			if (["Currency", "Float"].includes(col.fieldtype) && !isNaN(Number(value))) return `<span class="bp-amt">${nf(value)}</span>`;
			if (col.fieldtype === "Int" && !isNaN(Number(value))) return nf(value, 0);
			if (col.fieldtype === "Percent" && !isNaN(Number(value))) return `${nf(value, 0)}%`;
			if (typeof value === "number") return nf(value, 2);
			if (/^₹\s?[\d,]+(\.\d+)?$/.test(String(value))) return `<span class="bp-amt">${esc(value)}</span>`; // amounts the report sends as text stay on one line
			return esc(value);
		};
		this.paintListHead(rows.length, all.length);
		const g = this.pg.report;
		const pages = Math.max(1, Math.ceil(rows.length / g.size));
		g.page = Math.min(Math.max(1, g.page), pages);
		const base = (g.page - 1) * g.size;
		const pageRows = rows.slice(base, base + g.size);
		this.$("[data-rhead]").html(`<tr><th class="bp-sr">${__("Sr. No.")}</th>${cols.map((c) => `<th>${esc(c.label)}</th>`).join("")}</tr>`);
		this.$("[data-rbody]").html(
			pageRows.length
				? pageRows.map((r, i) => `<tr><td class="bp-sr" data-label="${__("Sr. No.")}">${base + i + 1}</td>${cols.map((c) => `<td data-label="${esc(c.label)}">${cell(r[c.fieldname], c)}</td>`).join("")}</tr>`).join("")
				: `<tr><td class="bp-empty" colspan="${cols.length + 1}">${__("No records in this selection")}</td></tr>`
		);
		this.paintPager("report", rows.length);
		this.$(".bp-rp-count").text(this.repCat ? __("{0} of {1} record(s) — {2}", [rows.length, all.length, this.repCat]) : __("{0} record(s)", [all.length]));
	}

	/** Excel and PDF are made by the server from the same report and filters; the file is saved by the browser. */
	async downloadReport(method, label) {
		this.readReport();
		const body = new URLSearchParams({ report_name: REPORT_NAMES[this.kind], filters: JSON.stringify(this.repFilters(true)) });
		this.warn(__("Preparing the {0} file…", [label]), "blue");
		try {
			const response = await fetch(`/api/method/${API}${method}`, {
				method: "POST",
				headers: { "X-Frappe-CSRF-Token": frappe.csrf_token, "Content-Type": "application/x-www-form-urlencoded", Accept: "*/*" },
				body,
			});
			if (!response.ok) throw new Error("download failed");
			const blob = await response.blob();
			const disposition = response.headers.get("Content-Disposition") || "";
			const named = disposition.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
			const link = document.createElement("a");
			link.href = URL.createObjectURL(blob);
			link.download = named ? decodeURIComponent(named[1]) : `biz-pay-report.${method === "export_pdf" ? "pdf" : "xlsx"}`;
			document.body.appendChild(link);
			link.click();
			link.remove();
			window.setTimeout(() => URL.revokeObjectURL(link.href), 4000);
		} catch (e) {
			this.warn(__("The {0} file could not be created. Check the connection and try again.", [label]));
		}
	}

	/** Opens the printable page in a new tab and starts the print dialog. */
	async printReport() {
		this.readReport();
		const win = window.open("", "_blank"); // opened straight from the click so the browser does not block it
		if (!win) return this.warn(__("Allow pop-ups for this site to print the report."));
		win.document.write(`<p style="font-family:Arial;color:#555;padding:20px">${__("Preparing the report…")}</p>`);
		try {
			const data = await this.call("print_report", { report_name: REPORT_NAMES[this.kind], filters: JSON.stringify(this.repFilters(true)) });
			win.document.open();
			win.document.write(data.html);
			win.document.close();
			win.focus();
			window.setTimeout(() => win.print(), 400);
		} catch (e) {
			win.close();
		}
	}

	// ---- Union Bank: the 2 Excel files, the email to the bank manager, and the Union to Union copy list -----------------------
	// Same server code as the desk reports (bankfiles.py / bank_mail.py / Bizpay Union to Union Report); this is only the screen for it.

	/** Which controls the open report needs: pay, bank, union (Bankwise with the Union Bank selection) or u2u. */
	scope() {
		return this.kind === "bank" && UNION_BANKS.includes(this.rep.bank_name) ? "union" : this.kind;
	}

	/** Union to Union is open to whoever may open the Bankwise report. */
	repOk(kind) {
		const reports = (this.boot && this.boot.reports) || {};
		return kind === "u2u" ? !!reports[REPORT_NAMES.bank] : !!reports[REPORT_NAMES[kind]];
	}

	/** Same people as the server allows (bank_mail.py): Biz Pay Admin and System Manager. */
	canMail() {
		return frappe.user.has_role("System Manager") || frappe.user.has_role("Biz Pay Admin");
	}

	/** Only the filters and buttons of the open report. */
	paintReportTools() {
		const scope = this.scope();
		this.$(".bp-rfilters [data-for]").each((_, el) => $(el).toggle(String($(el).data("for")).split(" ").includes(scope)));
		this.$(".bp-rp-mail").toggle(scope === "union" && this.canMail());
		this.$(".bp-rp-copyall").toggle(scope === "u2u");
		this.$(".bp-rp-excel, .bp-rp-pdf, .bp-rp-print").toggle(scope !== "u2u");
		this.$(".bp-rp-excel").html(`${ICONS.download}${scope === "union" ? __("Excel (2 files)") : __("Excel")}`);
	}

	/** The cheque number is printed on the bank letter and in the upload file's name; then next(chequeNo) runs. */
	askCheque(title, goLabel, next) {
		const node = this.modal(
			esc(title),
			`<label class="bp-field">${__("Cheque No.")}<input type="text" class="bp-chq" autocomplete="off"><span class="bp-hint">${esc(__("Printed on the bank letter and in the upload file's name. Leave empty if there is none."))}</span></label>`,
			`<button type="button" class="bp-btn-ghost bp-close">${__("Cancel")}</button><button type="button" class="bp-btn-primary bp-chq-go">${esc(goLabel)}</button>`
		);
		const go = () => {
			const value = String(node.find(".bp-chq").val() || "").trim();
			node.remove();
			next(value);
		};
		node.on("click", ".bp-chq-go", go);
		node.on("keydown", ".bp-chq", (e) => {
			if (e.key === "Enter") {
				e.preventDefault();
				go();
			}
		});
		node.find(".bp-chq").trigger("focus");
	}

	/** What the bank files and the mail are built from: the dates and company on screen (+ the cheque number). */
	unionBase(chequeNo) {
		this.readReport();
		const r = this.rep;
		return { from_date: r.from_date || "", to_date: r.to_date || "", company: r.pd_company_name || "", cheque_no: chequeNo || "" };
	}

	/** One Excel file from bankfiles.py, saved by the browser under the name the server gives it. */
	async fetchBankFile(method, args) {
		try {
			const response = await fetch(FILES_API + method + "?" + new URLSearchParams(args), { credentials: "same-origin" });
			if (!response.ok) {
				let text = __("The file could not be created.");
				try {
					const j = JSON.parse(await response.text());
					if (j._server_messages) text = JSON.parse(j._server_messages).map((m) => JSON.parse(m).message).join(" ");
					else if (j.exception) text = String(j.exception).split(": ").slice(1).join(": ") || text;
				} catch (e) {
					/* not json: the general message stays */
				}
				this.warn(esc(text.replace(/<[^>]+>/g, " ")));
				return false;
			}
			const disposition = response.headers.get("Content-Disposition") || "";
			const named = disposition.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
			const blob = await response.blob();
			const link = document.createElement("a");
			link.href = URL.createObjectURL(blob);
			link.download = named ? decodeURIComponent(named[1]) : "bizpay-union.xlsx";
			document.body.appendChild(link);
			link.click();
			link.remove();
			window.setTimeout(() => URL.revokeObjectURL(link.href), 5000);
			return true;
		} catch (e) {
			this.warn(__("The file could not be created. Check the connection and try again."));
			return false;
		}
	}

	/** Both files: the bank letter, then the bulk-upload sheet. */
	async downloadBankFiles(base) {
		if (!(await this.fetchBankFile("download_letter", base))) return false;
		await new Promise((resolve) => window.setTimeout(resolve, 900)); // browsers ask once before saving a second file
		return this.fetchBankFile("download_upload", base);
	}

	async downloadUnion(chequeNo) {
		this.warn(__("Preparing the 2 Excel files…"), "blue");
		if (await this.downloadBankFiles(this.unionBase(chequeNo))) this.warn(__("2 Excel files downloaded"), "green");
	}

	mailStart() {
		this.askCheque(__("Email Union Bank files"), __("Next"), (chequeNo) => {
			const base = this.unionBase(chequeNo);
			frappe.call({
				method: MAIL_API + "mail_info",
				args: base,
				freeze: true,
				freeze_message: __("Preparing the files…"),
				callback: (r) => {
					if (r.message) this.mailDialog(base, r.message);
				},
			});
		});
	}

	/** To / CC / subject / message, and how it goes: my mailbox, the shared account, or my Gmail / Outlook opened with everything filled in. */
	mailDialog(base, info) {
		const s = info.sender;
		const own = !!s.own_account;
		const via = [];
		if (own) via.push(["own", `${__("My mailbox")} (${s.email}) - ${__("sent directly")}`]);
		if (s.shared_email) via.push(["shared", `${__("Shared account")} (${s.shared_email}) - ${__("sent directly; replies come to you, you get a copy")}`]);
		via.push(["gmail", __("My Gmail - opens Gmail; attach the 2 downloaded files")]);
		via.push(["outlook", __("My Outlook - opens Outlook; attach the 2 downloaded files")]);
		let remembered = "";
		try {
			remembered = window.localStorage.getItem("bp_mail_via") || "";
		} catch (e) {
			remembered = "";
		}
		const start = own ? "own" : via.some((x) => x[0] === remembered) ? remembered : "gmail";
		const goLabel = (key) => (key === "gmail" ? __("Open Gmail") : key === "outlook" ? __("Open Outlook") : __("Send email"));
		const files = info.files.map((x) => `${esc(x.name)} (${Math.max(1, Math.round(x.size / 1024))} KB)`).join("<br>");
		const node = this.modal(
			esc(__("Email Union Bank files")),
			`<div class="bp-ml">
				<p style="margin:0 0 12px"><b>${esc(info.count)}</b> ${__("payments")} · <b>₹ ${esc(info.total_text)}</b><br><span class="bp-tiny">${files}</span></p>
				<label class="bp-field">${__("Send via")}<select class="bp-ml-via">${via.map((x) => `<option value="${x[0]}"${x[0] === start ? " selected" : ""}>${esc(x[1])}</option>`).join("")}</select></label>
				<label class="bp-field">${__("To (bank manager)")}<input type="text" class="bp-ml-to" autocomplete="off" value="${esc(info.to)}"><span class="bp-hint">${esc(__("Several addresses: separate with a comma"))}</span></label>
				<label class="bp-field">${__("CC")}<input type="text" class="bp-ml-cc" autocomplete="off"></label>
				<label class="bp-field">${__("Subject")}<input type="text" class="bp-ml-subject" autocomplete="off" value="${esc(info.subject)}"></label>
				<label class="bp-field">${__("Message")}<textarea class="bp-ml-msg" rows="6">${esc(info.message)}</textarea></label>
			</div>`,
			`<button type="button" class="bp-btn-ghost bp-close">${__("Cancel")}</button><button type="button" class="bp-btn-primary bp-ml-go">${esc(goLabel(start))}</button>`
		);
		node.on("change", ".bp-ml-via", (e) => node.find(".bp-ml-go").text(goLabel(String($(e.currentTarget).val()))));
		node.on("click", ".bp-ml-go", () => this.mailGo(node, base, info));
	}

	mailGo(node, base, info) {
		const v = {
			via: String(node.find(".bp-ml-via").val() || ""),
			to: String(node.find(".bp-ml-to").val() || "").trim(),
			cc: String(node.find(".bp-ml-cc").val() || "").trim(),
			subject: String(node.find(".bp-ml-subject").val() || "").trim(),
			message: String(node.find(".bp-ml-msg").val() || ""),
		};
		if (!v.to) return this.warn(__("Enter the bank manager's email address."));
		if (!v.subject) return this.warn(__("Enter a subject."));
		try {
			window.localStorage.setItem("bp_mail_via", v.via);
		} catch (e) {
			/* private window: the choice is just not remembered */
		}
		const done = (title, body) => this.modal(esc(title), body, `<button type="button" class="bp-btn-primary bp-close">${__("OK")}</button>`);
		if (v.via === "gmail" || v.via === "outlook") {
			// links cannot carry attachments: the mail opens filled in and the 2 files are downloaded to be attached by hand
			const q = (params) => Object.entries(params).filter(([, x]) => x).map(([k, x]) => `${k}=${encodeURIComponent(x)}`).join("&");
			const url =
				v.via === "gmail"
					? "https://mail.google.com/mail/?" + q({ view: "cm", fs: "1", to: v.to, cc: v.cc, su: v.subject, body: v.message })
					: "https://outlook.office.com/mail/deeplink/compose?" + q({ to: v.to, cc: v.cc, subject: v.subject, body: v.message });
			window.open(url, "_blank", "noopener"); // first, while the click still counts as a user action
			node.remove();
			done(
				v.via === "gmail" ? __("Gmail is opening") : __("Outlook is opening"),
				`<p style="margin:0 0 8px">${esc(__("Attach the 2 Excel files that are downloading now, then press Send in your mailbox:"))}</p><p style="margin:0">${info.files.map((x) => esc(x.name)).join("<br>")}</p>`
			);
			this.downloadBankFiles(base);
			return;
		}
		frappe.call({
			method: MAIL_API + "send_union_files",
			args: Object.assign({}, base, { to: v.to, cc: v.cc, subject: v.subject, message: v.message, use_shared: v.via === "shared" ? 1 : 0 }),
			freeze: true,
			freeze_message: __("Sending…"),
			callback: (r) => {
				const m = r.message || {};
				if (m.sent) {
					node.remove();
					done(__("Email sent"), `<p style="margin:0 0 8px">${esc(__("Sent to"))} <b>${esc(m.to.join(", "))}</b><br>${esc(__("From"))}: ${esc(m.from)}</p><p style="margin:0">${m.files.map(esc).join("<br>")}</p>`);
				} else if (m.needs_account) {
					done(__("Not sent"), `<p style="margin:0">${esc(m.message)}</p>`);
				}
			},
		});
	}

	/** Union to Union: the report's lines are one block per payment (first line carries the payment id, a blank line ends it). */
	paintUnion() {
		const rows = (this.repData && this.repData.rows) || [];
		const blocks = [];
		let current = null;
		let total = 0;
		rows.forEach((r) => {
			if (r.details === "Total") {
				total = Number(r.amount) || 0;
				return;
			}
			if (!r.details) {
				current = null;
				return;
			}
			if (r.payment) {
				current = { head: r, lines: [] };
				blocks.push(current);
			}
			if (current) current.lines.push(String(r.details));
		});
		this.u2u = { blocks, total };
		this.$(".bp-rep-cards, .bp-rep-sec-cards, .bp-rep-msg").prop("hidden", true);
		this.$(".bp-table-wrap, .bp-rp-count").toggle(false);
		this.$('[data-pager="report"]').prop("hidden", true).html("");
		this.paintListHead(blocks.length, blocks.length);
		this.$(".bp-u2u")
			.toggle(true)
			.html(blocks.length ? blocks.map((b, i) => this.unionCard(b, i)).join("") : `<div class="bp-uc-empty">${esc(__("No Union to Union payments in this selection"))}</div>`);
	}

	/** One payment: its lines, each copied on a click, and Copy all for the whole block. */
	unionCard(block, i) {
		const h = block.head;
		const lines = block.lines
			.map((text) => {
				const m = /^([^:]+?)\s*:\s*(.*)$/.exec(text);
				const key = m ? m[1].trim() : "";
				const value = m ? m[2].trim() : text;
				const val = value
					? `<button type="button" class="bp-uc-v" data-copy="${esc(value)}" title="${esc(__("Click to copy"))}"><span>${esc(value)}</span>${ICONS.copy}</button>`
					: `<span class="bp-uc-v empty">—</span>`;
				return `<div class="bp-uc-l"><span class="bp-uc-k">${esc(key)}</span>${val}</div>`;
			})
			.join("");
		const where = [fmtDay(h.pd_date), h.pd_company_name, h.pd_project_name].filter(Boolean).map(esc).join(" · ");
		return `<div class="bp-uc"><div class="bp-uc-h"><div><b>${esc(h.payment)}</b> ${statePill(h.workflow_state)}<div class="bp-uc-id">${where}</div></div><button type="button" class="bp-btn-ghost bp-btn-sm bp-uc-all" data-i="${i}">${ICONS.copy}${__("Copy all")}</button></div>${lines}</div>`;
	}

	/** Copy all lines of one payment (index) or of every payment on screen. */
	copyUnion(index) {
		const blocks = (this.u2u && this.u2u.blocks) || [];
		const picked = index == null ? blocks : blocks.slice(index, index + 1);
		const text = picked.map((b) => b.lines.join("\n")).join("\n\n").trim();
		if (!text) return this.warn(__("Nothing to copy"), "orange");
		frappe.utils.copy_to_clipboard(text);
	}

	// ---- settings: the masters ------------------------------------------------------------------------------------------

	async openMaster(kind) {
		let data;
		try {
			data = await this.call("master_list", { kind });
		} catch (e) {
			return;
		}
		this.master = { kind, ...data };
		const m = this.master;
		const cols = m.fields.slice(0, 6);
		m.cols = cols;
		const pane = this.$('[data-pane="master"]');
		pane.html(`
			<div class="bp-pagehead"><div><h2 class="bp-title">${__(TITLES[kind])}</h2></div>
				<div class="bp-rep-actions"><input class="bp-search bp-master-search" placeholder="${__("Search…")}" style="min-width:200px">
				${m.perms.create ? `<button type="button" class="bp-btn-primary bp-btn-sm bp-master-add">${ICONS.plus}${__("Add")}</button>` : ""}</div></div>
			<div class="bp-table-wrap"><table class="bp-table bp-mtable"><thead><tr><th class="bp-sr">${__("Sr. No.")}</th>${cols.map((c) => `<th>${esc(c.label)}</th>`).join("")}<th></th></tr></thead><tbody data-mrows></tbody></table></div>
			<p class="bp-tiny bp-m-count" style="margin:10px 0 0"></p>${this.pagerBox("master")}`);
		this.pg.master.page = 1;
		this.paintMaster();
	}

	paintMaster() {
		const m = this.master;
		const term = String(this.$(".bp-master-search").val() || "").toLowerCase().trim();
		const rows = m.rows.filter((r) => !term || m.cols.some((c) => String(r[c.fieldname] == null ? "" : r[c.fieldname]).toLowerCase().includes(term)) || r.name.toLowerCase().includes(term));
		// numbers and codes (account no., IFSC, mobile ...) are data: cyan mono, like everywhere else
		const idLike = (c) => ["Int", "Float", "Currency", "Percent"].includes(c.fieldtype) || /(account (number|no)|ifsc|mobile|phone|contact|code|pan|gst)/i.test(c.label || "") || (!/name/i.test(c.fieldname) && /(_number|_no|_code|ifsc|mobile|phone)/i.test(c.fieldname));
		const fmt = (c, v) => (v == null || v === "" ? "—" : ["Int", "Float", "Currency", "Percent"].includes(c.fieldtype) ? esc(nf(v, c.fieldtype === "Int" ? 0 : 2)) : esc(v));
		const g = this.pg.master;
		const pages = Math.max(1, Math.ceil(rows.length / g.size));
		g.page = Math.min(Math.max(1, g.page), pages);
		const base = (g.page - 1) * g.size;
		this.$("[data-mrows]").html(
			rows.length
				? rows
						.slice(base, base + g.size)
						.map(
							(r, i) => `<tr><td class="bp-sr" data-label="${__("Sr. No.")}">${base + i + 1}</td>${m.cols.map((c, ci) => `<td class="${[ci === 0 ? "bp-first" : "", idLike(c) ? "bp-num" : "", c.fieldtype === "Small Text" ? "bp-wrap" : ""].filter(Boolean).join(" ")}">${fmt(c, r[c.fieldname])}</td>`).join("")}<td><div class="bp-act">${m.perms.write ? `<button type="button" data-m-edit="${esc(r.name)}" title="${__("Edit")}" aria-label="${__("Edit")}">${ICONS.edit}</button>` : ""}${m.perms.delete ? `<button type="button" class="danger" data-m-del="${esc(r.name)}" title="${__("Delete")}" aria-label="${__("Delete")}">${ICONS.trash}</button>` : ""}</div></td></tr>`
						)
						.join("")
				: `<tr><td class="bp-empty" colspan="${m.cols.length + 2}">${__("Nothing here yet")}</td></tr>`
		);
		this.$(".bp-m-count").text(__("{0} of {1}", [rows.length, m.rows.length]));
		this.paintPager("master", rows.length);
	}

	bindMaster(root) {
		root.on("input", ".bp-master-search", () => {
			this.pg.master.page = 1;
			this.paintMaster();
		});
		root.on("click", ".bp-master-add", () => this.masterForm());
		root.on("click", "[data-m-edit]", (e) => this.masterForm(this.master.rows.find((r) => r.name === $(e.currentTarget).data("m-edit"))));
		root.on("click", "[data-m-del]", (e) => {
			const name = $(e.currentTarget).data("m-del");
			this.confirm(__("Delete {0}? This cannot be undone.", [name]), async () => {
				try {
					await this.call("master_delete", { kind: this.master.kind, name });
				} catch (err) {
					return;
				}
				this.warn(__("{0} deleted", [name]), "green");
				this.openMaster(this.master.kind);
				this.reloadBoot();
			});
		});
		// bank and branch follow the IFSC code, as on the desk forms
		root.on("input", '[data-m$="ifsc_code"]', (e) => this.lookupIfsc($(e.currentTarget)));
	}

	/** The pick-list for a Link field of a master form. */
	linkOptions(doctype) {
		const b = this.boot;
		return { "Company Details BPS": b.companies, "Project Details BPS": b.projects, "Category Details BPS": b.categories }[doctype] || [];
	}

	async masterForm(row) {
		const m = this.master;
		const kind = m.kind;
		const editing = !!(row && row.name);
		const key = m.autoname && m.autoname.startsWith("field:") ? m.autoname.slice(6) : null;
		if (["parties", "company_banks"].includes(kind) && !this.bankNames) {
			try {
				this.bankNames = this.can("banks", "read") ? (await this.call("master_list", { kind: "banks" })).rows.map((r) => r.name) : [];
			} catch (e) {
				this.bankNames = [];
			}
		}
		const field = (f) => {
			const v = row ? row[f.fieldname] : "";
			const readonly = f.read_only || (editing && f.fieldname === key);
			const req = f.reqd || f.fieldname === key ? ` <span class="bp-req">*</span>` : "";
			const label = `<span class="bp-lbl">${esc(f.label)}${req}</span>`;
			const ro = readonly ? "readonly" : "";
			if (f.fieldtype === "Link") {
				const list = this.linkOptions(f.options);
				return `<label class="bp-field">${label}<select data-m="${f.fieldname}" ${readonly ? "disabled" : ""}><option value="">${__("Select")}</option>${list.map((x) => `<option value="${esc(x)}" ${x === v ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`;
			}
			if (f.fieldtype === "Small Text" || f.fieldtype === "Text") return `<label class="bp-field full">${label}<textarea data-m="${f.fieldname}" rows="2" ${ro}>${esc(v)}</textarea></label>`;
			if (["Int", "Float", "Currency", "Percent"].includes(f.fieldtype)) return `<label class="bp-field">${label}<input data-m="${f.fieldname}" type="number" step="any" value="${v == null ? "" : esc(v)}" ${ro}></label>`;
			if (["parties", "company_banks"].includes(kind) && /bank_name$/.test(f.fieldname)) {
				// the bank name is a free-text field (the IFSC lookup fills it), so a bank that is not in the Banks list stays selectable
				const banks = [...(this.bankNames || [])];
				if (v && !banks.includes(v)) banks.push(v);
				return `<label class="bp-field">${label}<select data-m="${f.fieldname}" ${readonly ? "disabled" : ""}><option value="">${__("Select")}</option>${banks.map((x) => `<option value="${esc(x)}" ${x === v ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`;
			}
			return `<label class="bp-field">${label}<input data-m="${f.fieldname}" autocomplete="off" value="${esc(v)}" ${ro}></label>`;
		};
		const node = this.modal(
			editing ? esc(__("Edit {0}", [row.name])) : esc(__("Add {0}", [__(TITLES[kind])])),
			`<div class="bp-form">${m.fields.map(field).join("")}</div>`,
			`<button type="button" class="bp-btn-primary bp-m-save">${__("Save")}</button><button type="button" class="bp-btn-ghost bp-close">${__("Cancel")}</button>`,
			["parties"].includes(kind) ? "wide" : ""
		);
		node.on("click", ".bp-m-save", async (e) => {
			const data = { name: editing ? row.name : "" };
			node.find("[data-m]").each((_, el) => {
				data[$(el).data("m")] = $(el).val();
			});
			const problem = this.masterProblem(kind, data, key);
			if (problem) return this.warn(problem);
			const button = $(e.currentTarget).prop("disabled", true);
			try {
				await this.call("master_save", { kind, data });
			} catch (err) {
				button.prop("disabled", false);
				return;
			}
			node.remove();
			this.warn(__("Saved"), "green");
			this.openMaster(kind);
			this.reloadBoot();
		});
	}

	/** The checks the desk forms make: IFSC of 11 characters, bank details found, an account number of 8 to 18 characters. */
	masterProblem(kind, data, key) {
		if (!editing_name(data) && key && !String(data[key] || "").trim()) return __("{0} is required", [this.master.fields.find((f) => f.fieldname === key).label]);
		if (!["parties", "company_banks"].includes(kind)) return "";
		const p = kind === "parties" ? { ifsc: "pd_ifsc_code", bank: "pd_bank_name", branch: "pd_branch", acc: "pd_account_name" } : { ifsc: "boc_ifsc_code", bank: "boc_bank_name", branch: "boc_branch_name", acc: "boc_new_account_number" };
		const ifsc = String(data[p.ifsc] || "").trim();
		const acc = String(data[p.acc] || "").trim();
		if (ifsc.length !== 11) return __("IFSC code must be exactly 11 characters");
		// Editing a record whose IFSC was not changed: the branch is not always stored (Party Details BPS has no pd_branch column), so only the bank is needed then
		const old = editing_name(data) ? (this.master.rows || []).find((r) => r.name === data.name) : null;
		const same = !!old && String(old[p.ifsc] || "").trim().toUpperCase() === ifsc.toUpperCase();
		if (!String(data[p.bank] || "").trim() || (!same && !String(data[p.branch] || "").trim())) return __("Bank details were not found for this IFSC code");
		if (!acc) return __("Please enter the Account Number");
		if (acc.length < 8 || acc.length > 18) return __("Account Number must be between 8 and 18 characters");
		return "";
	}

	/** Type an IFSC code and the bank and branch fill in (the same lookup the desk forms use). */
	lookupIfsc(input) {
		const kind = this.master && this.master.kind;
		if (!["parties", "company_banks"].includes(kind)) return;
		const map = kind === "parties" ? { bank: "pd_bank_name", branch: "pd_branch" } : { bank: "boc_bank_name", branch: "boc_branch_name" };
		const node = input.closest(".bp-modal");
		let code = String(input.val() || "").trim().toUpperCase();
		if (code.length > 11) {
			this.warn(__("IFSC must be 11 characters"));
			code = code.slice(0, 11);
		}
		input.val(code);
		window.clearTimeout(this.ifscTimer);
		if (code.length !== 11) return;
		this.ifscTimer = window.setTimeout(() => {
			frappe.call({
				method: IFSC_API,
				args: { ifsc_code: code },
				callback: (r) => {
					const d = r.message || {};
					// the bank name box is a dropdown: a name that is not in it yet (the lookup says "Axis Bank", the list "Axis Bank Ltd.") is added as an option
					const setBank = (value) => {
						const el = node.find(`[data-m="${map.bank}"]`);
						if (value && !el.find("option").filter((_, o) => $(o).attr("value") === value).length) el.append(`<option value="${esc(value)}">${esc(value)}</option>`);
						el.val(value);
						this.refreshSelects();
					};
					if (d.error) {
						this.warn(d.error);
						setBank("");
						node.find(`[data-m="${map.branch}"]`).val("");
						return;
					}
					setBank(d.bank_name || "");
					node.find(`[data-m="${map.branch}"]`).val([d.branch, d.address, d.city, d.state].filter(Boolean).join(", "));
				},
			});
		}, 400);
	}

	/** The pick lists changed (a master was added, edited or deleted): read them again. */
	async reloadBoot() {
		try {
			const fresh = await this.call("boot");
			this.boot = fresh;
			this.fillLists();
		} catch (e) {
			/* the old lists stay */
		}
	}
}

const editing_name = (data) => !!data.name;

frappe.pages["biz_pay"].on_page_load = function (wrapper) {
	const page = frappe.ui.make_app_page({ parent: wrapper, title: __("Dashboard"), single_column: true });
	wrapper.biz_pay = new BizPayApp(wrapper, page);
};

frappe.pages["biz_pay"].on_page_show = function (wrapper) {
	if (wrapper.biz_pay) wrapper.biz_pay.onShow();
};
})();
