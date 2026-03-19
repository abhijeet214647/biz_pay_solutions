# Copyright (c) 2025, Ritesh Sharma and contributors
# For license information, please see license.txt

# import frappe
""" from frappe.model.document import Document


class PaymentDetailsBPS(Document):  
	pass
 """

import frappe
from frappe.model.document import Document

class PaymentDetailsBPS(Document):
    def validate(self):
        """Ensure Net Amount is correctly calculated before save."""
        amount = self.pd_amount or 0
        tds = self.pd_tds_percentage or 0
        self.pd_net_amount = amount - ((tds / 100) * amount)



@frappe.whitelist()
def update_pd_date(docs):
    import json
    from frappe.utils import nowdate
    docs = json.loads(docs) if isinstance(docs, str) else docs

    for docname in docs:
        doc = frappe.get_doc("Payment Details BPS", docname)
        if doc.workflow_state == "New":
            doc.pd_date = nowdate()
            doc.save(ignore_permissions=True)

    frappe.db.commit()
    return "Done"
