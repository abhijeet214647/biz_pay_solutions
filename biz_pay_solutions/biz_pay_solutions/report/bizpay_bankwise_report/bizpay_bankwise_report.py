
# import frappe
# from frappe import _

# def execute(filters=None):
#     if not filters:
#         filters = {}

#     bank_name = filters.get("bank_name")
#     from_date = filters.get("from_date")
#     to_date = filters.get("to_date")

#     # Base conditions: only Approved
#     conditions = ["pd.workflow_state = 'Approved'"]

#     if bank_name:
#         conditions.append("pd.pd_bank_name = %(bank_name)s")
#     if from_date:
#         conditions.append("pd.pd_date >= %(from_date)s")
#     if to_date:
#         conditions.append("pd.pd_date <= %(to_date)s")

#     where_clause = " AND ".join(conditions)

#     # Base query (with Bank to Company join)
#     query = f"""
#         SELECT
#             pd.pd_date,
#             pd.pd_company_name,
#             pd.pd_project_name,
#             pd.pd_net_amount,
#             pd.pd_category_name,
#             pd.workflow_state,
#             pd.pd_party_name,
#             party.pd_account_name,
#             party.pd_ifsc_code,
#             boc.boc_new_account_number
#         FROM `tabPayment Details BPS` pd
#         LEFT JOIN `tabParty Details BPS` party
#             ON pd.pd_party_name = party.name
#         LEFT JOIN `tabBank to Company` boc
#             ON pd.pd_company_name = boc.boc_company_name
#            AND pd.pd_bank_name = boc.boc_bank_name
#         WHERE {where_clause}
#         ORDER BY pd.pd_date DESC
#     """

#     data = frappe.db.sql(query, filters, as_dict=True)

#     # Add formatted amount with ₹ symbol before value
#     for row in data:
#         if row.get("pd_net_amount") is not None:
#             row["formatted_amount"] = f"₹ {row['pd_net_amount']:,.2f}"
#         else:
#             row["formatted_amount"] = "₹ 0.00"

#     # -------------------------------
#     # ICICI Bank Ltd. → extra columns
#     # -------------------------------
#     if bank_name == "ICICI Bank Ltd.":
#         for row in data:
#             row['beneficiary_account_name'] = row['pd_party_name']
#             row['ppa_code_if_applicable'] = ''
#             row['remarks'] = 'NEFT FROM ACTIVE'

#         columns = [
#             {"label": _("Cheque / RTGS Slip No"), "fieldname": "cheque_rtgs_slip_no", "fieldtype": "Data", "width": 150},
#             {"label": _("SENDER ACCOUNT NO"), "fieldname": "boc_new_account_number", "fieldtype": "Data", "width": 200},
#             {"label": _("Amount"), "fieldname": "formatted_amount", "fieldtype": "Data", "width": 120},
#             {"label": _("BENEFICIARY ACCOUNT NO"), "fieldname": "pd_account_name", "fieldtype": "Data", "width": 200},
#             {"label": _("BENEFICIARY ACCOUNT NAME"), "fieldname": "beneficiary_account_name", "fieldtype": "Data", "width": 200},
#             {"label": _("BENEFICIARY IFSC"), "fieldname": "pd_ifsc_code", "fieldtype": "Data", "width": 150},
#             {"label": _("PPA Code (If Applicable)"), "fieldname": "ppa_code_if_applicable", "fieldtype": "Data", "width": 150},
#             {"label": _("Remarks"), "fieldname": "remarks", "fieldtype": "Data", "width": 200},
#         ]

#     # -------------------------------
#     # United Bank of India → extra columns
#     # -------------------------------
#     elif bank_name == "United Bank of India":
#         for row in data:
#             row['Code'] = 'C'
#             row['NoCode'] = '10'
#             row['beneficiary_account_name'] = row['pd_party_name']

#         columns = [
#             {"label": _("Code"), "fieldname": "Code", "fieldtype": "Data", "width": 80},
#             {"label": _("Amount"), "fieldname": "formatted_amount", "fieldtype": "Data", "width": 120},
#             {"label": _("Beneficiary IFSC"), "fieldname": "pd_ifsc_code", "fieldtype": "Data", "width": 150},
#             {"label": _("Receiver A/C"), "fieldname": "pd_account_name", "fieldtype": "Data", "width": 200},
#             {"label": _("NoCode"), "fieldname": "NoCode", "fieldtype": "Data", "width": 80},
#             {"label": _("Beneficiary Name"), "fieldname": "beneficiary_account_name", "fieldtype": "Data", "width": 200},
#         ]

#     # -------------------------------
#     # Default case for other banks
#     # -------------------------------
#     else:
#         columns = [
#             {"label": _("Date"), "fieldname": "pd_date", "fieldtype": "Date", "width": 120},
#             {"label": _("Company Name"), "fieldname": "pd_company_name", "fieldtype": "Data", "width": 200},
#             {"label": _("Project Name"), "fieldname": "pd_project_name", "fieldtype": "Data", "width": 200},
#             {"label": _("Net Amount"), "fieldname": "formatted_amount", "fieldtype": "Data", "width": 120},
#             {"label": _("Party Name"), "fieldname": "pd_party_name", "fieldtype": "Data", "width": 200},
#         ]

#     # ============================================
#     # 🔹 NEW LOGIC: Total Net Amount Summary Card
#     # ============================================
#     if data:
#         total_net_amount = sum(row.get("pd_net_amount") or 0 for row in data)
#         formatted_total = f"₹ {total_net_amount:,.2f}"

#         message = f"""
#         <div style="margin-bottom:12px;display:flex;flex-wrap:wrap;gap:12px;">
#             <div style="flex:1 1 260px;min-width:260px;max-width:100%;
#                         padding:12px 16px;border:1px solid #e5e7eb;
#                         border-radius:12px;background:#fff;
#                         box-shadow:0 1px 2px rgba(0,0,0,0.05);">
#                 <div style="font-size:12px;color:#6b7280;text-transform:uppercase;">
#                     Total Net Amount ({bank_name})
#                 </div>
#                 <div style="font-size:24px;font-weight:700;margin-top:4px;color:#16a34a;">
#                     {formatted_total}
#                 </div>
#             </div>
#         </div>
#         """
#     else:
#         message = "<div style='margin:8px 0;color:#9ca3af;'>No records found.</div>"

#     # return → (columns, data, message, chart, summary)
#     return columns, data, message, None, None










# ndk working code 


# import frappe
# from frappe import _

# def execute(filters=None):
#     if not filters:
#         filters = {}

#     bank_name = filters.get("bank_name")
#     from_date = filters.get("from_date")
#     to_date = filters.get("to_date")

#     # Base conditions: only Approved
#     conditions = ["pd.workflow_state = 'Approved'"]

#     if bank_name:
#         conditions.append("pd.pd_bank_name = %(bank_name)s")
#     if from_date:
#         conditions.append("pd.pd_date >= %(from_date)s")
#     if to_date:
#         conditions.append("pd.pd_date <= %(to_date)s")

#     where_clause = " AND ".join(conditions)

#     query = f"""
#         SELECT
#             pd.pd_date,
#             pd.pd_company_name,
#             pd.pd_project_name,
#             pd.pd_net_amount,
#             pd.pd_category_name,
#             pd.workflow_state,
#             pd.pd_party_name,
#             party.pd_account_name,
#             party.pd_ifsc_code,
#             boc.boc_new_account_number
#         FROM `tabPayment Details BPS` pd
#         LEFT JOIN `tabParty Details BPS` party
#             ON pd.pd_party_name = party.name
#         LEFT JOIN `tabBank to Company` boc
#             ON pd.pd_company_name = boc.boc_company_name
#            AND pd.pd_bank_name = boc.boc_bank_name
#         WHERE {where_clause}
#         ORDER BY pd.pd_date DESC
#     """

#     data = frappe.db.sql(query, filters, as_dict=True)

#     # -------------------------------
#     # ICICI Bank Ltd.
#     # -------------------------------
#     if bank_name == "ICICI Bank Ltd.":
#         for row in data:
#             row["beneficiary_account_name"] = row["pd_party_name"]
#             row["ppa_code_if_applicable"] = ""
#             row["remarks"] = "NEFT FROM ACTIVE"

#         columns = [
#             {"label": _("Cheque / RTGS Slip No"), "fieldname": "cheque_rtgs_slip_no", "fieldtype": "Data", "width": 150},
#             {"label": _("SENDER ACCOUNT NO"), "fieldname": "boc_new_account_number", "fieldtype": "Data", "width": 200},
#             {"label": _("Amount"), "fieldname": "pd_net_amount", "fieldtype": "Float", "width": 120},
#             {"label": _("BENEFICIARY ACCOUNT NO"), "fieldname": "pd_account_name", "fieldtype": "Data", "width": 200},
#             {"label": _("BENEFICIARY ACCOUNT NAME"), "fieldname": "beneficiary_account_name", "fieldtype": "Data", "width": 200},
#             {"label": _("BENEFICIARY IFSC"), "fieldname": "pd_ifsc_code", "fieldtype": "Data", "width": 150},
#             {"label": _("PPA Code (If Applicable)"), "fieldname": "ppa_code_if_applicable", "fieldtype": "Data", "width": 150},
#             {"label": _("Remarks"), "fieldname": "remarks", "fieldtype": "Data", "width": 200},
#         ]

#     # -------------------------------
#     # United Bank of India
#     # -------------------------------
#     elif bank_name == "United Bank of India":
#         for row in data:
#             row["Code"] = "C"
#             row["NoCode"] = "10"
#             row["beneficiary_account_name"] = row["pd_party_name"]

#         columns = [
#             {"label": _("Code"), "fieldname": "Code", "fieldtype": "Data", "width": 80},
#             {"label": _("Amount"), "fieldname": "pd_net_amount", "fieldtype": "Float", "width": 120},
#             {"label": _("Beneficiary IFSC"), "fieldname": "pd_ifsc_code", "fieldtype": "Data", "width": 150},
#             {"label": _("Receiver A/C"), "fieldname": "pd_account_name", "fieldtype": "Data", "width": 200},
#             {"label": _("NoCode"), "fieldname": "NoCode", "fieldtype": "Data", "width": 80},
#             {"label": _("Beneficiary Name"), "fieldname": "beneficiary_account_name", "fieldtype": "Data", "width": 200},
#         ]

    
#     # -------------------------------
#     # Default case
#     # -------------------------------
#     else:
#         columns = [
#             {"label": _("Date"), "fieldname": "pd_date", "fieldtype": "Date", "width": 120},
#             {"label": _("Company Name"), "fieldname": "pd_company_name", "fieldtype": "Data", "width": 200},
#             {"label": _("Project Name"), "fieldname": "pd_project_name", "fieldtype": "Data", "width": 200},
#             {"label": _("Net Amount"), "fieldname": "pd_net_amount", "fieldtype": "Float", "width": 120},
#             {"label": _("Party Name"), "fieldname": "pd_party_name", "fieldtype": "Data", "width": 200},
#         ]

#     # ============================================
#     # 🔹 SUMMARY CARD (₹ SIGN HERE ONLY)
#     # ============================================

#     if data:
#         total_net_amount = sum(row.get("pd_net_amount") or 0 for row in data)
#         formatted_total = f"₹ {total_net_amount:,.2f}"

#         # ---- append total row according to column set ----
#         if bank_name == "ICICI Bank Ltd.":
#             data.append({
#                 "cheque_rtgs_slip_no": "Total",
#                 "boc_new_account_number": "",
#                 "pd_net_amount": total_net_amount,
#                 "pd_account_name": "",
#                 "beneficiary_account_name": "",
#                 "pd_ifsc_code": "",
#                 "ppa_code_if_applicable": "",
#                 "remarks": ""
#             })

#         elif bank_name == "United Bank of India":
#             data.append({
#                 "Code": "Total",
#                 "pd_net_amount": total_net_amount,
#                 "pd_ifsc_code": "",
#                 "pd_account_name": "",
#                 "NoCode": "",
#                 "beneficiary_account_name": ""
#             })

#         else:
#             data.append({
#                 "pd_date": "",
#                 "pd_company_name": "",
#                 "pd_project_name": "Total",
#                 "pd_net_amount": total_net_amount,
#                 "pd_party_name": ""
#             })

#         message = f"""
#         <div style="margin-bottom:12px;display:flex;flex-wrap:wrap;gap:12px;">
#             <div style="flex:1 1 260px;min-width:260px;
#                         padding:12px 16px;border:1px solid #e5e7eb;
#                         border-radius:12px;background:#fff;
#                         box-shadow:0 1px 2px rgba(0,0,0,0.05);">
#                 <div style="font-size:12px;color:#6b7280;text-transform:uppercase;">
#                     Total Net Amount ({bank_name})
#                 </div>
#                 <div style="font-size:24px;font-weight:700;margin-top:4px;color:#16a34a;">
#                     {formatted_total}
#                 </div>
#             </div>
#         </div>
#         """
#     else:
#         message = "<div style='margin:8px 0;color:#9ca3af;'>No records found.</div>"

#     return columns, data, message, None, None
# import frappe
# from frappe import _

# def execute(filters=None):
#     if not filters:
#         filters = {}

#     bank_name = filters.get("bank_name")
#     from_date = filters.get("from_date")
#     to_date = filters.get("to_date")

#     # Safety check
#     if not bank_name:
#         frappe.throw(_("Please select a Bank Name"))

#     conditions = ["pd.workflow_state = 'Approved'"]

#     if bank_name:
#         conditions.append("pd.pd_bank_name = %(bank_name)s")
#     if from_date:
#         conditions.append("pd.pd_date >= %(from_date)s")
#     if to_date:
#         conditions.append("pd.pd_date <= %(to_date)s")

#     where_clause = " AND ".join(conditions)

#     query = f"""
#         SELECT
#             pd.pd_date,
#             pd.pd_company_name,
#             pd.pd_project_name,
#             pd.pd_net_amount,
#             pd.pd_category_name,
#             pd.workflow_state,
#             pd.pd_party_name,
#             party.pd_account_name,
#             party.pd_ifsc_code,
#             party.pd_bank_name AS party_bank_name,
#             boc.boc_new_account_number
#         FROM `tabPayment Details BPS` pd
#         LEFT JOIN `tabParty Details BPS` party
#             ON pd.pd_party_name = party.name
#         LEFT JOIN `tabBank to Company` boc
#             ON pd.pd_company_name = boc.boc_company_name
#            AND pd.pd_bank_name = boc.boc_bank_name
#         WHERE {where_clause}
#         ORDER BY pd.pd_date DESC
#     """

#     data = frappe.db.sql(query, filters, as_dict=True)

#     if not data:
#         frappe.msgprint(_("No approved records found for selected filters."))

#     # -------------------------------
#     # ICICI Bank Ltd.
#     # -------------------------------
#     if bank_name == "ICICI Bank Ltd.":
#         for row in data:
#             row["cheque_rtgs_slip_no"] = ""
#             row["beneficiary_account_name"] = row.get("pd_party_name", "")
#             row["ppa_code_if_applicable"] = ""
#             row["remarks"] = "NEFT FROM ACTIVE"

#         columns = [
#             {"label": _("Cheque / RTGS Slip No"),       "fieldname": "cheque_rtgs_slip_no",       "fieldtype": "Data",  "width": 150},
#             {"label": _("Sender Account No"),            "fieldname": "boc_new_account_number",    "fieldtype": "Data",  "width": 200},
#             {"label": _("Amount"),                       "fieldname": "pd_net_amount",             "fieldtype": "Float", "width": 120},
#             {"label": _("Beneficiary Account No"),       "fieldname": "pd_account_name",           "fieldtype": "Data",  "width": 200},
#             {"label": _("Beneficiary Account Name"),     "fieldname": "beneficiary_account_name",  "fieldtype": "Data",  "width": 200},
#             {"label": _("Beneficiary IFSC"),             "fieldname": "pd_ifsc_code",              "fieldtype": "Data",  "width": 150},
#             {"label": _("PPA Code (If Applicable)"),     "fieldname": "ppa_code_if_applicable",    "fieldtype": "Data",  "width": 150},
#             {"label": _("Remarks"),                      "fieldname": "remarks",                   "fieldtype": "Data",  "width": 200},
#         ]

#     # -------------------------------
#     # United Bank of India
#     # -------------------------------
#     elif bank_name == "United Bank of India":
#         for row in data:
#             row["code"]                   = "C"
#             row["no_code"]                = "10"
#             row["beneficiary_name"]       = row.get("pd_party_name", "")

#         columns = [
#             {"label": _("Code"),            "fieldname": "code",              "fieldtype": "Data",  "width": 80},
#             {"label": _("Amount"),          "fieldname": "pd_net_amount",     "fieldtype": "Float", "width": 120},
#             {"label": _("Beneficiary IFSC"),"fieldname": "pd_ifsc_code",      "fieldtype": "Data",  "width": 150},
#             {"label": _("Receiver A/C"),    "fieldname": "pd_account_name",   "fieldtype": "Data",  "width": 200},
#             {"label": _("NoCode"),          "fieldname": "no_code",           "fieldtype": "Data",  "width": 80},
#             {"label": _("Beneficiary Name"),"fieldname": "beneficiary_name",  "fieldtype": "Data",  "width": 200},
#         ]

#     # -------------------------------
#     # Union Bank of India
#     # -------------------------------
#     elif bank_name == "Union Bank of India":
#         for row in data:
#             row["payment_type"]        = "NEFT"
#             row["payee_ifsc"]          = row.get("pd_ifsc_code", "")
#             row["sender_ac"]           = row.get("boc_new_account_number", "")
#             row["beneficiary_ifsc"]    = row.get("pd_ifsc_code", "")
#             row["receiver_account_no"] = row.get("pd_account_name", "")
#             row["transaction_currency"]= "INR"
#             row["amount"]              = row.get("pd_net_amount", 0)
#             row["beneficiary_bank"]    = row.get("party_bank_name", bank_name)
#             row["transaction_remarks"] = "Payment via Union Bank"
#             row["beneficiary_name"]    = row.get("pd_party_name", "")
#             row["user_email"]          = ""
#             row["user_mobile"]         = ""

#         columns = [
#             {"label": _("Payment Type"),         "fieldname": "payment_type",         "fieldtype": "Data",  "width": 120},
#             {"label": _("Payee IFSC"),            "fieldname": "payee_ifsc",           "fieldtype": "Data",  "width": 150},
#             {"label": _("Sender A/C"),            "fieldname": "sender_ac",            "fieldtype": "Data",  "width": 180},
#             {"label": _("Beneficiary IFSC"),      "fieldname": "beneficiary_ifsc",     "fieldtype": "Data",  "width": 150},
#             {"label": _("Receiver Account No."),  "fieldname": "receiver_account_no",  "fieldtype": "Data",  "width": 180},
#             {"label": _("Transaction Currency"),  "fieldname": "transaction_currency", "fieldtype": "Data",  "width": 120},
#             {"label": _("Amount"),                "fieldname": "amount",               "fieldtype": "Float", "width": 120},
#             {"label": _("Beneficiary Bank"),      "fieldname": "beneficiary_bank",     "fieldtype": "Data",  "width": 180},
#             {"label": _("Transaction Remarks"),   "fieldname": "transaction_remarks",  "fieldtype": "Data",  "width": 200},
#             {"label": _("Beneficiary Name"),      "fieldname": "beneficiary_name",     "fieldtype": "Data",  "width": 200},
#             {"label": _("User Email ID"),         "fieldname": "user_email",           "fieldtype": "Data",  "width": 200},
#             {"label": _("User Mobile Number"),    "fieldname": "user_mobile",          "fieldtype": "Data",  "width": 150},
#         ]

#     # -------------------------------
#     # Default (fallback)
#     # -------------------------------
#     else:
#         columns = [
#             {"label": _("Date"),         "fieldname": "pd_date",        "fieldtype": "Date",  "width": 120},
#             {"label": _("Company Name"), "fieldname": "pd_company_name","fieldtype": "Data",  "width": 200},
#             {"label": _("Project Name"), "fieldname": "pd_project_name","fieldtype": "Data",  "width": 200},
#             {"label": _("Net Amount"),   "fieldname": "pd_net_amount",  "fieldtype": "Float", "width": 120},
#             {"label": _("Party Name"),   "fieldname": "pd_party_name",  "fieldtype": "Data",  "width": 200},
#         ]

#     return columns, data




# durgesh sir working code 


# import frappe
# from frappe import _

# def execute(filters=None):
#     if not filters:
#         filters = {}

#     bank_name = filters.get("bank_name")
#     from_date = filters.get("from_date")
#     to_date = filters.get("to_date")

#     # Base conditions: only Approved
#     conditions = ["pd.workflow_state = 'Approved'"]

#     if bank_name:
#         conditions.append("pd.pd_bank_name = %(bank_name)s")
#     if from_date:
#         conditions.append("pd.pd_date >= %(from_date)s")
#     if to_date:
#         conditions.append("pd.pd_date <= %(to_date)s")

#     where_clause = " AND ".join(conditions)

#     query = f"""
#         SELECT
#             pd.pd_date,
#             pd.pd_company_name,
#             pd.pd_project_name,
#             pd.pd_net_amount,
#             pd.pd_category_name,
#             pd.workflow_state,
#             pd.pd_party_name,
#             party.pd_account_name,
#             party.pd_ifsc_code,
#             boc.boc_new_account_number
#         FROM `tabPayment Details BPS` pd
#         LEFT JOIN `tabParty Details BPS` party
#             ON pd.pd_party_name = party.name
#         LEFT JOIN `tabBank to Company` boc
#             ON pd.pd_company_name = boc.boc_company_name
#            AND pd.pd_bank_name = boc.boc_bank_name
#         WHERE {where_clause}
#         ORDER BY pd.pd_date DESC
#     """

#     data = frappe.db.sql(query, filters, as_dict=True)

#     # -------------------------------
#     # ICICI Bank Ltd.
#     # -------------------------------
#     if bank_name == "ICICI Bank Ltd.":
#         for row in data:
#             row["beneficiary_account_name"] = row["pd_party_name"]
#             row["ppa_code_if_applicable"] = ""
#             row["remarks"] = "NEFT FROM ACTIVE"

#         columns = [
#             {"label": _("Cheque / RTGS Slip No"), "fieldname": "cheque_rtgs_slip_no", "fieldtype": "Data", "width": 150},
#             {"label": _("SENDER ACCOUNT NO"), "fieldname": "boc_new_account_number", "fieldtype": "Data", "width": 200},
#             {"label": _("Amount"), "fieldname": "pd_net_amount", "fieldtype": "Float", "width": 120},
#             {"label": _("BENEFICIARY ACCOUNT NO"), "fieldname": "pd_account_name", "fieldtype": "Data", "width": 200},
#             {"label": _("BENEFICIARY ACCOUNT NAME"), "fieldname": "beneficiary_account_name", "fieldtype": "Data", "width": 200},
#             {"label": _("BENEFICIARY IFSC"), "fieldname": "pd_ifsc_code", "fieldtype": "Data", "width": 150},
#             {"label": _("PPA Code (If Applicable)"), "fieldname": "ppa_code_if_applicable", "fieldtype": "Data", "width": 150},
#             {"label": _("Remarks"), "fieldname": "remarks", "fieldtype": "Data", "width": 200},
#         ]

#     # -------------------------------
#     # United Bank of India
#     # -------------------------------
#     elif bank_name == "United Bank of India":
#         for row in data:
#             row["Code"] = "C"
#             row["NoCode"] = "10"
#             row["beneficiary_account_name"] = row["pd_party_name"]

#         columns = [
#             {"label": _("Code"), "fieldname": "Code", "fieldtype": "Data", "width": 80},
#             {"label": _("Amount"), "fieldname": "pd_net_amount", "fieldtype": "Float", "width": 120},
#             {"label": _("Beneficiary IFSC"), "fieldname": "pd_ifsc_code", "fieldtype": "Data", "width": 150},
#             {"label": _("Receiver A/C"), "fieldname": "pd_account_name", "fieldtype": "Data", "width": 200},
#             {"label": _("NoCode"), "fieldname": "NoCode", "fieldtype": "Data", "width": 80},
#             {"label": _("Beneficiary Name"), "fieldname": "beneficiary_account_name", "fieldtype": "Data", "width": 200},
#         ]

#     # -------------------------------
#     # Default case
#     # -------------------------------
#     else:
#         columns = [
#             {"label": _("Date"), "fieldname": "pd_date", "fieldtype": "Date", "width": 120},
#             {"label": _("Company Name"), "fieldname": "pd_company_name", "fieldtype": "Data", "width": 200},
#             {"label": _("Project Name"), "fieldname": "pd_project_name", "fieldtype": "Data", "width": 200},
#             {"label": _("Net Amount"), "fieldname": "pd_net_amount", "fieldtype": "Float", "width": 120},
#             {"label": _("Party Name"), "fieldname": "pd_party_name", "fieldtype": "Data", "width": 200},
#         ]

#     # ============================================
#     # 🔹 SUMMARY CARD (₹ SIGN HERE ONLY)
#     # ============================================
    



#     if data:
#         total_net_amount = sum(row.get("pd_net_amount") or 0 for row in data)
#         formatted_total = f"₹ {total_net_amount:,.2f}"

#         message = f"""
#         <div style="margin-bottom:12px;display:flex;flex-wrap:wrap;gap:12px;">
#             <div style="flex:1 1 260px;min-width:260px;
#                         padding:12px 16px;border:1px solid #e5e7eb;
#                         border-radius:12px;background:#fff;
#                         box-shadow:0 1px 2px rgba(0,0,0,0.05);">
#                 <div style="font-size:12px;color:#6b7280;text-transform:uppercase;">
#                     Total Net Amount ({bank_name})
#                 </div>
#                 <div style="font-size:24px;font-weight:700;margin-top:4px;color:#16a34a;">
#                     {formatted_total}
#                 </div>
#             </div>
#         </div>
#         """
#     else:
#         message = "<div style='margin:8px 0;color:#9ca3af;'>No records found.</div>"

#     return columns, data, message, None, None





import frappe
from frappe import _

from biz_pay_solutions.biz_pay_solutions import bankfiles

def execute(filters=None):
    if not filters:
        filters = {}

    bank_name = filters.get("bank_name")
    from_date = filters.get("from_date")
    to_date = filters.get("to_date")

    # Union Bank (bulk NEFT, same table as the bank letter): rows, Payee IFSC and the two Excel files live in bankfiles.py.
    # "United Bank of India 2" is the older name of this same selection.
    if bank_name in ("Union Bank Of India", "United Bank of India 2"):
        return bankfiles.letter_report(filters)

    # Base conditions: only Approved
    conditions = ["pd.workflow_state = 'Approved'"]

    # -----------------------------------
    # Filter Fix
    # United Bank of India 2 select hone par
    # United Bank of India ka data uthao
    # -----------------------------------
    if bank_name:
        if bank_name == "United Bank of India 2":
            conditions.append("pd.pd_bank_name = 'United Bank of India'")
        else:
            conditions.append("pd.pd_bank_name = %(bank_name)s")

    if from_date:
        conditions.append("pd.pd_date >= %(from_date)s")

    if to_date:
        conditions.append("pd.pd_date <= %(to_date)s")

    where_clause = " AND ".join(conditions)

    query = f"""
        SELECT
            pd.pd_date,
            pd.pd_company_name,
            pd.pd_project_name,
            pd.pd_net_amount,
            pd.pd_category_name,
            pd.workflow_state,
            pd.pd_party_name,
            party.pd_account_name,
            party.pd_ifsc_code,
            party.pd_bank_name AS party_bank_name,
            boc.boc_new_account_number
        FROM `tabPayment Details BPS` pd
        LEFT JOIN `tabParty Details BPS` party
            ON pd.pd_party_name = party.name
        LEFT JOIN `tabBank to Company` boc
            ON pd.pd_company_name = boc.boc_company_name
           AND pd.pd_bank_name = boc.boc_bank_name
        WHERE {where_clause}
        ORDER BY pd.pd_date DESC
    """

    data = frappe.db.sql(query, filters, as_dict=True)

    # Union Bank upload sheet: beneficiaries who also bank with Union Bank are not part of it (see Bizpay Union to Union Report)
    if bank_name == "United Bank of India":
        data = [
            row for row in data
            if not bankfiles.is_union(row.get("party_bank_name"), row.get("pd_ifsc_code"))
        ]
        data.sort(key=lambda row: (row.get("pd_party_name") or "").strip().lower())

    # --------------------------------
    # ICICI Bank Ltd.
    # --------------------------------
    if bank_name == "ICICI Bank Ltd.":

        for row in data:
            row["beneficiary_account_name"] = row["pd_party_name"]
            row["ppa_code_if_applicable"] = ""
            row["remarks"] = "NEFT FROM ACTIVE"

        columns = [
            {
                "label":"Cheque / RTGS Slip No",
                "fieldname":"cheque_rtgs_slip_no",
                "fieldtype":"Data",
                "width":150
            },
            {
                "label":"SENDER ACCOUNT NO",
                "fieldname":"boc_new_account_number",
                "fieldtype":"Data",
                "width":200
            },
            {
                "label":"Amount",
                "fieldname":"pd_net_amount",
                "fieldtype":"Float",
                "width":120
            },
            {
                "label":"BENEFICIARY ACCOUNT NO",
                "fieldname":"pd_account_name",
                "fieldtype":"Data",
                "width":200
            },
            {
                "label":"BENEFICIARY ACCOUNT NAME",
                "fieldname":"beneficiary_account_name",
                "fieldtype":"Data",
                "width":200
            },
            {
                "label":"BENEFICIARY IFSC",
                "fieldname":"pd_ifsc_code",
                "fieldtype":"Data",
                "width":150
            },
            {
                "label":"PPA Code (If Applicable)",
                "fieldname":"ppa_code_if_applicable",
                "fieldtype":"Data",
                "width":150
            },
            {
                "label":"Remarks",
                "fieldname":"remarks",
                "fieldtype":"Data",
                "width":200
            }
        ]

    # --------------------------------
    # United Bank of India
    # --------------------------------
    elif bank_name == "United Bank of India":

        for row in data:
            row["Code"] = "C"
            row["NoCode"] = "10"
            row["Mode"] = "NEFT"
            row["beneficiary_account_name"] = row["pd_party_name"]

        columns = [
            {
                "label":"Code",
                "fieldname":"Code",
                "fieldtype":"Data",
                "width":80
            },
            {
                "label":"Amount",
                "fieldname":"pd_net_amount",
                "fieldtype":"Float",
                "width":120
            },
            {
                "label":"Beneficiary IFSC",
                "fieldname":"pd_ifsc_code",
                "fieldtype":"Data",
                "width":150
            },
            {
                "label":"Receiver A/C",
                "fieldname":"pd_account_name",
                "fieldtype":"Data",
                "width":200
            },
            {
                "label":"NoCode",
                "fieldname":"NoCode",
                "fieldtype":"Data",
                "width":80
            },
            {
                "label":"Beneficiary Name",
                "fieldname":"beneficiary_account_name",
                "fieldtype":"Data",
                "width":200
            },
            {
                "label":"Mode",
                "fieldname":"Mode",
                "fieldtype":"Data",
                "width":80
            }
        ]

    # --------------------------------
    # United Bank of India 2
    # --------------------------------
    elif bank_name == "United Bank of India 2":

        for row in data:
            row["payment_type"]         = "NEFT"
            row["payee_ifsc"]           = row.get("pd_ifsc_code","")
            row["sender_ac"]            = row.get("boc_new_account_number","")
            row["beneficiary_ifsc"]     = row.get("pd_ifsc_code","")
            row["receiver_account_no"]  = row.get("pd_account_name","")
            row["transaction_currency"] = "INR"
            row["amount"]               = row.get("pd_net_amount",0)
            row["beneficiary_bank"]     = row.get("party_bank_name","United Bank of India")
            row["transaction_remarks"]  = "Payment via Union Bank"
            row["beneficiary_name"]     = row.get("pd_party_name","")
            row["user_email"]           = ""
            row["user_mobile"]          = ""

        columns = [
            {
                "label":"Payment Type",
                "fieldname":"payment_type",
                "fieldtype":"Data",
                "width":120
            },
            {
                "label":"Payee IFSC",
                "fieldname":"payee_ifsc",
                "fieldtype":"Data",
                "width":150
            },
            {
                "label":"Sender A/C",
                "fieldname":"sender_ac",
                "fieldtype":"Data",
                "width":180
            },
            {
                "label":"Beneficiary IFSC",
                "fieldname":"beneficiary_ifsc",
                "fieldtype":"Data",
                "width":150
            },
            {
                "label":"Receiver Account No.",
                "fieldname":"receiver_account_no",
                "fieldtype":"Data",
                "width":180
            },
            {
                "label":"Transaction Currency",
                "fieldname":"transaction_currency",
                "fieldtype":"Data",
                "width":120
            },
            {
                "label":"Amount",
                "fieldname":"amount",
                "fieldtype":"Float",
                "width":120
            },
            {
                "label":"Beneficiary Bank",
                "fieldname":"beneficiary_bank",
                "fieldtype":"Data",
                "width":180
            },
            {
                "label":"Transaction Remarks",
                "fieldname":"transaction_remarks",
                "fieldtype":"Data",
                "width":200
            },
            {
                "label":"Beneficiary Name",
                "fieldname":"beneficiary_name",
                "fieldtype":"Data",
                "width":200
            },
            {
                "label":"User Email ID",
                "fieldname":"user_email",
                "fieldtype":"Data",
                "width":180
            },
            {
                "label":"User Mobile Number",
                "fieldname":"user_mobile",
                "fieldtype":"Data",
                "width":150
            }
        ]

    # --------------------------------
    # Default
    # --------------------------------
    else:
        columns = [
            {
                "label":"Date",
                "fieldname":"pd_date",
                "fieldtype":"Date",
                "width":120
            },
            {
                "label":"Company Name",
                "fieldname":"pd_company_name",
                "fieldtype":"Data",
                "width":200
            },
            {
                "label":"Project Name",
                "fieldname":"pd_project_name",
                "fieldtype":"Data",
                "width":200
            },
            {
                "label":"Net Amount",
                "fieldname":"pd_net_amount",
                "fieldtype":"Float",
                "width":120
            },
            {
                "label":"Party Name",
                "fieldname":"pd_party_name",
                "fieldtype":"Data",
                "width":200
            }
        ]


    # ==================================
    # Summary + Total Row
    # ==================================
    if data:

        total_net_amount = sum(
            row.get("pd_net_amount") or row.get("amount") or 0
            for row in data
        )

        formatted_total = f"₹ {total_net_amount:,.2f}"

        if bank_name=="ICICI Bank Ltd.":
            data.append({
                "cheque_rtgs_slip_no":"Total",
                "pd_net_amount":total_net_amount
            })

        elif bank_name=="United Bank of India":
            data.append({
                "Code":"Total",
                "pd_net_amount":total_net_amount
            })

        elif bank_name=="United Bank of India 2":
            data.append({
                "payment_type":"Total",
                "amount":total_net_amount
            })

        else:
            data.append({
                "pd_project_name":"Total",
                "pd_net_amount":total_net_amount
            })

        message=f"""
        <div style="margin-bottom:12px;">
            <div style="
                padding:12px 16px;
                border:1px solid #e5e7eb;
                border-radius:12px;
                background:#fff;">
                <div style="
                    font-size:12px;
                    color:#6b7280;">
                    Total Net Amount ({bank_name})
                </div>
                <div style="
                    font-size:24px;
                    font-weight:700;
                    margin-top:4px;
                    color:#16a34a;">
                    {formatted_total}
                </div>
            </div>
        </div>
        """

    else:
        message="<div style='color:#9ca3af;'>No records found.</div>"

    return columns, data, message, None, None