"""Bizpay Union to Union Report.

Payments paid from the company's Union Bank account to beneficiaries who ALSO bank with Union Bank. Those cannot go in the
bulk NEFT file (Bizpay Bankwise Report > Union Bank Of India), so they are listed here, one block per payment, written the
way the beneficiary details are copied. Status filter: All (Approved + Completed, Approved first), Approved or Completed.

    Beneficiary Name : JAI SHREE BALAJI INFRAREAL PRIVATE LIMITED
    Account No.      : 145005000393
    Bank Name        : ICICI BANK LTD, MADHYA PRADESH.
    IFSC Code        : ICIC0001450
    Amount           : 40000
    TDS              : 400
    Net Amount       : 39600
    Remark           : Running bill 7

Select the first column and copy to get exactly those lines (the report also has a "Copy Details" button). Amounts are plain
numbers (no commas) so a single value can be pasted straight into a bank portal.
"""

import frappe
from frappe import _
from frappe.utils import flt

from biz_pay_solutions.biz_pay_solutions import bankfiles

LABEL_WIDTH = 17


def _line(label, value):
	return f"{label:<{LABEL_WIDTH}}: {value or ''}".rstrip()


def _num(n):
	"""39600.0 -> 39600 ; 39600.5 -> 39600.50"""
	n = round(flt(n), 2)
	return str(int(n)) if n == int(n) else f"{n:.2f}"


def execute(filters=None):
	filters = frappe._dict(filters or {})
	status = filters.get("status")
	states = (status,) if status in ("Approved", "Completed") else ("Approved", "Completed")
	rows = bankfiles.payments(filters, union_to_union=True, states=states)
	rows.sort(key=lambda r: (0 if r.workflow_state == "Approved" else 1,))  # stable: Approved first, names stay in order

	columns = [
		{"label": _("Beneficiary Details"), "fieldname": "details", "fieldtype": "Data", "width": 520},
		{"label": _("Net Amount"), "fieldname": "amount", "fieldtype": "Float", "width": 130, "precision": 2},
		{"label": _("Date"), "fieldname": "pd_date", "fieldtype": "Date", "width": 110},
		{"label": _("Company"), "fieldname": "pd_company_name", "fieldtype": "Data", "width": 200},
		{"label": _("Project"), "fieldname": "pd_project_name", "fieldtype": "Data", "width": 180},
		{"label": _("Payment"), "fieldname": "payment", "fieldtype": "Data", "width": 100},
		{"label": _("Status"), "fieldname": "workflow_state", "fieldtype": "Data", "width": 100},
	]

	data = []
	for r in rows:
		lines = [
			_line("Beneficiary Name", r.pd_party_name),
			_line("Account No.", r.pd_account_name),
			_line("Bank Name", r.party_bank_name),
			_line("IFSC Code", r.pd_ifsc_code),
			_line("Amount", _num(r.pd_amount)),
			_line("TDS", _num(flt(r.pd_amount) - flt(r.pd_net_amount))),
			_line("Net Amount", _num(r.pd_net_amount)),
			_line("Remark", " ".join(str(r.pd_remark or "").split())),  # one line, whatever the remark holds
		]
		for i, text in enumerate(lines):
			first = i == 0
			data.append(
				{
					"details": text,
					"amount": r.amount if first else None,
					"pd_date": r.pd_date if first else None,
					"pd_company_name": r.pd_company_name if first else "",
					"pd_project_name": r.pd_project_name if first else "",
					"payment": r.name if first else "",
					"workflow_state": r.workflow_state if first else "",
				}
			)
		data.append({"details": "", "amount": None, "pd_date": None, "pd_company_name": "", "pd_project_name": "", "payment": "", "workflow_state": ""})  # blank line between beneficiaries

	if not rows:
		return columns, [], "<div style='color:#9ca3af;'>No Union to Union payments in this selection.</div>", None, None

	total = round(sum(r.amount for r in rows), 2)
	data.append({"details": "Total", "amount": total})
	counts = " &middot; ".join(
		f"{sum(1 for r in rows if r.workflow_state == s)} {s}" for s in ("Approved", "Completed") if any(r.workflow_state == s for r in rows)
	)
	message = f"""
	<div style="margin-bottom:12px;">
		<div style="padding:12px 16px;border:1px solid #e5e7eb;border-radius:12px;background:#fff;">
			<div style="font-size:12px;color:#6b7280;">Union to Union &middot; {len(rows)} payment(s) ({counts})</div>
			<div style="font-size:24px;font-weight:700;margin-top:4px;color:#16a34a;">₹ {total:,.2f}</div>
		</div>
	</div>"""
	return columns, data, message, None, None
