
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


import frappe
from frappe import _

def execute(filters=None):
    if not filters:
        filters = {}

    bank_name = filters.get("bank_name")
    from_date = filters.get("from_date")
    to_date = filters.get("to_date")

    # Base conditions: only Approved
    conditions = ["pd.workflow_state = 'Approved'"]

    if bank_name:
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

    # -------------------------------
    # ICICI Bank Ltd.
    # -------------------------------
    if bank_name == "ICICI Bank Ltd.":
        for row in data:
            row["beneficiary_account_name"] = row["pd_party_name"]
            row["ppa_code_if_applicable"] = ""
            row["remarks"] = "NEFT FROM ACTIVE"

        columns = [
            {"label": _("Cheque / RTGS Slip No"), "fieldname": "cheque_rtgs_slip_no", "fieldtype": "Data", "width": 150},
            {"label": _("SENDER ACCOUNT NO"), "fieldname": "boc_new_account_number", "fieldtype": "Data", "width": 200},
            {"label": _("Amount"), "fieldname": "pd_net_amount", "fieldtype": "Float", "width": 120},
            {"label": _("BENEFICIARY ACCOUNT NO"), "fieldname": "pd_account_name", "fieldtype": "Data", "width": 200},
            {"label": _("BENEFICIARY ACCOUNT NAME"), "fieldname": "beneficiary_account_name", "fieldtype": "Data", "width": 200},
            {"label": _("BENEFICIARY IFSC"), "fieldname": "pd_ifsc_code", "fieldtype": "Data", "width": 150},
            {"label": _("PPA Code (If Applicable)"), "fieldname": "ppa_code_if_applicable", "fieldtype": "Data", "width": 150},
            {"label": _("Remarks"), "fieldname": "remarks", "fieldtype": "Data", "width": 200},
        ]

    # -------------------------------
    # United Bank of India
    # -------------------------------
    elif bank_name == "United Bank of India":
        for row in data:
            row["Code"] = "C"
            row["NoCode"] = "10"
            row["beneficiary_account_name"] = row["pd_party_name"]

        columns = [
            {"label": _("Code"), "fieldname": "Code", "fieldtype": "Data", "width": 80},
            {"label": _("Amount"), "fieldname": "pd_net_amount", "fieldtype": "Float", "width": 120},
            {"label": _("Beneficiary IFSC"), "fieldname": "pd_ifsc_code", "fieldtype": "Data", "width": 150},
            {"label": _("Receiver A/C"), "fieldname": "pd_account_name", "fieldtype": "Data", "width": 200},
            {"label": _("NoCode"), "fieldname": "NoCode", "fieldtype": "Data", "width": 80},
            {"label": _("Beneficiary Name"), "fieldname": "beneficiary_account_name", "fieldtype": "Data", "width": 200},
        ]

    # -------------------------------
    # Default case
    # -------------------------------
    else:
        columns = [
            {"label": _("Date"), "fieldname": "pd_date", "fieldtype": "Date", "width": 120},
            {"label": _("Company Name"), "fieldname": "pd_company_name", "fieldtype": "Data", "width": 200},
            {"label": _("Project Name"), "fieldname": "pd_project_name", "fieldtype": "Data", "width": 200},
            {"label": _("Net Amount"), "fieldname": "pd_net_amount", "fieldtype": "Float", "width": 120},
            {"label": _("Party Name"), "fieldname": "pd_party_name", "fieldtype": "Data", "width": 200},
        ]

    # ============================================
    # 🔹 SUMMARY CARD (₹ SIGN HERE ONLY)
    # ============================================

    if data:
        total_net_amount = sum(row.get("pd_net_amount") or 0 for row in data)
        formatted_total = f"₹ {total_net_amount:,.2f}"

        # ---- append total row according to column set ----
        if bank_name == "ICICI Bank Ltd.":
            data.append({
                "cheque_rtgs_slip_no": "Total",
                "boc_new_account_number": "",
                "pd_net_amount": total_net_amount,
                "pd_account_name": "",
                "beneficiary_account_name": "",
                "pd_ifsc_code": "",
                "ppa_code_if_applicable": "",
                "remarks": ""
            })

        elif bank_name == "United Bank of India":
            data.append({
                "Code": "Total",
                "pd_net_amount": total_net_amount,
                "pd_ifsc_code": "",
                "pd_account_name": "",
                "NoCode": "",
                "beneficiary_account_name": ""
            })

        else:
            data.append({
                "pd_date": "",
                "pd_company_name": "",
                "pd_project_name": "Total",
                "pd_net_amount": total_net_amount,
                "pd_party_name": ""
            })

        message = f"""
        <div style="margin-bottom:12px;display:flex;flex-wrap:wrap;gap:12px;">
            <div style="flex:1 1 260px;min-width:260px;
                        padding:12px 16px;border:1px solid #e5e7eb;
                        border-radius:12px;background:#fff;
                        box-shadow:0 1px 2px rgba(0,0,0,0.05);">
                <div style="font-size:12px;color:#6b7280;text-transform:uppercase;">
                    Total Net Amount ({bank_name})
                </div>
                <div style="font-size:24px;font-weight:700;margin-top:4px;color:#16a34a;">
                    {formatted_total}
                </div>
            </div>
        </div>
        """
    else:
        message = "<div style='margin:8px 0;color:#9ca3af;'>No records found.</div>"

    return columns, data, message, None, None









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


