
frappe.query_reports["Bizpay Bankwise Report"] = {
    "filters": [
        {
            fieldname: "bank_name",
            label: __("Bank Name"),
            fieldtype: "Select",
            options: "\nICICI Bank Ltd.\nUnited Bank of India",
            reqd: 1
        },
        {
            fieldname: "from_date",
            label: __("From Date"),
            fieldtype: "Date"
        },
        {
            fieldname: "to_date",
            label: __("To Date"),
            fieldtype: "Date"
        }
    ],

    onload: function(report) {
        report.page.set_title(__("BizPay Bankwise Report"));
    }
};
