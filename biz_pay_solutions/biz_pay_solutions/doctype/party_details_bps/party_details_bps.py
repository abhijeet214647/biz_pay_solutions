# from frappe.model.document import Document
# class PartyDetailsBPS(Document):
# 	pass

# party_details_bps.py
# This is the controller for Party Details BPS

import frappe
from frappe.model.document import Document

class PartyDetailsBPS(Document):
    pass

#Working Code for Fetch Bank details After save.
# import frappe
# import requests
# from frappe.model.document import Document
# from frappe import _

# class PartyDetailsBPS(Document):
#     def validate(self):
#         if self.pd_ifsc_code:
#             self.validate_ifsc_code()

#     def validate_ifsc_code(self):
#         ifsc = self.pd_ifsc_code.strip().upper()
#         api_url = f"https://ifsc.razorpay.com/{ifsc}"

#         try:
#             response = requests.get(api_url, timeout=5)
#             if response.status_code != 200 or response.text.strip() == "Not Found":
#                 frappe.throw(_("Invalid IFSC Code. Please enter a valid Indian Bank IFSC."))
#             else:
#                 data = response.json()
#                 # Optionally you can auto-fill some fields:
#                 self.pd_bank_name = data.get("BANK")
#                 self.pd_branch_address = data.get("ADDRESS")
#         except Exception as e:
#             frappe.throw(_("Unable to validate IFSC Code. Please try again later."))




