# import frappe
# import requests

# @frappe.whitelist()
# def get_ifsc_details(ifsc_code):
#     """
#     Fetch bank details from an IFSC code using external API
#     """
#     if not ifsc_code:
#         return {}

#     # Example IFSC API (Replace with your actual API if needed)
#     url = f"https://ifsc.razorpay.com/{ifsc_code}"
    
#     try:
#         response = requests.get(url, timeout=5)
#         if response.status_code == 200:
#             data = response.json()
#             # Return only needed fields
#             return {
#                 "bank_name": data.get("BANK"),
#                 "branch": data.get("BRANCH"),
#                 "address": data.get("ADDRESS"),
#                 "city": data.get("CITY"),
#                 "state": data.get("STATE")
#             }
#         else:
#             return {"error": f"IFSC not found: {ifsc_code}"}
#     except Exception as e:
#         return {"error": str(e)}



import frappe
import requests

@frappe.whitelist()
def get_ifsc_details(ifsc_code):
    """
    Fetch bank details from an IFSC code using external API
    """
    if not ifsc_code:
        return {}

    # Example IFSC API (Replace with your actual API if needed)
    url = f"https://ifsc.razorpay.com/{ifsc_code}"
    
    try:
        response = requests.get(url, timeout=5)
        if response.status_code == 200:
            data = response.json()
            # Return only needed fields
            return {
                "bank_name": data.get("BANK"),
                "branch": data.get("BRANCH"),
                "address": data.get("ADDRESS"),
                "city": data.get("CITY"),
                "state": data.get("STATE")
            }
        else:
            return {"error": f"IFSC not found: {ifsc_code}"}
    except Exception as e:
        return {"error": str(e)}

