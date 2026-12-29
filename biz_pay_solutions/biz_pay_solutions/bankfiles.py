"""Union Bank files for BizPay.

One place for what the Bizpay Bankwise Report / Bizpay Union to Union Report show and what the two bank Excel files hold:

  * letter  - the covering letter + NEFT table the bank gets (company header, table, TOTAL, amount in words, cheque no)
  * upload  - the header-less bulk-upload sheet the bank portal takes  (C | amount | IFSC | account | 10 | name | NEFT)

Payments are the Approved ones paid from the company's Union Bank account (that "Bank to Company" record is still named
"United Bank of India"). Beneficiaries who also bank with Union Bank cannot go in a bulk NEFT file: they are left out of the
files and the NEFT report and are listed in the Union to Union report instead.

Runs as the logged-in user and only reads.
"""

import io
import os
from copy import copy

import frappe
from frappe import _
from frappe.utils import flt, getdate, nowdate, now_datetime

REPORT = "Bizpay Bankwise Report"
PAYING_BANKS = ("United Bank of India", "Union Bank of India")  # names the company's Union account may carry in Bank to Company

# What the covering letter says about the sender and the receiving branch (not stored anywhere in BizPay's masters).
LETTER_HEAD = {
	"Active Infra.LTD": {
		"title": "ACTIVE INFRASTRUCTURE LIMITED",
		"cin": "CIN NO.- L45200MH2007PTC174506",
		"address": "Registered Office Address: Riaan Tower 10th Floor, Mangalwari Road, Sadar Bazar, Nagpur-440001, Maharashtra, India",
		"short": "Active",
	}
}
BANK_TO = ("Union Bank of India", "Shanti Nagar , Nagpur - 440009")  # addressee when the company's Bank to Company row has no branch

TEMPLATE = os.path.join(os.path.dirname(__file__), "report", "bizpay_bankwise_report", "union_letter_template.xlsx")


# ---- which payments ---------------------------------------------------------------------------------------------------


def is_union(bank_name, ifsc):
	"""True when a party banks with Union Bank of India (its IFSC starts with UBIN)."""
	return str(bank_name or "").strip().lower() == "union bank of india" or str(ifsc or "").strip().upper().startswith("UBIN")


def payments(filters, union_to_union=False, states=("Approved",)):
	"""Approved payments paid from the company's Union Bank account, by beneficiary name.

	union_to_union=False: beneficiaries at other banks (bulk NEFT). True: beneficiaries who also bank with Union Bank.
	"""
	filters = filters or {}
	conds = ["pd.workflow_state IN %(states)s", "pd.docstatus < 2", "pd.pd_bank_name IN %(paying)s"]
	values = {"paying": PAYING_BANKS, "states": tuple(states)}
	for key, cond in (
		("from_date", "pd.pd_date >= %(from_date)s"),
		("to_date", "pd.pd_date <= %(to_date)s"),
		("company", "pd.pd_company_name = %(company)s"),
	):
		if filters.get(key):
			conds.append(cond)
			values[key] = filters.get(key)
	rows = frappe.db.sql(
		f"""
		SELECT pd.name, pd.workflow_state, pd.pd_date, pd.pd_company_name, pd.pd_project_name, pd.pd_party_name, pd.pd_net_amount,
			pd.pd_amount, pd.pd_tds_percentage, pd.pd_remark,
			party.pd_account_name, party.pd_ifsc_code, party.pd_bank_name AS party_bank_name,
			boc.boc_new_account_number, boc.boc_ifsc_code, boc.boc_branch_name
		FROM `tabPayment Details BPS` pd
		LEFT JOIN `tabParty Details BPS` party ON party.name = pd.pd_party_name
		LEFT JOIN `tabBank to Company` boc
			ON boc.boc_company_name = pd.pd_company_name AND boc.boc_bank_name = pd.pd_bank_name
		WHERE {" AND ".join(conds)}
		""",
		values,
		as_dict=True,
	)
	rows = [r for r in rows if is_union(r.party_bank_name, r.pd_ifsc_code) == bool(union_to_union)]
	rows.sort(key=lambda r: ((r.pd_party_name or "").strip().lower(), str(r.pd_date), r.name))
	for r in rows:
		r["amount"] = round(flt(r.pd_net_amount), 2)
	return rows


# ---- the NEFT report on screen ----------------------------------------------------------------------------------------

LETTER_COLUMNS = [
	("Sr. No.", "sr_no", "Int", 70),
	("Payment Type", "payment_type", "Data", 110),
	("Payee IFSC", "payee_ifsc", "Data", 130),
	("Sender A/C", "sender_ac", "Data", 160),
	("Beneficiary IFSC", "beneficiary_ifsc", "Data", 140),
	("Receiver Account No.", "receiver_account_no", "Data", 180),
	("Transaction Currency", "transaction_currency", "Data", 120),
	("Amount", "amount", "Float", 120),
	("Beneficiary Bank", "beneficiary_bank", "Data", 200),
	("Transaction Remarks", "transaction_remarks", "Data", 200),
	("Beneficiary Name", "beneficiary_name", "Data", 260),
	("User Email ID", "user_email", "Data", 150),
	("User Mobile Number", "user_mobile", "Data", 150),
]


def letter_report(filters):
	"""(columns, data, message, None, None) for the Union Bank selection of the Bizpay Bankwise Report."""
	rows = payments(filters)
	data = []
	for i, r in enumerate(rows, 1):
		data.append(
			{
				"sr_no": i,
				"payment_type": "NEFT",
				"payee_ifsc": r.boc_ifsc_code or "",  # the paying company's own IFSC, not the beneficiary's
				"sender_ac": r.boc_new_account_number or "",
				"beneficiary_ifsc": r.pd_ifsc_code or "",
				"receiver_account_no": r.pd_account_name or "",
				"transaction_currency": "INR",
				"amount": r.amount,
				"beneficiary_bank": r.party_bank_name or "",
				"transaction_remarks": "NEFT Union Bank of India",
				"beneficiary_name": r.pd_party_name or "",
				"user_email": "",
				"user_mobile": "",
			}
		)
	columns = [
		{"label": _(l), "fieldname": f, "fieldtype": t, "width": w, **({"precision": 2} if t == "Float" else {})}
		for l, f, t, w in LETTER_COLUMNS
	]
	total = round(sum(r.amount for r in rows), 2)
	if data:
		data.append({"payment_type": "Total", "amount": total})
	left = payments(filters, union_to_union=True)
	note = ""
	if left:
		note = (
			"<div style='margin-top:8px;padding:10px 14px;border:1px solid #fde68a;border-radius:10px;background:#fffbeb;color:#92400e;font-size:12px;'>"
			f"{len(left)} payment(s) worth ₹ {sum(r.amount for r in left):,.2f} go to Union Bank accounts and are not in this NEFT report - "
			"see <a href='/app/query-report/Bizpay%20Union%20to%20Union%20Report'>Bizpay Union to Union Report</a>.</div>"
		)
	message = _summary("Union Bank Of India", total, len(rows)) + note if data else "<div style='color:#9ca3af;'>No records found.</div>" + note
	return columns, data, message, None, None


def _summary(label, total, count):
	return f"""
	<div style="margin-bottom:12px;">
		<div style="padding:12px 16px;border:1px solid #e5e7eb;border-radius:12px;background:#fff;">
			<div style="font-size:12px;color:#6b7280;">Total Net Amount ({label}) &middot; {count} payment(s)</div>
			<div style="font-size:24px;font-weight:700;margin-top:4px;color:#16a34a;">₹ {total:,.2f}</div>
		</div>
	</div>"""


# ---- the two Excel files ----------------------------------------------------------------------------------------------


def _allow():
	frappe.has_permission("Payment Details BPS", "read", throw=True)
	if not frappe.get_doc("Report", REPORT).is_permitted():
		frappe.throw(_("You are not allowed to see this report"), frappe.PermissionError)


def _prepare(filters):
	rows = payments(filters)
	if not rows:
		frappe.throw(_("No Approved payments from the Union Bank account in this selection (Union to Union ones are not included)."))
	companies = sorted({r.pd_company_name for r in rows})
	if len(companies) > 1:
		frappe.throw(_("Choose one Company first. This selection has: {0}").format(", ".join(companies)))
	return rows, companies[0]


def _head(company):
	return LETTER_HEAD.get(company) or {"title": str(company).upper(), "cin": "", "address": "", "short": str(company).split()[0].title()}


def indian(n):
	"""12345678.5 -> 1,23,45,678.50 ; whole numbers have no decimals."""
	n = round(flt(n), 2)
	whole, paise = int(n), int(round((n - int(n)) * 100))
	s = str(whole)
	if len(s) > 3:
		head, tail, groups = s[:-3], s[-3:], []
		while len(head) > 2:
			groups.insert(0, head[-2:])
			head = head[:-2]
		if head:
			groups.insert(0, head)
		s = ",".join(groups + [tail])
	return s + (f".{paise:02d}" if paise else "")


_ONES = "Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen".split()
_TENS = "_ _ Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety".split()


def _below_100(n):
	return _ONES[n] if n < 20 else _TENS[n // 10] + (" " + _ONES[n % 10] if n % 10 else "")


def _below_1000(n):
	hundreds, rest = divmod(n, 100)
	if not hundreds:
		return _below_100(rest)
	return _ONES[hundreds] + " Hundred" + (" and " + _below_100(rest) if rest else "")


def amount_in_words(amount):
	"""11,56,905 -> Eleven Lakhs Fifty Six Thousand Nine Hundred and Five Only."""
	amount = round(flt(amount), 2)
	rupees, paise = int(amount), int(round((amount - int(amount)) * 100))
	crore, rest = divmod(rupees, 10**7)
	lakh, rest = divmod(rest, 10**5)
	thousand, rest = divmod(rest, 1000)
	parts = []
	if crore:
		parts.append(_below_1000(crore) + (" Crores" if crore > 1 else " Crore"))
	if lakh:
		parts.append(_below_100(lakh) + (" Lakhs" if lakh > 1 else " Lakh"))
	if thousand:
		parts.append(_below_100(thousand) + " Thousand")
	if rest:
		parts.append(_below_1000(rest))
	words = " ".join(parts) or "Zero"
	if paise:
		words += " and " + _below_100(paise) + " Paise"
	return words + " Only."


def build_letter(rows, company, cheque_no):
	import openpyxl
	from openpyxl.styles.cell_style import StyleArray
	from openpyxl.utils import get_column_letter

	head, today = _head(company), getdate(nowdate())
	wb = openpyxl.load_workbook(TEMPLATE)
	ws = wb.active
	cols = [get_column_letter(i) for i in range(1, 14)]
	data_style = {c: copy(ws[f"{c}12"]._style) for c in cols}
	total_style = {c: copy(ws[f"{c}33"]._style) for c in cols}
	words_style, chq_style = copy(ws["A35"]._style), copy(ws["A37"]._style)
	data_h, total_h = ws.row_dimensions[12].height, ws.row_dimensions[33].height
	words_h, chq_h, sign_h = ws.row_dimensions[35].height, ws.row_dimensions[37].height, ws.row_dimensions[38].height
	for rng in list(ws.merged_cells.ranges):
		if rng.min_row >= 12:
			ws.unmerge_cells(str(rng))
	for r in range(12, 71):
		ws.row_dimensions[r].height = None
		for c in range(1, 23):
			cell = ws.cell(r, c)
			cell.value = None
			cell._style = StyleArray()

	ws["A1"], ws["A2"], ws["A3"] = head["title"], head["cin"], head["address"]
	ws["A4"] = "Date: " + today.strftime("%d/%m/%Y")
	branch = rows[0].boc_branch_name or BANK_TO[1]
	ws["A8"], ws["A9"] = BANK_TO[0], branch

	r = 12
	for i, row in enumerate(rows, 1):
		values = [i, "NEFT", row.boc_ifsc_code or "", str(row.boc_new_account_number or ""), row.pd_ifsc_code or "",
			str(row.pd_account_name or ""), "INR", row.amount, row.party_bank_name or "", "NEFT Union Bank of India",
			row.pd_party_name or "", None, None]
		for c, v in zip(cols, values):
			cell = ws[f"{c}{r}"]
			cell.value = v
			cell._style = copy(data_style[c])
		ws.row_dimensions[r].height = data_h
		r += 1
	last = r - 1
	for c in cols:
		ws[f"{c}{r}"]._style = copy(total_style[c])
	ws[f"G{r}"], ws[f"H{r}"] = "TOTAL", f"=SUM(H12:H{last})"
	ws.row_dimensions[r].height = total_h
	total = round(sum(x.amount for x in rows), 2)
	w = r + 2
	ws[f"A{w}"] = "Amount In Words: " + amount_in_words(total)
	ws[f"A{w}"]._style = copy(words_style)
	ws.row_dimensions[w].height = words_h
	ws.merge_cells(f"K{w}:M{w}")
	q = r + 4
	if cheque_no:
		ws[f"A{q}"] = "Chq. No. " + str(cheque_no).strip()
		ws[f"A{q}"]._style = copy(chq_style)
	ws.row_dimensions[q].height = chq_h
	ws.merge_cells(f"K{q + 1}:M{q + 1}")
	ws.row_dimensions[q + 1].height = sign_h
	ws.print_area = f"A1:M{q + 3}"
	out = io.BytesIO()
	wb.save(out)
	return out.getvalue(), total


def build_upload(rows, title):
	import openpyxl

	wb = openpyxl.Workbook()
	ws = wb.active
	ws.title = title[:31]
	for r in rows:
		ws.append(["C", r.amount, r.pd_ifsc_code or "", str(r.pd_account_name or ""), "10", r.pd_party_name or "", "NEFT"])
	for i in range(1, len(rows) + 1):
		ws[f"D{i}"].number_format = "@"
	for col, width in (("A", 6), ("B", 12), ("C", 15), ("D", 25), ("E", 6), ("F", 45), ("G", 8)):
		ws.column_dimensions[col].width = width
	out = io.BytesIO()
	wb.save(out)
	return out.getvalue()


def _send(name, content):
	frappe.response["filename"] = name
	frappe.response["filecontent"] = content
	frappe.response["type"] = "binary"


@frappe.whitelist()
def download_letter(from_date=None, to_date=None, company=None, cheque_no=None):
	"""File 1: the covering letter + NEFT table for the bank."""
	_allow()
	rows, comp = _prepare({"from_date": from_date, "to_date": to_date, "company": company})
	content, _total = build_letter(rows, comp, cheque_no)
	_send(f"{_head(comp)['short']} Union Bank Bulk NEFT DT-{getdate(nowdate()).strftime('%d-%m-%Y')}.xlsx", content)


@frappe.whitelist()
def download_upload(from_date=None, to_date=None, company=None, cheque_no=None):
	"""File 2: the bulk-upload sheet. Its name carries the file reference, date, total and cheque number."""
	_allow()
	rows, comp = _prepare({"from_date": from_date, "to_date": to_date, "company": company})
	total = round(sum(r.amount for r in rows), 2)
	now = now_datetime()
	digits = "".join(ch for ch in (rows[0].boc_ifsc_code or "") if ch.isdigit())
	branch_code = digits[-6:] if len(digits) >= 6 else digits
	ref = f"N{branch_code}{now.strftime('%d%m%Y%H%M')}"
	short = _head(comp)["short"]
	name = f"{short} {ref} RS.{now.strftime('%d-%m-%Y')} RS.{indian(total)}"
	if cheque_no and str(cheque_no).strip():
		name += f" CHEQ NO. {str(cheque_no).strip()}"
	_send(name + ".xlsx", build_upload(rows, f"{short} {ref}"))
