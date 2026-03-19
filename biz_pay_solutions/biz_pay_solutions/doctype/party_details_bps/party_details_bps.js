// Copyright (c) 2025, Ritesh Sharma and contributors
// For license information, please see license.txt

// frappe.ui.form.on("Party Details BPS", {
// 	refresh(frm) {

// 	},
// });

// Final Code for IFSC code
let ifsc_timer;
let acc_timer;

frappe.ui.form.on('Party Details BPS', {
    // =========================
    // 1️⃣ IFSC Code Validation
    // =========================
    pd_ifsc_code: function(frm) {
        clearTimeout(ifsc_timer);

        let ifsc = frm.doc.pd_ifsc_code;

        // Trim if more than 11 characters
        if (ifsc && ifsc.length > 11) {
            frappe.msgprint(`You entered ${ifsc.length} characters. IFSC must be 11 characters.`);
            frm.set_value("pd_ifsc_code", ifsc.substring(0, 11));
            return;
        }

        // Call API after 500ms if length is exactly 11
        ifsc_timer = setTimeout(() => {
            let ifsc_val = frm.doc.pd_ifsc_code;
            if (ifsc_val && ifsc_val.length === 11) {
                frappe.call({
                    method: "biz_pay_solutions.biz_pay_solutions.api.get_ifsc_details",
                    args: { ifsc_code: ifsc_val },
                    callback: function(r) {
                        if (r.message) {
                            if (r.message.error) {
                                frappe.msgprint(r.message.error);
                                frm.set_value("pd_bank_name", "");
                                frm.set_value("pd_branch", "");
                            } else {
                                frm.set_value("pd_bank_name", r.message.bank_name);

                                let details = [
                                    r.message.branch,
                                    r.message.address,
                                    r.message.city,
                                    r.message.state
                                ].filter(Boolean).join(', ');

                                frm.set_value("pd_branch", details);
                            }
                        }
                    }
                });
            }
        }, 500);
    },

    // ==============================
    // 2️⃣ Account Number Live Check
    // ==============================
    pd_account_name: function(frm) {
        clearTimeout(acc_timer);

        acc_timer = setTimeout(() => {
            let acc_num = frm.doc.pd_account_name ? frm.doc.pd_account_name.trim() : "";

            // Auto-trim spaces
            frm.set_value("pd_account_name", acc_num);

            // Live alert if invalid
            if (acc_num && (acc_num.length < 8 || acc_num.length > 18)) {
                frappe.show_alert({
                    message: "⚠️ Account Number must be between 8 and 18 characters.",
                    indicator: 'orange'
                }, 5);
            }
        }, 300);
    },

    // ======================
    // 3️⃣ On Save Validation
    // ======================
    validate: function(frm) {
        let ifsc = frm.doc.pd_ifsc_code;
        let acc_num = frm.doc.pd_account_name ? frm.doc.pd_account_name.trim() : "";

        // ✅ IFSC validation
        if (!ifsc || ifsc.length !== 11) {
            frappe.msgprint("IFSC code must be exactly 11 characters.");
            frappe.validated = false;
            return;
        }

        // ✅ Ensure bank details exist
        if (!frm.doc.pd_bank_name || !frm.doc.pd_branch) {
            frappe.msgprint("Invalid IFSC code. Bank details not found.");
            frappe.validated = false;
            return;
        }

        // ✅ Account number validation
        if (!acc_num) {
            frappe.msgprint("Please enter the Account Number.");
            frappe.validated = false;
            return;
        }

        if (acc_num.length < 8 || acc_num.length > 18) {
            frappe.msgprint("Account Number must be between 8 and 18 characters.");
            frappe.validated = false;
            return;
        }
    }
});

