"""Reports for the BizPay phone app.

pay_api.report only runs the two reports it lists (Biz Pay Report, Bizpay Bankwise Report). The phone app also shows the
Bizpay Union to Union Report, so it asks here for every report: the two original ones are handed straight to pay_api, the
extra one is run the same way (frappe's own query_report.run, as the logged-in user, so the report's roles apply).
"""

import frappe

from biz_pay_solutions.biz_pay_solutions import pay_api

EXTRA_REPORTS = ("Bizpay Union to Union Report",)


@frappe.whitelist()
def report(report_name, filters=None):
	if report_name not in EXTRA_REPORTS:
		return pay_api.report(report_name, filters)

	from frappe.desk.query_report import run

	filters = pay_api._loads(filters)
	a, b = pay_api._dates(filters.get("from_date"), filters.get("to_date"))
	clean = {k: v for k, v in filters.items() if pay_api._text(v)}
	if a:
		clean["from_date"] = a
	if b:
		clean["to_date"] = b
	result = run(report_name, filters=clean)
	columns = [
		{"label": c.get("label"), "fieldname": c.get("fieldname"), "fieldtype": c.get("fieldtype") or "Data"}
		for c in result.get("columns") or []
		if isinstance(c, dict)
	]
	rows = [r for r in result.get("result") or [] if isinstance(r, dict)]
	return {"columns": columns, "rows": rows, "message": result.get("message") or "", "filters": clean}
