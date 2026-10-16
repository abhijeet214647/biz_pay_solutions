"""Email the two Union Bank files (bank letter + upload sheet) to the bank manager from inside BizPay.

  mail_info(...)         what the confirm screen shows: default To, counts and total, file names, subject/message, and which
                         mailbox the mail will go from
  send_union_files(...)  builds both Excel files (the same ones the Download button gives) and sends them

Who it is sent from: Frappe sends through the Email Account whose address matches the sender. So when the person pressing
the button has their own Gmail / Outlook connected as an outgoing Email Account, the mail goes from THEIR mailbox. If not, it is
blocked unless they explicitly choose the shared default account (then their name is on it, replies come to them and they get a
copy). Only Biz Pay Admin / System Manager can send; nothing is sent until send_union_files is called (the Send button).
"""

import re

import frappe
from frappe import _
from frappe.utils import escape_html, get_formatted_email, getdate, now_datetime, nowdate, validate_email_address

from biz_pay_solutions.biz_pay_solutions import bankfiles as B

DEFAULT_TO_KEY = "bizpay_bank_manager_email"
ROLES = ("System Manager", "Biz Pay Admin")


def _check():
	B._allow()
	if not set(frappe.get_roles()) & set(ROLES):
		frappe.throw(_("Only Biz Pay Admin can email the bank files"), frappe.PermissionError)


def _addresses(text, label):
	out = []
	for e in re.split(r"[,;\s]+", str(text or "")):
		if not e:
			continue
		if not validate_email_address(e):
			frappe.throw(_("{0}: {1} is not a valid email address").format(label, e))
		if e.lower() not in [x.lower() for x in out]:
			out.append(e)
	return out


def _sender():
	user = frappe.session.user
	email, name = frappe.db.get_value("User", user, ["email", "full_name"]) or (user, user)
	own = bool(frappe.db.exists("Email Account", {"email_id": email, "enable_outgoing": 1}))
	shared = frappe.db.get_value("Email Account", {"enable_outgoing": 1, "default_outgoing": 1}, "email_id")
	return {"email": email, "name": name, "own_account": own, "shared_email": shared}


def _files(filters, cheque_no):
	rows, comp = B._prepare(filters)
	letter, total = B.build_letter(rows, comp, cheque_no)
	head, now = B._head(comp), now_datetime()
	digits = "".join(ch for ch in (rows[0].boc_ifsc_code or "") if ch.isdigit())
	ref = f"N{digits[-6:] if len(digits) >= 6 else digits}{now.strftime('%d%m%Y%H%M')}"
	upload_name = f"{head['short']} {ref} RS.{now.strftime('%d-%m-%Y')} RS.{B.indian(total)}"
	if cheque_no and str(cheque_no).strip():
		upload_name += f" CHEQ NO. {str(cheque_no).strip()}"
	letter_name = f"{head['short']} Union Bank Bulk NEFT DT-{getdate(nowdate()).strftime('%d-%m-%Y')}.xlsx"
	files = [(letter_name, letter), (upload_name + ".xlsx", B.build_upload(rows, f"{head['short']} {ref}"))]
	return rows, comp, total, head, files


def _filters(from_date, to_date, company):
	return {"from_date": from_date, "to_date": to_date, "company": company}


@frappe.whitelist()
def mail_info(from_date=None, to_date=None, company=None, cheque_no=None):
	_check()
	rows, comp, total, head, files = _files(_filters(from_date, to_date, company), cheque_no)
	sender = _sender()
	cheque = str(cheque_no or "").strip()
	today = getdate(nowdate()).strftime("%d-%m-%Y")
	subject = f"Bulk NEFT payment - {head['title']} - DT {today}" + (f" - Chq. No. {cheque}" if cheque else "")
	message = (
		"Dear Sir/Madam,\n\n"
		f"Please find attached the bulk NEFT payment letter and the upload file for {len(rows)} beneficiaries, "
		f"total Rs. {B.indian(total)}" + (f", against cheque no. {cheque}" if cheque else "") + ".\n\n"
		f"Regards,\n{sender['name']}\n{head['title']}"
	)
	return {
		"to": frappe.defaults.get_global_default(DEFAULT_TO_KEY) or "",
		"count": len(rows),
		"total": total,
		"total_text": B.indian(total),
		"company": comp,
		"files": [{"name": n, "size": len(c)} for n, c in files],
		"subject": subject,
		"message": message,
		"sender": sender,
	}


@frappe.whitelist()
def send_union_files(to, cc=None, subject=None, message=None, from_date=None, to_date=None, company=None, cheque_no=None, use_shared=0, dry_run=0):
	_check()
	to_list, cc_list = _addresses(to, _("To")), _addresses(cc, _("CC"))
	if not to_list:
		frappe.throw(_("Enter the bank manager's email address"))
	if not str(subject or "").strip():
		frappe.throw(_("Subject is required"))
	sender = _sender()
	use_shared = bool(int(use_shared or 0))
	if sender["own_account"]:
		from_header, reply_to, mode = get_formatted_email(frappe.session.user), None, "own"
	elif use_shared and sender["shared_email"]:
		from_header = f"{sender['name']} (BizPay) <{sender['shared_email']}>"
		reply_to, mode = sender["email"], "shared"
		if sender["email"].lower() not in [x.lower() for x in to_list + cc_list]:
			cc_list.append(sender["email"])  # the person pressing Send keeps a copy
	else:
		return {
			"sent": False,
			"needs_account": True,
			"message": _("Your own email account ({0}) is not connected as an outgoing Email Account, so the mail cannot go from your Gmail/Outlook.").format(sender["email"]),
			"shared_email": sender["shared_email"],
		}

	rows, comp, total, head, files = _files(_filters(from_date, to_date, company), cheque_no)
	body = "<div>" + escape_html(str(message or "")).replace("\n", "<br>") + "</div>"
	plan = {"mode": mode, "from": from_header, "reply_to": reply_to, "to": to_list, "cc": cc_list, "subject": subject, "files": [n for n, _c in files], "count": len(rows), "total": total}
	if int(dry_run or 0):
		return {"sent": False, "dry_run": True, **plan}

	try:
		frappe.sendmail(
			recipients=to_list,
			cc=cc_list,
			sender=from_header,
			reply_to=reply_to,
			subject=subject.strip(),
			message=body,
			attachments=[{"fname": n, "fcontent": c} for n, c in files],
			now=True,
		)
	except Exception as e:
		frappe.log_error(title="BizPay bank mail failed")
		frappe.throw(_("The email could not be sent: {0}").format(str(e)[:300]))

	frappe.defaults.set_global_default(DEFAULT_TO_KEY, ", ".join(to_list))
	try:  # a durable trace of who sent what to whom (the Email Queue is cleaned up after a few days)
		frappe.get_doc(
			{
				"doctype": "Activity Log",
				"subject": f"BizPay: Union bank files emailed to {', '.join(to_list)} - {len(rows)} payments, Rs. {B.indian(total)}, from {from_header}",
				"status": "Success",
				"reference_doctype": "Report",
				"reference_name": B.REPORT,
			}
		).insert(ignore_permissions=True)
	except Exception:
		frappe.clear_last_message()
	return {"sent": True, **plan}
