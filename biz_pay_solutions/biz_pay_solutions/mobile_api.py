"""Phone-app additions for BizPay (the page /bizpay/m and the Android app).

Only the two calls where the phone app needs a little more than pay_api gives; every other call the app makes goes to
pay_api as it is. Runs as the logged-in user: no ignore_permissions, nothing is written.
"""

import frappe

from biz_pay_solutions.biz_pay_solutions import pay_api

BIZPAY_ROLES = ("System Manager", "Biz Pay Admin", "Site Supervisor")
PARTY_FIELDS = ["pd_bank_name", "pd_account_name", "pd_ifsc_code", "pd_branch", "pd_concerned_person_name", "pd_mobile_number"]


@frappe.whitelist()
def boot():
	"""pay_api.boot plus the person's BizPay roles (shown on the More screen)."""
	data = pay_api.boot()
	roles = set(frappe.get_roles())
	data["roles"] = [r for r in BIZPAY_ROLES if r in roles]
	return data


@frappe.whitelist()
def get_payment(name):
	"""pay_api.get_payment plus the party's bank details, for people who may read that Party Details BPS record."""
	row = pay_api.get_payment(name)
	party = row.get("pd_party_name")
	if party and frappe.has_permission(pay_api.PARTY, "read", doc=party):
		# the doctype lists pd_branch but the table may not have the column yet (schema not migrated): read only real columns
		columns = set(frappe.db.get_table_columns(pay_api.PARTY))
		p = frappe.db.get_value(pay_api.PARTY, party, [f for f in PARTY_FIELDS if f in columns], as_dict=True)
		if p:
			row["party_info"] = {
				"bank": p.get("pd_bank_name"),
				"account": p.get("pd_account_name"),
				"ifsc": p.get("pd_ifsc_code"),
				"branch": p.get("pd_branch"),
				"person": p.get("pd_concerned_person_name"),
				"mobile": p.get("pd_mobile_number"),
			}
	return row
