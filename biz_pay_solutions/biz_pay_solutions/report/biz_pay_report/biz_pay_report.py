
# import frappe
# from frappe.utils import flt

# # Function to format numbers in Indian style with ₹ sign before amount
# def indian_format(value, decimals=0, with_symbol=False):
#     try:
#         num = round(float(value), decimals)
#     except Exception:
#         return str(value)
#     s = f"{num:.{decimals}f}"
#     if "." in s:
#         whole, frac = s.split(".")
#     else:
#         whole, frac = s, ""
#     whole = whole.replace(",", "")
#     if len(whole) > 3:
#         head, tail = whole[:-3], whole[-3:]
#         groups = []
#         while len(head) > 2:
#             groups.insert(0, head[-2:])
#             head = head[:-2]
#         if head:
#             groups.insert(0, head)
#         whole = ",".join(groups + [tail])
#     formatted = whole if not decimals else f"{whole}.{frac}"
#     if with_symbol:
#         return f"₹ {formatted}"
#     return formatted


# # Main execute function
# def execute(filters=None):
#     filters = filters or {}
#     cols = get_columns()
#     data = get_data(filters)

#     # Format amounts for display with ₹ symbol
#     for d in data:
#         d["formatted_amount"] = indian_format(d.get("pd_amount") or 0, 2, True)
#         d["formatted_net_amount"] = indian_format(d.get("pd_net_amount") or 0, 2, True)

#     # Total net amount
#     total_net = sum(flt(d.get("pd_net_amount") or 0) for d in data)

#     # Category-wise net amount summary
#     category_totals = {}
#     for d in data:
#         cat = d.get("pd_category_name") or "Others"
#         category_totals[cat] = category_totals.get(cat, 0) + flt(d.get("pd_net_amount") or 0)

#     # Build category summary table HTML
#     category_html = """
#     <div style="margin-bottom:15px;">
#         <table style="border-collapse:collapse;width:20%;border:1px solid #e5e7eb;">
#             <thead>
#                 <tr style="background:#f3f4f6;">
#                     <th style="padding:8px;border:1px solid #e5e7eb;text-align:left;">Category</th>
#                     <th style="padding:8px;border:1px solid #e5e7eb;text-align:right;">Net Amount (₹)</th>
#                 </tr>
#             </thead>
#             <tbody>
#     """
#     for cat, amt in category_totals.items():
#         category_html += f"""
#             <tr>
#                 <td style="padding:8px;border:1px solid #e5e7eb;">{cat}</td>
#                 <td style="padding:8px;border:1px solid #e5e7eb;text-align:right;">{indian_format(amt,2,True)}</td>
#             </tr>
#         """
#     category_html += "</tbody></table></div>"

#     # Total net amount card HTML
#     card_html = f"""
#     <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
#         <div style="flex:1 1 260px;min-width:260px;max-width:100%;">
#             <div style="padding:12px 16px;border:1px solid #e5e7eb;
#             border-radius:12px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.05);">
#                 <div style="font-size:12px;color:#6b7280;text-transform:uppercase;">
#                     Total Net Amount
#                 </div>
#                 <div style="font-size:24px;font-weight:700;margin-top:4px;color:#16a34a;">
#                     ₹ {indian_format(total_net, 2)}
#                 </div>
#             </div>
#         </div>
#     </div>
#     """

#     # Return columns, data, and HTML for card + category summary
#     return cols, data, card_html + category_html, None, None


# # Define report columns
# def get_columns():
#     return [
#         {"label": "Date", "fieldname": "pd_date", "fieldtype": "Date", "width": 110},
#         {"label": "Company Name", "fieldname": "pd_company_name", "fieldtype": "Link", "options": "Company Details BPS", "width": 160},
#         {"label": "Project Name", "fieldname": "pd_project_name", "fieldtype": "Data", "width": 160},
#         {"label": "Party Name", "fieldname": "pd_party_name", "fieldtype": "Link", "options": "Party Details BPS", "width": 160},
#         {"label": "Bank Name", "fieldname": "pd_bank_name", "fieldtype": "Link", "options": "Bank Details BPS", "width": 140},
#         {"label": "Category Name", "fieldname": "pd_category_name", "fieldtype": "Data", "width": 140},
#         {"label": "Sub Category Name", "fieldname": "pd_sub_category_name", "fieldtype": "Data", "width": 140},
#         {"label": "TDS %", "fieldname": "pd_tds_percentage", "fieldtype": "Percent", "width": 100},
#         {"label": "Amount (₹)", "fieldname": "formatted_amount", "fieldtype": "Data", "width": 130},
#         {"label": "Net Amount (₹)", "fieldname": "formatted_net_amount", "fieldtype": "Data", "width": 130},
#         {"label": "Workflow State", "fieldname": "workflow_state", "fieldtype": "Data", "width": 140},
#         {"label": "Remark", "fieldname": "pd_remark", "fieldtype": "Data", "width": 200},
#     ]


# # Get report data from database
# def get_data(filters):
#     conditions = []
#     values = {}

#     # Date filter
#     if filters.get("from_date") and filters.get("to_date"):
#         conditions.append("pd_date BETWEEN %(from_date)s AND %(to_date)s")
#         values["from_date"] = filters["from_date"]
#         values["to_date"] = filters["to_date"]

#     # Company filter
#     if filters.get("pd_company_name"):
#         conditions.append("pd_company_name = %(pd_company_name)s")
#         values["pd_company_name"] = filters["pd_company_name"]

#     # Bank filter
#     if filters.get("pd_bank_name"):
#         conditions.append("pd_bank_name = %(pd_bank_name)s")
#         values["pd_bank_name"] = filters["pd_bank_name"]

#     # Party filter
#     if filters.get("pd_party_name"):
#         conditions.append("pd_party_name = %(pd_party_name)s")
#         values["pd_party_name"] = filters["pd_party_name"]

#     # Workflow filter
#     if filters.get("workflow_state"):
#         conditions.append("workflow_state = %(workflow_state)s")
#         values["workflow_state"] = filters["workflow_state"]

#     where_clause = " AND ".join(conditions) if conditions else "1=1"

#     query = f"""
#         SELECT
#             pd_date,
#             pd_company_name,
#             pd_project_name,
#             pd_party_name,
#             pd_bank_name,
#             pd_category_name,
#             pd_sub_category_name,
#             pd_tds_percentage,
#             pd_amount,
#             pd_net_amount,
#             workflow_state,
#             pd_remark
#         FROM `tabPayment Details BPS`
#         WHERE {where_clause}
#         ORDER BY pd_date DESC
#     """

#     data = frappe.db.sql(query, values, as_dict=True)
#     return data


#Working code Copy
'''import frappe
from frappe.utils import flt

# Function to format numbers in Indian style with ₹ sign before amount
def indian_format(value, decimals=0, with_symbol=False):
    try:
        num = round(float(value), decimals)
    except Exception:
        return str(value)
    s = f"{num:.{decimals}f}"
    if "." in s:
        whole, frac = s.split(".")
    else:
        whole, frac = s, ""
    whole = whole.replace(",", "")
    if len(whole) > 3:
        head, tail = whole[:-3], whole[-3:]
        groups = []
        while len(head) > 2:
            groups.insert(0, head[-2:])
            head = head[:-2]
        if head:
            groups.insert(0, head)
        whole = ",".join(groups + [tail])
    formatted = whole if not decimals else f"{whole}.{frac}"
    if with_symbol:
        return f"₹ {formatted}"
    return formatted


# -----------------------------
# Whitelisted function for JS to get company-wise banks
# -----------------------------
@frappe.whitelist()
def get_banks_for_company(company):
    if not company:
        return []
    banks = frappe.get_all(
        "Bank to Company",
        filters={"boc_company_name": company},
        fields=["boc_bank_name"]
    )
    return [b["boc_bank_name"] for b in banks]


# Main execute function
def execute(filters=None):
    filters = filters or {}
    cols = get_columns()
    data = get_data(filters)

    # Format amounts for display with ₹ symbol
    for d in data:
        d["formatted_amount"] = indian_format(d.get("pd_amount") or 0, 2, True)
        d["formatted_net_amount"] = indian_format(d.get("pd_net_amount") or 0, 2, True)

    # Total net amount
    total_net = sum(flt(d.get("pd_net_amount") or 0) for d in data)

    # Category-wise net amount summary
    category_totals = {}
    for d in data:
        cat = d.get("pd_category_name") or "Others"
        category_totals[cat] = category_totals.get(cat, 0) + flt(d.get("pd_net_amount") or 0)

    # Build category summary table HTML
    category_html = """
    <div style="margin-bottom:15px;">
        <table style="border-collapse:collapse;width:20%;border:1px solid #e5e7eb;">
            <thead>
                <tr style="background:#f3f4f6;">
                    <th style="padding:8px;border:1px solid #e5e7eb;text-align:left;">Category</th>
                    <th style="padding:8px;border:1px solid #e5e7eb;text-align:right;">Net Amount (₹)</th>
                </tr>
            </thead>
            <tbody>
    """
    for cat, amt in category_totals.items():
        category_html += f"""
            <tr>
                <td style="padding:8px;border:1px solid #e5e7eb;">{cat}</td>
                <td style="padding:8px;border:1px solid #e5e7eb;text-align:right;">{indian_format(amt,2,True)}</td>
            </tr>
        """
    category_html += "</tbody></table></div>"

    # Total net amount card HTML
    card_html = f"""
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
        <div style="flex:1 1 260px;min-width:260px;max-width:100%;">
            <div style="padding:12px 16px;border:1px solid #e5e7eb;
            border-radius:12px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.05);">
                <div style="font-size:12px;color:#6b7280;text-transform:uppercase;">
                    Total Net Amount
                </div>
                <div style="font-size:24px;font-weight:700;margin-top:4px;color:#16a34a;">
                    ₹ {indian_format(total_net, 2)}
                </div>
            </div>
        </div>
    </div>
    """

    return cols, data, card_html + category_html, None, None


# Define report columns
def get_columns():
    return [
        {"label": "Date", "fieldname": "pd_date", "fieldtype": "Date", "width": 110},
        {"label": "Company Name", "fieldname": "pd_company_name", "fieldtype": "Link", "options": "Company Details BPS", "width": 160},
        {"label": "Project Name", "fieldname": "pd_project_name", "fieldtype": "Data", "width": 160},
        {"label": "Party Name", "fieldname": "pd_party_name", "fieldtype": "Link", "options": "Party Details BPS", "width": 160},
        {"label": "Bank Name", "fieldname": "pd_bank_name", "fieldtype": "Link", "options": "Bank to Company", "width": 140},
        {"label": "Category Name", "fieldname": "pd_category_name", "fieldtype": "Data", "width": 140},
        {"label": "Sub Category Name", "fieldname": "pd_sub_category_name", "fieldtype": "Data", "width": 140},
        {"label": "TDS %", "fieldname": "pd_tds_percentage", "fieldtype": "Percent", "width": 100},
        {"label": "Amount (₹)", "fieldname": "formatted_amount", "fieldtype": "Data", "width": 130},
        {"label": "Net Amount (₹)", "fieldname": "formatted_net_amount", "fieldtype": "Data", "width": 130},
        {"label": "Workflow State", "fieldname": "workflow_state", "fieldtype": "Data", "width": 140},
        {"label": "Remark", "fieldname": "pd_remark", "fieldtype": "Data", "width": 200},
    ]


# Get report data from database
def get_data(filters):
    conditions = []
    values = {}

    # Date filter
    if filters.get("from_date") and filters.get("to_date"):
        conditions.append("pd_date BETWEEN %(from_date)s AND %(to_date)s")
        values["from_date"] = filters["from_date"]
        values["to_date"] = filters["to_date"]

    # Company filter
    if filters.get("pd_company_name"):
        conditions.append("pd_company_name = %(pd_company_name)s")
        values["pd_company_name"] = filters["pd_company_name"]

    # Bank filter
    if filters.get("pd_bank_name"):
        conditions.append("pd_bank_name = %(pd_bank_name)s")
        values["pd_bank_name"] = filters["pd_bank_name"]

    # Party filter
    if filters.get("pd_party_name"):
        conditions.append("pd_party_name = %(pd_party_name)s")
        values["pd_party_name"] = filters["pd_party_name"]

    # Workflow filter
    if filters.get("workflow_state"):
        conditions.append("workflow_state = %(workflow_state)s")
        values["workflow_state"] = filters["workflow_state"]

    where_clause = " AND ".join(conditions) if conditions else "1=1"

    query = f"""
        SELECT
            pd_date,
            pd_company_name,
            pd_project_name,
            pd_party_name,
            pd_bank_name,
            pd_category_name,
            pd_sub_category_name,
            pd_tds_percentage,
            pd_amount,
            pd_net_amount,
            workflow_state,
            pd_remark
        FROM `tabPayment Details BPS`
        WHERE {where_clause}
        ORDER BY pd_date DESC
    """

    data = frappe.db.sql(query, values, as_dict=True)
    return data
'''



#working code

import frappe
from frappe.utils import flt

# Function to format numbers in Indian style with ₹ sign before amount
def indian_format(value, decimals=0, with_symbol=False):
    try:
        num = round(float(value), decimals)
    except Exception:
        return str(value)
    s = f"{num:.{decimals}f}"
    if "." in s:
        whole, frac = s.split(".")
    else:
        whole, frac = s, ""
    whole = whole.replace(",", "")
    if len(whole) > 3:
        head, tail = whole[:-3], whole[-3:]
        groups = []
        while len(head) > 2:
            groups.insert(0, head[-2:])
            head = head[:-2]
        if head:
            groups.insert(0, head)
        whole = ",".join(groups + [tail])
    formatted = whole if not decimals else f"{whole}.{frac}"
    if with_symbol:
        return f"₹ {formatted}"
    return formatted


# -----------------------------
# Whitelisted function for JS to get company-wise banks
# -----------------------------
@frappe.whitelist()
def get_banks_for_company(company):
    if not company:
        return []
    banks = frappe.get_all(
        "Bank to Company",
        filters={"boc_company_name": company},
        fields=["boc_bank_name"]
    )
    return [b["boc_bank_name"] for b in banks]


# Main execute function
def execute(filters=None):
    filters = filters or {}
    cols = get_columns()
    data = get_data(filters)

    # Format amounts for display with ₹ symbol
    for d in data:
        d["formatted_amount"] = indian_format(d.get("pd_amount") or 0, 2, True)
        d["formatted_net_amount"] = indian_format(d.get("pd_net_amount") or 0, 2, True)

    # Total net amount
    total_net = sum(flt(d.get("pd_net_amount") or 0) for d in data)

    # Category-wise net amount summary
    category_totals = {}
    for d in data:
        cat = d.get("pd_category_name") or "Others"
        category_totals[cat] = category_totals.get(cat, 0) + flt(d.get("pd_net_amount") or 0)

    # Build category summary table HTML
    category_html = """
    <div style="margin-bottom:15px;">
        <table style="border-collapse:collapse;width:20%;border:1px solid #e5e7eb;">
            <thead>
                <tr style="background:#f3f4f6;">
                    <th style="padding:8px;border:1px solid #e5e7eb;text-align:left;">Category</th>
                    <th style="padding:8px;border:1px solid #e5e7eb;text-align:right;">Net Amount (₹)</th>
                </tr>
            </thead>
            <tbody>
    """
    for cat, amt in category_totals.items():
        category_html += f"""
            <tr>
                <td style="padding:8px;border:1px solid #e5e7eb;">{cat}</td>
                <td style="padding:8px;border:1px solid #e5e7eb;text-align:right;">{indian_format(amt,2,True)}</td>
            </tr>
        """
    category_html += "</tbody></table></div>"

    # Total net amount card HTML
    card_html = f"""
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
        <div style="flex:1 1 260px;min-width:260px;max-width:100%;">
            <div style="padding:12px 16px;border:1px solid #e5e7eb;
            border-radius:12px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.05);">
                <div style="font-size:12px;color:#6b7280;text-transform:uppercase;">
                    Total Net Amount
                </div>
                <div style="font-size:24px;font-weight:700;margin-top:4px;color:#16a34a;">
                    ₹ {indian_format(total_net, 2)}
                </div>
            </div>
        </div>
    </div>
    """

    return cols, data, card_html + category_html, None, None


# Define report columns
def get_columns():
    return [
        {"label": "Date", "fieldname": "pd_date", "fieldtype": "Date", "width": 110},
        {"label": "Company Name", "fieldname": "pd_company_name", "fieldtype": "Link", "options": "Company Details BPS", "width": 160},
        {"label": "Project Name", "fieldname": "pd_project_name", "fieldtype": "Data", "width": 160},
        {"label": "Party Name", "fieldname": "pd_party_name", "fieldtype": "Link", "options": "Party Details BPS", "width": 160},
        {"label": "Bank Name", "fieldname": "pd_bank_name", "fieldtype": "Link", "options": "Bank to Company", "width": 140},
        {"label": "Category Name", "fieldname": "pd_category_name", "fieldtype": "Data", "width": 140},
        {"label": "Sub Category Name", "fieldname": "pd_sub_category_name", "fieldtype": "Data", "width": 140},
        {"label": "TDS %", "fieldname": "pd_tds_percentage", "fieldtype": "Percent", "width": 100},
        {"label": "Amount (₹)", "fieldname": "formatted_amount", "fieldtype": "Data", "width": 130},
        {"label": "Net Amount (₹)", "fieldname": "formatted_net_amount", "fieldtype": "Data", "width": 130},
        {"label": "Workflow State", "fieldname": "workflow_state", "fieldtype": "Data", "width": 140},
        {"label": "Remark", "fieldname": "pd_remark", "fieldtype": "Data", "width": 200},
    ]


# Get report data from database
def get_data(filters):
    conditions = []
    values = {}

    # Date filter
    if filters.get("from_date") and filters.get("to_date"):
        conditions.append("pd_date BETWEEN %(from_date)s AND %(to_date)s")
        values["from_date"] = filters["from_date"]
        values["to_date"] = filters["to_date"]

    # Company filter
    if filters.get("pd_company_name"):
        conditions.append("pd_company_name = %(pd_company_name)s")
        values["pd_company_name"] = filters["pd_company_name"]

    # Bank filter
    if filters.get("pd_bank_name"):
        conditions.append("pd_bank_name = %(pd_bank_name)s")
        values["pd_bank_name"] = filters["pd_bank_name"]

    # Party filter
    if filters.get("pd_party_name"):
        conditions.append("pd_party_name = %(pd_party_name)s")
        values["pd_party_name"] = filters["pd_party_name"]

    # Workflow filter
    if filters.get("workflow_state"):
        conditions.append("workflow_state = %(workflow_state)s")
        values["workflow_state"] = filters["workflow_state"]

    where_clause = " AND ".join(conditions) if conditions else "1=1"

    query = f"""
        SELECT
            pd_date,
            pd_company_name,
            pd_project_name,
            pd_party_name,
            pd_bank_name,
            pd_category_name,
            pd_sub_category_name,
            pd_tds_percentage,
            pd_amount,
            pd_net_amount,
            workflow_state,
            pd_remark
        FROM `tabPayment Details BPS`
        WHERE {where_clause}
        ORDER BY pd_date DESC
    """

    data = frappe.db.sql(query, values, as_dict=True)
    return data
