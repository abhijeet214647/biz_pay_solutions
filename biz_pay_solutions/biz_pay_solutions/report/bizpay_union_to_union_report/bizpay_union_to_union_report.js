// Bizpay Union to Union Report: payments to Union Bank accounts from the company's Union Bank account (not in the NEFT file).
// The first column holds the beneficiary details line by line. Click any value (name, account no., bank, IFSC, amount) to copy just that
// value; "Copy Details" puts all the lines on the clipboard as
//   Beneficiary Name : ...
//   Account No.      : ...
//   Bank Name        : ...
//   IFSC Code        : ...
// One-click copy of a single value: the cell is wrapped in .bp-copy (data-copy = the plain value), a click handler copies it.
function bp_copy_span(html, text) {
    return '<span class="bp-copy" data-copy="' + frappe.utils.escape_html(String(text)) + '" title="' + __("Click to copy") + '">' + html + '</span>';
}

function bp_inject_copy_style() {
    if (document.getElementById("bp-copy-style")) return;
    const icon = "data:image/svg+xml;utf8," + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg>');
    const css = document.createElement("style");
    css.id = "bp-copy-style";
    css.textContent =
        ".bp-copy{cursor:pointer;display:inline-block;max-width:100%;border-radius:4px;padding:0 2px}" +
        ".bp-copy::after{content:'';display:inline-block;width:12px;height:12px;margin-left:6px;vertical-align:-1px;opacity:.35;background:url(\"" + icon + "\") center/contain no-repeat}" +
        ".bp-copy:hover{background:var(--control-bg, #f3f4f6)}.bp-copy:hover::after{opacity:.9}" +
        ".bp-copy-all{display:inline-block;margin-left:10px;padding:0 10px;border:1px solid var(--border-color, #d1d5db);border-radius:999px;font-size:11px;line-height:18px;cursor:pointer;color:var(--text-muted, #6b7280)}" +
        ".bp-copy-all:hover{background:var(--primary, #5c4de6);border-color:var(--primary, #5c4de6);color:#fff}";
    document.head.appendChild(css);
}

frappe.query_reports["Bizpay Union to Union Report"] = {
    "filters": [
        {
            fieldname: "from_date",
            label: __("From Date"),
            fieldtype: "Date",
            default: frappe.datetime.month_start()
        },
        {
            fieldname: "to_date",
            label: __("To Date"),
            fieldtype: "Date",
            default: frappe.datetime.month_end()
        },
        {
            fieldname: "status",
            label: __("Status"),
            fieldtype: "Select",
            options: "All\nApproved\nCompleted",
            default: "All"
        },
        {
            fieldname: "company",
            label: __("Company"),
            fieldtype: "Link",
            options: "Company Details BPS"
        }
    ],

    // "Account No.      : 903305140000005"  ->  click copies 903305140000005 ; the amount copies as a plain number (39600.5)
    formatter: function(value, row, column, data, default_formatter) {
        const html = default_formatter(value, row, column, data);
        if (!data) return html;
        if (column.fieldname === "details") {
            const m = /^[^:]+:\s*(.+)$/.exec(String(data.details || ""));
            if (m) {
                let out = bp_copy_span(html, m[1].trim());
                // first line of a beneficiary (it carries the payment id): a button that copies all 4 lines together
                if (data.payment) {
                    out += '<span class="bp-copy-all" data-pay="' + frappe.utils.escape_html(String(data.payment)) + '" title="' + __("Copy all lines of this beneficiary") + '">' + __("Copy all") + '</span>';
                }
                return out;
            }
        } else if (column.fieldname === "amount" && data.amount && data.details !== "Total") {
            return bp_copy_span(html, Number(data.amount).toFixed(2).replace(/\.00$/, ""));
        }
        return html;
    },

    onload: function(report) {
        report.page.set_title(__("BizPay Union to Union Report"));
        bp_inject_copy_style();
        if (!report._bp_copy_bound) {
            report._bp_copy_bound = true;
            $(report.page.wrapper).on("click", ".bp-copy", function() {
                frappe.utils.copy_to_clipboard($(this).attr("data-copy"));
            });
            // "Copy all": the 4 lines of one beneficiary, together, in the report's format
            $(report.page.wrapper).on("click", ".bp-copy-all", function() {
                const rows = report.data || [];
                const i = rows.findIndex((r) => r.payment === $(this).attr("data-pay"));
                if (i < 0) return;
                const lines = [];
                for (let j = i; j < rows.length && rows[j].details; j++) lines.push(rows[j].details);
                frappe.utils.copy_to_clipboard(lines.join("\n"));
            });
        }
        report.page.add_inner_button(__("Copy Details"), () => {
            const text = (report.data || [])
                .filter((row) => row.details !== undefined && row.details !== "Total")
                .map((row) => row.details)
                .join("\n")
                .trim();
            if (!text) {
                frappe.show_alert({ message: __("Nothing to copy"), indicator: "orange" });
                return;
            }
            frappe.utils.copy_to_clipboard(text);
        });
    },

    after_refresh: function(report) {
        const from_date = report.get_filter_value("from_date");
        const to_date   = report.get_filter_value("to_date");

        if (from_date && to_date && from_date > to_date) {
            frappe.msgprint(__("From Date cannot be greater than To Date."));
        }
    }
};
