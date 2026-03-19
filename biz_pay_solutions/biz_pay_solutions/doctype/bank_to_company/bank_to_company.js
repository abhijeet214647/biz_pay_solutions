// Copyright (c) 2025, Ritesh Sharma and contributors
// For license information, please see license.txt

// frappe.ui.form.on("Bank to Company", {
// 	refresh(frm) {

let boc_ifsc_timer;
let boc_acc_timer;

frappe.ui.form.on('Bank to Company', {
    // ========================
    // 1️⃣ IFSC Code Validation
    // ========================
    boc_ifsc_code: function(frm) {
        clearTimeout(boc_ifsc_timer); // Clear previous timer

        let ifsc = frm.doc.boc_ifsc_code;

        // Trim if more than 11 characters
        if (ifsc && ifsc.length > 11) {
            frappe.msgprint(`You entered ${ifsc.length} characters. IFSC must be 11 characters.`);
            frm.set_value("boc_ifsc_code", ifsc.substring(0, 11));
            return;
        }

        // Call API after 500ms if length is exactly 11
        boc_ifsc_timer = setTimeout(() => {
            let ifsc_val = frm.doc.boc_ifsc_code;
            if (ifsc_val && ifsc_val.length === 11) {
                frappe.call({
                    method: "biz_pay_solutions.biz_pay_solutions.api.get_ifsc_details",
                    args: { ifsc_code: ifsc_val },
                    callback: function(r) {
                        if (r.message) {
                            if (r.message.error) {
                                frappe.msgprint(r.message.error);
                                frm.set_value("boc_bank_name", "");
                                frm.set_value("boc_branch_name", "");
                            } else {
                                frm.set_value("boc_bank_name", r.message.bank_name);

                                let details = [
                                    r.message.branch,
                                    r.message.address,
                                    r.message.city,
                                    r.message.state
                                ].filter(Boolean).join(', ');

                                frm.set_value("boc_branch_name", details);
                            }
                        }
                    }
                });
            }
        }, 500);
    },

    // ===============================
    // 2️⃣ Account Number Live Check
    // ===============================
    boc_new_account_number: function(frm) {
        clearTimeout(boc_acc_timer);

        boc_acc_timer = setTimeout(() => {
            let acc_num = frm.doc.boc_new_account_number ? frm.doc.boc_new_account_number.trim() : "";

            // Auto-trim spaces
            frm.set_value("boc_new_account_number", acc_num);

            // Live check for length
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
        let ifsc = frm.doc.boc_ifsc_code;
        let acc_num = frm.doc.boc_new_account_number ? frm.doc.boc_new_account_number.trim() : "";

        // ✅ IFSC validation
        if (!ifsc || ifsc.length !== 11) {
            frappe.msgprint("IFSC code must be exactly 11 characters.");
            frappe.validated = false;
            return;
        }

        // ✅ Ensure bank details exist
        if (!frm.doc.boc_bank_name || !frm.doc.boc_branch_name) {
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


