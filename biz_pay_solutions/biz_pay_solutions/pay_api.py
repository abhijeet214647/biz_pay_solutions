"""Backend for the Biz Pay page (/app/biz_pay on Frappe v15, /desk/biz_pay on v16 - the same code runs on both).

Everything runs as the logged-in user: the doctypes, their Role Permission Manager rows and the Payment Details BPS
workflow decide what each person can see and do. Nothing here uses ignore_permissions, and no doctype is added or
changed. Approve and Add UTR go through the existing workflow (frappe.model.workflow.apply_workflow), the reports are
the existing Script Reports (Biz Pay Report, Bizpay Bankwise Report) run exactly as the desk runs them.
"""

import json

import frappe
from frappe import _
from frappe.model.workflow import apply_workflow, get_transitions
from frappe.utils import cint, flt, get_fullname, get_first_day, get_last_day, getdate, nowdate

PAYMENT = "Payment Details BPS"
PARTY = "Party Details BPS"
COMPANY = "Company Details BPS"
COMPANY_BANK = "Bank to Company"
BANK = "Bank Details BPS"
PROJECT = "Project Details BPS"
CATEGORY = "Category Details BPS"
SUB_CATEGORY = "Sub Category Details BPS"

# the masters the Settings screens manage, by the name the page uses
MASTERS = {
	"parties": PARTY,
	"company_banks": COMPANY_BANK,
	"companies": COMPANY,
	"banks": BANK,
	"projects": PROJECT,
	"categories": CATEGORY,
	"sub_categories": SUB_CATEGORY,
}
REPORTS = ("Biz Pay Report", "Bizpay Bankwise Report")
PAGE_LENGTH = 50

PAY_FIELDS = [
	"name",
	"docstatus",
	"workflow_state",
	"pd_date",
	"pd_company_name",
	"pd_project_name",
	"pd_party_name",
	"pd_category_name",
	"pd_sub_category_name",
	"pd_tds_percentage",
	"pd_amount",
	"pd_net_amount",
	"pd_remark",
	"pd_bank_name",
	"pd_utr_number",
	"pd_utr_date",
	"owner",
	"creation",
]
LAYOUT_TYPES = ("Section Break", "Column Break", "Tab Break", "HTML", "Button", "Heading", "Table", "Table MultiSelect")


# ---- small helpers ---------------------------------------------------------------------------------------


def _agg(*parts):
	"""Aggregate columns for get_list, written the way the running Frappe wants them.

	_agg(("count", "name", "n"), ("sum", "pd_net_amount", "net")) gives
	  v15: ["count(name) as n", "sum(pd_net_amount) as net"]
	  v16: [{"COUNT": "name", "as": "n"}, {"SUM": "pd_net_amount", "as": "net"}]
	(v16 refuses SQL functions written as strings in `fields`; v15 does not understand the dict form.)
	"""
	if cint(str(frappe.__version__).split(".")[0]) >= 16:
		return [{fn.upper(): column, "as": alias} for fn, column, alias in parts]
	return [f"{fn}({column}) as {alias}" for fn, column, alias in parts]


def _loads(value):
	if isinstance(value, str):
		value = json.loads(value or "{}")
	return value or {}


def _list(value):
	if isinstance(value, str):
		value = json.loads(value or "[]")
	return [str(v).strip() for v in (value or []) if str(v).strip()]


def _text(value):
	return str(value or "").strip()


def _clean(value):
	return " ".join(str(value or "").split())


def _perms(doctype):
	return {action: bool(frappe.has_permission(doctype, action)) for action in ("read", "create", "write", "delete")}


def _day(value, label):
	value = _text(value)
	if not value:
		return None
	try:
		return str(getdate(value))
	except Exception:
		frappe.throw(_("{0} is not a valid date").format(label))


def _dates(from_date, to_date):
	a, b = _day(from_date, _("From date")), _day(to_date, _("To date"))
	if a and b and a > b:
		frappe.throw(_("From date cannot be after To date"))
	return a, b


def _can_edit_row(row):
	"""Edit follows the Role Permission Manager, and only for a New payment: once Approved (or Completed) it is final."""
	return cint(row.get("docstatus")) == 0 and (row.get("workflow_state") or "New") == "New"


def _can_delete_row(row):
	"""Delete follows the Role Permission Manager for a New or an Approved payment; a Completed (UTR added) one is final."""
	return cint(row.get("docstatus")) == 0 and (row.get("workflow_state") or "New") in ("New", "Approved")


def _payment_row(row, perms):
	out = {k: (str(v) if hasattr(v, "isoformat") else v) for k, v in row.items()}
	out["can_write"] = bool(perms["write"]) and _can_edit_row(row)
	out["can_delete"] = bool(perms["delete"]) and _can_delete_row(row)
	return out


def _workflow_actions():
	"""Which workflow actions this user's roles allow at all (the page shows the buttons only to them)."""
	roles = set(frappe.get_roles())
	flags = {"Approve": False, "Add UTR": False}
	try:
		workflow = frappe.get_cached_doc("Workflow", PAYMENT)
	except Exception:
		return flags
	for t in workflow.transitions:
		if t.action in flags and (t.allowed in roles or "System Manager" in roles):
			flags[t.action] = True
	return flags


# ---- start-up data -----------------------------------------------------------------------------------------


@frappe.whitelist()
def boot():
	"""Who is here, what they may do, and the pick-lists the screens use."""
	frappe.has_permission(PAYMENT, "read", throw=True)
	perms = {kind: _perms(dt) for kind, dt in MASTERS.items()}
	perms["payments"] = _perms(PAYMENT)
	report_ok = {}
	for name in REPORTS:
		try:
			report_ok[name] = bool(frappe.get_doc("Report", name).is_permitted())
		except Exception:
			report_ok[name] = False
	return {
		"user": frappe.session.user,
		"full_name": get_fullname(frappe.session.user),
		"today": nowdate(),
		"perms": perms,
		"actions": _workflow_actions(),
		"reports": report_ok,
		# pick lists: only names, so they are shown to anyone who can see payments
		"companies": frappe.get_all(COMPANY, pluck="name", order_by="name asc", limit_page_length=0),
		"projects": frappe.get_all(PROJECT, pluck="name", order_by="name asc", limit_page_length=0),
		"categories": frappe.get_all(CATEGORY, pluck="name", order_by="name asc", limit_page_length=0),
		"sub_categories": frappe.get_all(
			SUB_CATEGORY, fields=["name", "scd_category_name as category"], order_by="name asc", limit_page_length=0
		),
		"parties": frappe.get_all(PARTY, pluck="name", order_by="name asc", limit_page_length=0),
		"company_banks": frappe.get_all(
			COMPANY_BANK,
			fields=["name", "boc_company_name as company", "boc_bank_name as bank", "boc_ifsc_code as ifsc", "boc_branch_name as branch"],
			order_by="boc_company_name asc, boc_bank_name asc",
			limit_page_length=0,
		),
	}


# ---- dashboard and the payments list -------------------------------------------------------------------------


@frappe.whitelist()
def dashboard(recent=10):
	frappe.has_permission(PAYMENT, "read", throw=True)
	perms = _perms(PAYMENT)
	by_state = {"New": [0, 0.0], "Approved": [0, 0.0], "Completed": [0, 0.0]}
	for r in frappe.get_list(
		PAYMENT, fields=["workflow_state", *_agg(("count", "name", "n"), ("sum", "pd_net_amount", "net"))], group_by="workflow_state"
	):
		by_state[r.workflow_state or "New"] = [cint(r.n), flt(r.net)]
	first, last = str(get_first_day(nowdate())), str(get_last_day(nowdate()))
	month = frappe.get_list(
		PAYMENT,
		filters=[[PAYMENT, "pd_date", "between", [first, last]]],
		fields=_agg(("count", "name", "n"), ("sum", "pd_net_amount", "net")),
	)
	rows = frappe.get_list(
		PAYMENT, fields=PAY_FIELDS, order_by="pd_date desc, creation desc", limit_page_length=min(cint(recent) or 10, 30)
	)
	return {
		"states": {k: {"count": v[0], "net": v[1]} for k, v in by_state.items()},
		"month": {"count": cint(month[0].n) if month else 0, "net": flt(month[0].net) if month else 0.0},
		"recent": [_payment_row(r, perms) for r in rows],
	}


def _payment_query(search, status, company, project, party, bank, category, from_date, to_date):
	filters = []
	a, b = _dates(from_date, to_date)
	if a:
		filters.append([PAYMENT, "pd_date", ">=", a])
	if b:
		filters.append([PAYMENT, "pd_date", "<=", b])
	for value, field in (
		(status, "workflow_state"),
		(company, "pd_company_name"),
		(project, "pd_project_name"),
		(party, "pd_party_name"),
		(bank, "pd_bank_name"),
		(category, "pd_category_name"),
	):
		if _text(value):
			filters.append([PAYMENT, field, "=", _text(value)])
	or_filters = None
	term = _clean(search)
	if term:
		like = f"%{term}%"
		or_filters = [
			[PAYMENT, f, "like", like]
			for f in ("name", "pd_party_name", "pd_company_name", "pd_project_name", "pd_remark", "pd_utr_number", "pd_bank_name")
		]
	return filters, or_filters


@frappe.whitelist()
def list_payments(
	search=None,
	status=None,
	company=None,
	project=None,
	party=None,
	bank=None,
	category=None,
	from_date=None,
	to_date=None,
	start=0,
	page_length=PAGE_LENGTH,
):
	frappe.has_permission(PAYMENT, "read", throw=True)
	perms = _perms(PAYMENT)
	filters, or_filters = _payment_query(search, status, company, project, party, bank, category, from_date, to_date)
	total = frappe.get_list(
		PAYMENT,
		filters=filters,
		or_filters=or_filters,
		fields=_agg(("count", "name", "n"), ("sum", "pd_amount", "amount"), ("sum", "pd_net_amount", "net")),
	)
	rows = frappe.get_list(
		PAYMENT,
		filters=filters,
		or_filters=or_filters,
		fields=PAY_FIELDS,
		order_by="pd_date desc, creation desc",
		start=cint(start),
		page_length=min(cint(page_length) or PAGE_LENGTH, 200),
	)
	t = total[0] if total else {}
	return {
		"rows": [_payment_row(r, perms) for r in rows],
		"total": cint(t.get("n")),
		"amount": flt(t.get("amount")),
		"net": flt(t.get("net")),
	}


@frappe.whitelist()
def get_payment(name):
	doc = frappe.get_doc(PAYMENT, name)
	doc.check_permission("read")
	perms = _perms(PAYMENT)
	row = _payment_row({k: doc.get(k) for k in PAY_FIELDS}, perms)
	actions = []
	if cint(doc.docstatus) != 2:
		try:
			actions = [t.action for t in get_transitions(doc)]
		except Exception:
			actions = []
	row["actions"] = actions
	row["can_write"] = bool(doc.has_permission("write")) and _can_edit_row(doc)
	row["can_delete"] = bool(doc.has_permission("delete")) and _can_delete_row(doc)
	row["banks"] = frappe.get_all(
		COMPANY_BANK,
		filters={"boc_company_name": doc.pd_company_name},
		fields=["boc_bank_name as bank", "boc_ifsc_code as ifsc", "boc_branch_name as branch"],
		order_by="boc_bank_name asc",
		limit_page_length=0,
	)
	return row


# ---- writing a payment -----------------------------------------------------------------------------------------


def _check_link(doctype, value, label):
	if not value or not frappe.db.exists(doctype, value):
		frappe.throw(_("{0} {1} does not exist").format(label, value or ""))


@frappe.whitelist()
def save_payment(data):
	"""Create a payment (it starts in the workflow's first state) or change one that is not completed yet."""
	data = _loads(data)
	name = _text(data.get("name"))
	date = _day(data.get("pd_date"), _("Date"))
	company, project, category = _text(data.get("pd_company_name")), _text(data.get("pd_project_name")), _text(data.get("pd_category_name"))
	sub, party = _text(data.get("pd_sub_category_name")), _text(data.get("pd_party_name"))
	if not date:
		frappe.throw(_("Date is required"))
	_check_link(COMPANY, company, _("Company"))
	_check_link(PROJECT, project, _("Project"))
	_check_link(CATEGORY, category, _("Category"))
	_check_link(PARTY, party, _("Party"))
	if sub:
		_check_link(SUB_CATEGORY, sub, _("Sub Category"))
		if frappe.db.get_value(SUB_CATEGORY, sub, "scd_category_name") != category:
			frappe.throw(_("Sub Category {0} does not belong to Category {1}").format(sub, category))
	try:
		amount = flt(data.get("pd_amount"))
		tds = flt(data.get("pd_tds_percentage") or 0)
	except Exception:
		frappe.throw(_("Amount and TDS % must be numbers"))
	if amount <= 0:
		frappe.throw(_("Amount must be more than zero"))
	if tds < 0 or tds > 100:
		frappe.throw(_("TDS % must be between 0 and 100"))

	values = {
		"pd_date": date,
		"pd_company_name": company,
		"pd_project_name": project,
		"pd_category_name": category,
		"pd_sub_category_name": sub or None,
		"pd_party_name": party,
		"pd_amount": amount,
		"pd_tds_percentage": cint(tds) if float(tds).is_integer() else tds,
		"pd_remark": _text(data.get("pd_remark")) or None,
	}
	if name:
		doc = frappe.get_doc(PAYMENT, name)
		doc.check_permission("write")
		if cint(doc.docstatus) != 0 or (doc.workflow_state or "New") != "New":
			frappe.throw(_("{0} is {1}. Only a New payment can be changed").format(doc.name, doc.workflow_state or _("Completed")))
		doc.update(values)
		doc.save()
	else:
		frappe.has_permission(PAYMENT, "create", throw=True)
		doc = frappe.get_doc({"doctype": PAYMENT, **values})
		doc.insert()
	return get_payment(doc.name)


@frappe.whitelist()
def delete_payment(name):
	doc = frappe.get_doc(PAYMENT, name)
	doc.check_permission("delete")
	if not _can_delete_row(doc):
		frappe.throw(_("{0} is {1}. Only a New or an Approved payment can be deleted").format(doc.name, doc.workflow_state or _("Completed")))
	# Approving a payment writes a "DUX Document Activity" audit row (dux_activity_audit) that points at it, and Frappe's
	# dynamic-link check would refuse the delete because of it. The audit rows are kept on purpose (history of what happened);
	# every other link to the payment is still checked first.
	from frappe.model.delete_doc import check_if_doc_is_linked

	check_if_doc_is_linked(doc)
	frappe.delete_doc(PAYMENT, name, force=1)
	return {"deleted": name}


# ---- workflow actions: one or many payments --------------------------------------------------------------------


def _each(names, action):
	"""Run action(name) for each payment on its own savepoint, so one that fails does not undo the others."""
	results = []
	for n, name in enumerate(names):
		point = f"bp_{n}"
		frappe.db.savepoint(point)
		try:
			action(name)
			results.append({"name": name, "ok": True})
		except Exception as e:
			frappe.db.rollback(save_point=point)
			results.append({"name": name, "ok": False, "error": _text(getattr(e, "message", None) or str(e)).split("\n")[0][:300]})
	return results


def _company_bank(company, bank):
	if not frappe.db.exists(COMPANY_BANK, {"boc_company_name": company, "boc_bank_name": bank}):
		frappe.throw(_("{0} is not a bank account of {1}").format(bank, company))


def _must_allow(doc, action):
	if action not in [t.action for t in get_transitions(doc)]:
		frappe.throw(_("You cannot do {0} on {1} ({2})").format(action, doc.name, doc.workflow_state))


@frappe.whitelist()
def approve(names, bank):
	"""Approve New payments, saying which of the company's banks pays them (as the desk's Approve does)."""
	names, bank = _list(names), _clean(bank)
	if not names:
		frappe.throw(_("Select at least one payment"))
	if not bank:
		frappe.throw(_("Select the bank that will pay"))

	def one(name):
		doc = frappe.get_doc(PAYMENT, name)
		doc.check_permission("read")
		if doc.workflow_state != "New":
			frappe.throw(_("{0} is {1}, only New payments can be approved").format(name, doc.workflow_state))
		_must_allow(doc, "Approve")
		_company_bank(doc.pd_company_name, bank)
		doc.db_set("pd_bank_name", bank)
		doc.reload()
		apply_workflow(doc, "Approve")

	return _each(names, one)


@frappe.whitelist()
def add_utr(items):
	"""Complete Approved payments with their UTR number and date (and the bank, if it is being changed)."""
	items = items if isinstance(items, list) else json.loads(items or "[]")
	if not items:
		frappe.throw(_("Select at least one payment"))
	by_name = {_text(i.get("name")): i for i in items if _text(i.get("name"))}

	def one(name):
		item = by_name[name]
		utr, date, bank = _clean(item.get("utr_number")), _day(item.get("utr_date"), _("UTR Date")), _clean(item.get("bank"))
		if not utr:
			frappe.throw(_("{0}: UTR Number is required").format(name))
		if not date:
			frappe.throw(_("{0}: UTR Date is required").format(name))
		doc = frappe.get_doc(PAYMENT, name)
		doc.check_permission("read")
		if doc.workflow_state != "Approved":
			frappe.throw(_("{0} is {1}, only Approved payments can get a UTR").format(name, doc.workflow_state))
		_must_allow(doc, "Add UTR")
		if bank:
			_company_bank(doc.pd_company_name, bank)
			doc.db_set("pd_bank_name", bank)
		doc.db_set("pd_utr_number", utr)
		doc.db_set("pd_utr_date", date)
		doc.reload()
		apply_workflow(doc, "Add UTR")

	return _each(list(by_name), one)


@frappe.whitelist()
def update_dates(names):
	"""Set today as the date of New payments."""
	names = _list(names)
	if not names:
		frappe.throw(_("Select at least one payment"))

	def one(name):
		doc = frappe.get_doc(PAYMENT, name)
		doc.check_permission("write")
		if doc.workflow_state != "New":
			frappe.throw(_("{0} is {1}, only New payments can get today's date").format(name, doc.workflow_state))
		doc.pd_date = nowdate()
		doc.save()

	return _each(names, one)


# ---- reports: the existing Script Reports, on screen, as Excel, as PDF, for print ------------------------------


def _run_report(report_name, filters):
	from frappe.desk.query_report import run

	if report_name not in REPORTS:
		frappe.throw(_("Unknown report"))
	filters = _loads(filters)
	a, b = _dates(filters.get("from_date"), filters.get("to_date"))
	clean = {k: v for k, v in filters.items() if _text(v)}
	if a:
		clean["from_date"] = a
	if b:
		clean["to_date"] = b
	# the report has no category filter of its own: the category card chosen on the page is applied to its rows here
	category = clean.pop("pd_category_name", None) if report_name == REPORTS[0] else None
	result = run(report_name, filters=clean)
	columns = []
	for c in result.get("columns") or []:
		if isinstance(c, str):  # "Label:Type:Width" style
			label = c.split(":")[0]
			columns.append({"label": label, "fieldname": frappe.scrub(label), "fieldtype": "Data"})
		else:
			columns.append({"label": c.get("label"), "fieldname": c.get("fieldname"), "fieldtype": c.get("fieldtype") or "Data"})
	rows = []
	for r in result.get("result") or []:
		if isinstance(r, dict):
			rows.append(r)
		elif isinstance(r, (list, tuple)):
			rows.append({c["fieldname"]: v for c, v in zip(columns, r)})
	if category:
		rows = [r for r in rows if (r.get("pd_category_name") or "Others") == category]
		clean["pd_category_name"] = category
	return columns, rows, result.get("message") or "", clean


@frappe.whitelist()
def report(report_name, filters=None):
	columns, rows, message, clean = _run_report(report_name, filters)
	return {"columns": columns, "rows": rows, "message": message, "filters": clean}


def _fmt_cell(value, fieldtype):
	if value is None or value == "":
		return ""
	if fieldtype == "Date" or hasattr(value, "isoformat"):
		try:
			return getdate(value).strftime("%d/%m/%Y")
		except Exception:
			return str(value)
	return value


def _filter_text(clean):
	names = {
		"from_date": _("From"), "to_date": _("To"), "pd_company_name": _("Company"), "pd_bank_name": _("Bank"),
		"pd_party_name": _("Party"), "workflow_state": _("Status"), "bank_name": _("Bank"),
		"pd_category_name": _("Category"),
	}
	parts = []
	for k, v in clean.items():
		label = names.get(k, k)
		parts.append(f"{label}: {getdate(v).strftime('%d/%m/%Y') if k in ('from_date', 'to_date') else v}")
	return " · ".join(parts) or _("All")


def _stem(report_name, clean):
	base = frappe.scrub(report_name).replace("_", "-")
	return "-".join([base] + [clean[k] for k in ("from_date", "to_date") if clean.get(k)])


@frappe.whitelist()
def export_excel(report_name, filters=None):
	from frappe.utils.xlsxutils import make_xlsx

	columns, rows, _message, clean = _run_report(report_name, filters)
	data = [[c["label"] for c in columns]]
	for r in rows:
		data.append([_fmt_cell(r.get(c["fieldname"]), c["fieldtype"]) for c in columns])
	frappe.response["filename"] = _stem(report_name, clean) + ".xlsx"
	frappe.response["filecontent"] = make_xlsx(data, report_name[:30], column_widths=[max(12, min(36, len(str(c["label"])) + 6)) for c in columns]).getvalue()
	frappe.response["type"] = "binary"


def _report_html(report_name, columns, rows, clean):
	e = frappe.utils.escape_html
	head = "".join(f"<th>{e(str(c['label']))}</th>" for c in columns)
	numeric = ("Currency", "Float", "Int", "Percent")
	body = []
	for r in rows:
		cells = []
		for c in columns:
			v = _fmt_cell(r.get(c["fieldname"]), c["fieldtype"])
			cls = " class='n'" if c["fieldtype"] in numeric or isinstance(v, (int, float)) else ""
			if isinstance(v, float):
				v = f"{v:,.2f}"
			cells.append(f"<td{cls}>{e(str(v))}</td>")
		body.append("<tr>" + "".join(cells) + "</tr>")
	if not body:
		body.append(f"<tr><td colspan='{len(columns)}' class='c'>{e(_('No records in this selection'))}</td></tr>")
	by = get_fullname(frappe.session.user)
	return f"""<!doctype html><html><head><meta charset="utf-8"><title>{e(report_name)}</title>
<style>
@page {{ size: A4 landscape; margin: 10mm; }}
body {{ font-family: Arial, Helvetica, sans-serif; color: #202638; font-size: 9px; margin: 0; }}
h1 {{ font-size: 17px; margin: 0 0 3px; color: #5b45e8; }}
.sub {{ color: #5d667b; margin: 0 0 3px; font-size: 10px; }}
.meta {{ color: #7d879c; margin: 0 0 8px; font-size: 8px; }}
table {{ width: 100%; border-collapse: collapse; }}
th {{ background: #eeebff; color: #3b2fb0; text-align: left; font-size: 8px; text-transform: uppercase; padding: 4px 5px; border: 1px solid #d7d2f5; }}
td {{ padding: 3px 5px; border: 1px solid #dfe3eb; vertical-align: top; }}
tr {{ page-break-inside: avoid; }}
.n {{ text-align: right; white-space: nowrap; }}
.c {{ text-align: center; color: #7d879c; padding: 14px; }}
</style></head><body>
<h1>{e(report_name)}</h1>
<p class="sub">{e(_filter_text(clean))}</p>
<p class="meta">{e(_("Generated by {0} on {1}").format(by, frappe.utils.now_datetime().strftime("%d/%m/%Y %I:%M %p")))} · {len(rows)} {e(_("records"))}</p>
<table><thead><tr>{head}</tr></thead><tbody>{"".join(body)}</tbody></table></body></html>"""


@frappe.whitelist()
def print_report(report_name, filters=None):
	columns, rows, _message, clean = _run_report(report_name, filters)
	return {"html": _report_html(report_name, columns, rows, clean)}


@frappe.whitelist()
def export_pdf(report_name, filters=None):
	from frappe.utils.pdf import get_pdf

	columns, rows, _message, clean = _run_report(report_name, filters)
	frappe.response["filename"] = _stem(report_name, clean) + ".pdf"
	frappe.response["filecontent"] = get_pdf(_report_html(report_name, columns, rows, clean), {"orientation": "Landscape", "page-size": "A4"})
	frappe.response["type"] = "pdf"


# ---- masters (Settings) ---------------------------------------------------------------------------------------------


def _master(kind):
	if kind not in MASTERS:
		frappe.throw(_("Unknown master"))
	return MASTERS[kind]


def _master_fields(doctype):
	meta = frappe.get_meta(doctype)
	fields = []
	for f in meta.fields:
		if f.fieldtype in LAYOUT_TYPES or f.hidden or f.fieldname in ("amended_from",):
			continue
		fields.append(
			{
				"fieldname": f.fieldname,
				"label": f.label,
				"fieldtype": f.fieldtype,
				"options": f.options if f.fieldtype == "Link" else "",
				"reqd": cint(f.reqd),
				"read_only": cint(f.read_only),
			}
		)
	return fields, meta.autoname


@frappe.whitelist()
def master_list(kind):
	doctype = _master(kind)
	frappe.has_permission(doctype, "read", throw=True)
	fields, autoname = _master_fields(doctype)
	rows = frappe.get_list(
		doctype, fields=["name"] + [f["fieldname"] for f in fields], order_by="name asc", limit_page_length=0
	)
	return {"doctype": doctype, "fields": fields, "autoname": autoname, "rows": rows, "perms": _perms(doctype)}


@frappe.whitelist()
def master_save(kind, data):
	doctype = _master(kind)
	data = _loads(data)
	fields, autoname = _master_fields(doctype)
	name = _text(data.get("name"))
	key = autoname.split(":", 1)[1] if autoname and autoname.startswith("field:") else None
	if name:
		doc = frappe.get_doc(doctype, name)
		doc.check_permission("write")
	else:
		frappe.has_permission(doctype, "create", throw=True)
		if key and not _clean(data.get(key)):
			frappe.throw(_("{0} is required").format(frappe.get_meta(doctype).get_label(key)))
		doc = frappe.get_doc({"doctype": doctype})
	for f in fields:
		fieldname = f["fieldname"]
		if fieldname not in data or f["read_only"] and fieldname != key:
			continue
		if name and fieldname == key:
			continue  # the name of a master does not change
		value = data[fieldname]
		if f["fieldtype"] in ("Int", "Float", "Currency", "Percent"):
			value = flt(value) if _text(value) else None
			if value is not None and f["fieldtype"] == "Int":
				value = cint(value)
		else:
			value = _text(value) or None
		doc.set(fieldname, value)
	doc.save() if name else doc.insert()
	return {"name": doc.name}


@frappe.whitelist()
def master_delete(kind, name):
	doctype = _master(kind)
	try:
		frappe.delete_doc(doctype, name)
	except frappe.LinkExistsError:
		frappe.throw(_("{0} is used in other records and cannot be deleted").format(name))
	return {"deleted": name}
