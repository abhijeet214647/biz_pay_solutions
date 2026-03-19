// frappe.query_reports["Biz Pay Report"] = {
//     "filters": [
//         {
//             fieldname: "from_date",
//             label: __("From Date"),
//             fieldtype: "Date",
//             reqd: 1
//         },
//         {
//             fieldname: "to_date",
//             label: __("To Date"),
//             fieldtype: "Date",
//             reqd: 1
//         },
//         {
//             fieldname: "pd_company_name",
//             label: __("Company Name"),
//             fieldtype: "Link",
//             options: "Company Details BPS"
//         },
//         {
//             fieldname: "pd_bank_name",
//             label: __("Bank Name"),
//             fieldtype: "Link",
//             options: "Bank Details BPS"
//         },
//         {
//             fieldname: "pd_party_name",
//             label: __("Party Name"),
//             fieldtype: "Link",
//             options: "Party Details BPS"
//         },
//         {
//             fieldname: "workflow_state",
//             label: __("Status"),
//             fieldtype: "Select",
//             options: "\nNew\nApproved\nCompleted"
//         }
//     ]
// };

// frappe.query_reports["Biz Pay Report"] = {
//     "filters": [
//         {
//             fieldname: "from_date",
//             label: __("From Date"),
//             fieldtype: "Date",
//             reqd: 1
//         },
//         {
//             fieldname: "to_date",
//             label: __("To Date"),
//             fieldtype: "Date",
//             reqd: 1
//         },
//         {
//             fieldname: "pd_company_name",
//             label: __("Company Name"),
//             fieldtype: "Link",
//             options: "Company Details BPS",
//             onchange: function () {
//                 const company = frappe.query_report.get_filter_value('pd_company_name');

//                 // Bank filter reset
//                 frappe.query_report.set_filter_value('pd_bank_name', '');

//                 // Bank filter ke liye dynamic query
//                 frappe.query_report.filters_by_name.pd_bank_name.df.get_query = function() {
//                     return {
//                         doctype: "Bank to Company",
//                         fieldname: "boc_bank_name",
//                         filters: {
//                             boc_company_name: company  // <-- Bank to Company me company match
//                         }
//                     };
//                 };
//             }
//         },
//         {
//             fieldname: "pd_bank_name",
//             label: __("Bank Name"),
//             fieldtype: "Link",
//             options: "Bank to Company"   // <-- ye ab Bank to Company se lega
//         },
//         {
//             fieldname: "pd_party_name",
//             label: __("Party Name"),
//             fieldtype: "Link",
//             options: "Party Details BPS"
//         },
//         {
//             fieldname: "workflow_state",
//             label: __("Status"),
//             fieldtype: "Select",
//             options: "\nNew\nApproved\nCompleted"
//         }
//     ]
// };

frappe.query_reports["Biz Pay Report"] = {
    "filters": [
        {
            fieldname: "from_date",
            label: __("From Date"),
            fieldtype: "Date",
            reqd: 1
        },
        {
            fieldname: "to_date",
            label: __("To Date"),

            fieldtype: "Date",
            reqd: 1
        },
        {
            fieldname: "pd_company_name",
            label: __("Company Name"),
            fieldtype: "Link",
            options: "Company Details BPS",
            get_query: function() {
                return {
                    "filters": {}
                };
            },
            on_change: function() {
                // Reset bank filter when company changes
                frappe.query_report.set_filter_value('pd_bank_name', null);
                // Refresh the report to fetch new bank options
                frappe.query_report.refresh();
            }
        },
        {
            fieldname: "pd_bank_name",
            label: __("Bank Name"),
            fieldtype: "Link",
            options: "Bank to Company",
            get_query: function() {
                var company = frappe.query_report.get_filter_value('pd_company_name');
                if (!company) {
                    return {
                        "filters": {}
                    };
                }
                return {
                    "filters": {
                        "boc_company_name": company
                    }
                };
            }
        },
        {
            fieldname: "pd_party_name",
            label: __("Party Name"),
            fieldtype: "Link",
            options: "Party Details BPS"
        },
        {
            fieldname: "workflow_state",
            label: __("Status"),
            fieldtype: "Select",
            options: "\nNew\nApproved\nCompleted"
        }
    ]
};
