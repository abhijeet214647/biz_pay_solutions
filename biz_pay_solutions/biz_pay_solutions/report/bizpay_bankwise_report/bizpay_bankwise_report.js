// Bizpay Bankwise Report
//  - "Union Bank Of India": the bulk NEFT table. Its Excel download (button, or the report's own Export > Excel) gives TWO files:
//      1. the bank letter  ("<Company> Union Bank Bulk NEFT DT-dd-mm-yyyy.xlsx")
//      2. the bulk-upload sheet ("<Company> N<ref> RS.<date> RS.<total> CHEQ NO. <no>.xlsx")
//  - beneficiaries who also bank with Union Bank are not in it: see "Bizpay Union to Union Report".
const BP_UNION_SELECTIONS = ["Union Bank Of India", "United Bank of India 2"];
const BP_BANKFILES = "/api/method/biz_pay_solutions.biz_pay_solutions.bankfiles.";

function bp_server_error(text) {
    try {
        const j = JSON.parse(text);
        if (j._server_messages) {
            return JSON.parse(j._server_messages).map((m) => JSON.parse(m).message).join("<br>");
        }
        if (j.exception) return String(j.exception).split(": ").slice(1).join(": ");
    } catch (e) { /* not json */ }
    return __("The file could not be created.");
}

async function bp_download(method, args) {
    const response = await fetch(BP_BANKFILES + method + "?" + new URLSearchParams(args), { credentials: "same-origin" });
    if (!response.ok) {
        frappe.msgprint({ title: __("Download failed"), message: bp_server_error(await response.text()), indicator: "red" });
        return false;
    }
    const disposition = response.headers.get("Content-Disposition") || "";
    const named = disposition.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
    const blob = await response.blob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = named ? decodeURIComponent(named[1]) : "bizpay-union.xlsx";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    return true;
}

function bp_union_download(report) {
    const f = report.get_filter_values() || {};
    frappe.prompt(
        [{
            label: __("Cheque No."),
            fieldname: "cheque_no",
            fieldtype: "Data",
            description: __("Printed on the bank letter and in the upload file's name. Leave empty if there is none."),
        }],
        async (values) => {
            const args = {
                from_date: f.from_date || "",
                to_date: f.to_date || "",
                company: f.company || "",
                cheque_no: values.cheque_no || "",
            };
            frappe.show_alert({ message: __("Preparing the 2 Excel files…"), indicator: "blue" });
            if (await bp_download("download_letter", args)) {
                await new Promise((r) => setTimeout(r, 900)); // browsers ask once before saving a second file
                if (await bp_download("download_upload", args)) {
                    frappe.show_alert({ message: __("2 Excel files downloaded"), indicator: "green" });
                }
            }
        },
        __("Download Union Bank Excel"),
        __("Download")
    );
}

// ---- Email the two Union Bank files to the bank manager ------------------------------------------------------------------
// Sent by the server through the Email Account of the person pressing Send (their own Gmail/Outlook, once connected as an
// outgoing Email Account); without one it is blocked unless they choose the shared account (replies come to them + a copy).
const BP_MAIL = "biz_pay_solutions.biz_pay_solutions.bank_mail.";

function bp_union_email(report) {
    const f = report.get_filter_values() || {};
    frappe.prompt(
        [{
            label: __("Cheque No."),
            fieldname: "cheque_no",
            fieldtype: "Data",
            description: __("Printed on the bank letter and in the upload file's name. Leave empty if there is none."),
        }],
        (values) => {
            const base = { from_date: f.from_date || "", to_date: f.to_date || "", company: f.company || "", cheque_no: values.cheque_no || "" };
            frappe.call({
                method: BP_MAIL + "mail_info",
                args: base,
                freeze: true,
                freeze_message: __("Preparing the files…"),
                callback: (r) => { if (r.message) bp_mail_dialog(base, r.message); },
            });
        },
        __("Email Union Bank files"),
        __("Next")
    );
}

function bp_query(params) {
    return Object.entries(params).filter(([, v]) => v).map(([k, v]) => k + "=" + encodeURIComponent(v)).join("&");
}

// Open Gmail / Outlook (web) with To, CC, subject and message filled in. Attachments cannot be passed in a link, so the two
// Excel files are downloaded as well, to be attached by hand.
function bp_open_compose(kind, values, base) {
    const url = kind === "gmail"
        ? "https://mail.google.com/mail/?" + bp_query({ view: "cm", fs: "1", to: values.to, cc: values.cc, su: values.subject, body: values.message })
        : "https://outlook.office.com/mail/deeplink/compose?" + bp_query({ to: values.to, cc: values.cc, subject: values.subject, body: values.message });
    window.open(url, "_blank", "noopener"); // first, while the click still counts as a user action
    (async () => {
        if (await bp_download("download_letter", base)) {
            await new Promise((r) => setTimeout(r, 900));
            await bp_download("download_upload", base);
        }
    })();
}

function bp_mail_dialog(base, info) {
    const s = info.sender, own = !!s.own_account, esc = frappe.utils.escape_html;
    const files = info.files.map((x) => esc(x.name) + " (" + Math.max(1, Math.round(x.size / 1024)) + " KB)").join("<br>");
    // "Send via": the label is the value of the Select, VIA maps it back
    const VIA = {};
    if (own) VIA[__("My mailbox") + " (" + s.email + ") - " + __("sent directly")] = "own";
    if (s.shared_email) VIA[__("Shared account") + " (" + s.shared_email + ") - " + __("sent directly; replies come to you, you get a copy")] = "shared";
    VIA[__("My Gmail - opens Gmail; attach the 2 downloaded files")] = "gmail";
    VIA[__("My Outlook - opens Outlook; attach the 2 downloaded files")] = "outlook";
    const labels = Object.keys(VIA), keyOf = (k) => labels.find((l) => VIA[l] === k);
    let remembered = "";
    try { remembered = localStorage.getItem("bp_mail_via") || ""; } catch (e) { /* storage blocked */ }
    const start = (own && keyOf("own")) || keyOf(remembered === "shared" ? "shared" : remembered) || keyOf("gmail");
    const send_label = (via) => (via === "gmail" ? __("Open Gmail") : via === "outlook" ? __("Open Outlook") : __("Send email"));
    let dlg = null; // the Select below calls back into it
    const fields = [
        {
            fieldtype: "HTML",
            options: '<div style="margin-bottom:6px"><b>' + info.count + "</b> " + __("payments") + " · <b>₹ " + esc(info.total_text) + "</b><br>" +
                '<span style="color:#6b7280;font-size:12px">' + files + "</span></div>",
        },
        { label: __("Send via"), fieldname: "via", fieldtype: "Select", options: labels.join("\n"), default: start, reqd: 1,
          onchange() { if (dlg && dlg.get_value) dlg.set_primary_action(send_label(VIA[dlg.get_value("via")]), go); } },
        { label: __("To (bank manager)"), fieldname: "to", fieldtype: "Data", reqd: 1, default: info.to, description: __("Several addresses: separate with a comma") },
        { label: __("CC"), fieldname: "cc", fieldtype: "Data" },
        { label: __("Subject"), fieldname: "subject", fieldtype: "Data", reqd: 1, default: info.subject },
        { label: __("Message"), fieldname: "message", fieldtype: "Text", default: info.message },
    ];
    function go(values) {
        const via = VIA[values.via];
        try { localStorage.setItem("bp_mail_via", via); } catch (e) { /* storage blocked */ }
        if (via === "gmail" || via === "outlook") {
            bp_open_compose(via, values, base);
            dlg.hide();
            frappe.msgprint({
                title: via === "gmail" ? __("Gmail is opening") : __("Outlook is opening"),
                message: __("Attach the 2 Excel files that are downloading now, then press Send in your mailbox:") + "<br><br>" + info.files.map((x) => esc(x.name)).join("<br>"),
                indicator: "blue",
            });
            return;
        }
        frappe.call({
            method: BP_MAIL + "send_union_files",
            args: Object.assign({}, base, { to: values.to, cc: values.cc || "", subject: values.subject, message: values.message || "", use_shared: via === "shared" ? 1 : 0 }),
            freeze: true,
            freeze_message: __("Sending…"),
            callback: (r) => {
                const m = r.message || {};
                if (m.sent) {
                    dlg.hide();
                    frappe.msgprint({
                        title: __("Email sent"),
                        message: __("Sent to") + " <b>" + esc(m.to.join(", ")) + "</b><br>" + __("From") + ": " + esc(m.from) + "<br>" + m.files.map(esc).join("<br>"),
                        indicator: "green",
                    });
                } else if (m.needs_account) {
                    frappe.msgprint({ title: __("Not sent"), message: m.message, indicator: "orange" });
                }
            },
        });
    }
    dlg = new frappe.ui.Dialog({
        title: __("Email Union Bank files"),
        fields,
        primary_action_label: send_label(VIA[start]),
        primary_action: go,
    });
    dlg.show();
}

frappe.query_reports["Bizpay Bankwise Report"] = {
    "filters": [
        {
            fieldname: "bank_name",
            label: __("Bank Name"),
            fieldtype: "Select",
            options: "\nICICI Bank Ltd.\nUnion Bank Of India\nUnited Bank of India\nUnited Bank of India 2",
            reqd: 1
        },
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
            fieldname: "company",
            label: __("Company"),
            fieldtype: "Link",
            options: "Company Details BPS"
        }
    ],

    onload: function(report) {
        report.page.set_title(__("BizPay Bankwise Report"));
        const is_union = () => BP_UNION_SELECTIONS.includes(report.get_filter_value("bank_name"));

        report.page.add_inner_button(__("Download Union Bank Excel (2 files)"), () => {
            if (!is_union()) {
                frappe.msgprint(__("Select <b>Union Bank Of India</b> in Bank Name first."));
                return;
            }
            bp_union_download(report);
        });

        report.page.add_inner_button(__("Email Union Bank files"), () => {
            if (!is_union()) {
                frappe.msgprint(__("Select <b>Union Bank Of India</b> in Bank Name first."));
                return;
            }
            bp_union_email(report);
        });

        // For Union Bank the report's own Export > Excel gives the same two files
        if (!report._bp_export_patched) {
            report._bp_export_patched = true;
            const original_export = report.export_report.bind(report);
            report.export_report = function() {
                if (is_union()) {
                    bp_union_download(report);
                } else {
                    original_export();
                }
            };
        }
    },

    // Date validation
    after_refresh: function(report) {
        const from_date = report.get_filter_value("from_date");
        const to_date   = report.get_filter_value("to_date");

        if (from_date && to_date && from_date > to_date) {
            frappe.msgprint(__("From Date cannot be greater than To Date."));
        }
    }
};
