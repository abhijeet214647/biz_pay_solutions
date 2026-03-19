// Copyright (c) 2025, Ritesh Sharma and contributors
// For license information, please see license.txt

// frappe.ui.form.on("Payment Details BPS", {
// 	refresh(frm) {

// 	},
// });

//Current Main Code...
frappe.ui.form.on("Payment Details BPS", {
    refresh: function(frm) {

        // -------- Custom Approve Logic --------
        setTimeout(() => {
            const dropdown = frm.page.wrapper.find(".dropdown-menu");
            const approve_item = dropdown.find("a:contains('Approve')").first();                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                

            if (!approve_item.length) {
                console.warn("Approve menu item not found");
                return;
            }

            approve_item.off("click");
            approve_item.on("click", async function (e) {
                e.preventDefault();
                e.stopPropagation();

                const company_name = frm.doc.pd_company_name;
                if (!company_name) {
                    frappe.msgprint("Please select Company Name first.");
                    return;
                }

                let resp = await frappe.call({
                    method: "frappe.client.get_list",
                    args: {
                        doctype: "Bank to Company",
                        fields: ["name", "boc_company_name", "boc_bank_name", "boc_ifsc_code", "boc_branch_name"],
                        filters: { boc_company_name: company_name },
                        limit_page_length: 100
                    }
                });

                let banks = resp.message || [];
                if (!banks.length) {
                    frappe.msgprint(`No banks found for company: ${company_name}`);
                    return;
                }

                let selected_bank = null;

                const dialog = new frappe.ui.Dialog({
                    title: `Select Bank for ${company_name}`,
                    size: "extra-large",
                    fields: [{ fieldtype: "HTML", fieldname: "bank_table" }],
                    primary_action_label: "Confirm and Approve",
                    primary_action: async function () {
                        if (!selected_bank) {
                            frappe.msgprint("Please select a bank first.");
                            return;
                        }

                        try {
                            await frappe.db.set_value("Payment Details BPS", frm.doc.name, {
                                pd_bank_name: selected_bank.boc_bank_name
                            });

                            const updated_doc = await frappe.db.get_doc("Payment Details BPS", frm.doc.name);

                            await frappe.call({
                                method: "frappe.model.workflow.apply_workflow",
                                args: { doc: updated_doc, action: "Approve" }
                            });

                            frappe.msgprint("Document approved successfully!");
                            dialog.hide();
                            frm.reload_doc();

                        } catch (err) {
                            console.error("Custom Approve Error:", err);
                            frappe.msgprint("Error approving document. Check console.");
                        }
                    }
                });

                // Build bank table
                let table_html = `<table class="table table-bordered table-hover">
                    <thead>
                        <tr>
                            <th>Select</th><th>Company Name</th><th>Bank Name</th><th>IFSC Code</th><th>Branch Name</th>
                        </tr>
                    </thead>
                    <tbody>`;
                banks.forEach(bank => {
                    const data = JSON.stringify(bank).replace(/'/g, "&apos;");
                    table_html += `<tr data-bank='${data}' style="cursor:pointer">
                        <td><input type="radio" name="bank_select"></td>
                        <td>${bank.boc_company_name}</td>
                        <td>${bank.boc_bank_name}</td>
                        <td>${bank.boc_ifsc_code}</td>
                        <td>${bank.boc_branch_name}</td>
                    </tr>`;
                });
                table_html += "</tbody></table>";

                dialog.fields_dict.bank_table.$wrapper.html(table_html);

                dialog.fields_dict.bank_table.$wrapper.find("tr").on("click", function () {
                    dialog.fields_dict.bank_table.$wrapper.find("input[name='bank_select']").prop("checked", false);
                    $(this).find("input[name='bank_select']").prop("checked", true);
                    const raw = $(this).attr("data-bank").replace(/&apos;/g, "'");
                    selected_bank = JSON.parse(raw);
                });

                dialog.show();
            });
        }, 500); // wait for menu to render

        // -------- Add UTR Logic --------
        setTimeout(() => {
            if (frm.doc.workflow_state === "Approved") {
                // Remove duplicate Add UTR menu if exists
                frm.page.wrapper.find(".dropdown-menu a:contains('Add UTR')").remove();

                frm.page.add_action_item("Add UTR", function() {
                    let tableHTML = `<div id="utr-toolbar" style="margin-bottom:10px; display:flex; gap:10px; justify-content:flex-end;">
                                        <button class="btn btn-xs btn-secondary" id="clearAllUTR">Clear</button>
                                        <button class="btn btn-xs btn-primary" id="fillUTRDate">Fill Date</button>
                                     </div>
                                     <div style="max-height:200px; overflow-y:auto;">
                                        <table class="table table-bordered table-sm" style="font-size:13px; margin:0; width:100%;">
                                            <thead>
                                                <tr>
                                                    <th>UTR Number</th>
                                                    <th>UTR Date</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr>
                                                    <td><input type="text" class="form-control utr-number" value="${frm.doc.pd_utr_number || ''}"></td>
                                                    <td><input type="date" class="form-control utr-date" value="${frm.doc.pd_utr_date || ''}"></td>
                                                </tr>
                                            </tbody>
                                        </table>
                                     </div>`;

                    const d = new frappe.ui.Dialog({
                        title: "Add UTR Details",
                        size: "medium",
                        fields: [{ fieldtype: "HTML", fieldname: "utr_table", options: tableHTML }],
                        primary_action_label: "Confirm & Completed",
                        primary_action: async function() {
                            const utr_number = d.$wrapper.find(".utr-number").val();
                            const utr_date = d.$wrapper.find(".utr-date").val();

                            if (!utr_number || !utr_date) {
                                frappe.msgprint("Please enter both UTR Number and UTR Date.");
                                return;
                            }

                            try {
                                await frappe.call({
                                    method: "frappe.client.set_value",
                                    args: { doctype: "Payment Details BPS", name: frm.doc.name, fieldname: "pd_utr_number", value: utr_number }
                                });
                                await frappe.call({
                                    method: "frappe.client.set_value",
                                    args: { doctype: "Payment Details BPS", name: frm.doc.name, fieldname: "pd_utr_date", value: utr_date }
                                });

                                await frappe.call({
                                    method: "frappe.model.workflow.apply_workflow",
                                    args: { doc: { doctype: "Payment Details BPS", name: frm.doc.name }, action: "Add UTR" }
                                });

                                frappe.show_alert({ message: "UTR Add & Entry Completed.", indicator: "green" });
                                d.hide();
                                frm.reload_doc();

                            } catch (err) {
                                frappe.msgprint(`Failed to update: ${err.message}`);
                            }
                        }
                    });

                    d.$wrapper.find('.modal-dialog').css('max-width', '500px');
                    d.show();

                    d.$wrapper.find("#clearAllUTR").on('click', function() {
                        d.$wrapper.find(".utr-number").val('');
                        d.$wrapper.find(".utr-date").val('');
                    });

                    /* d.$wrapper.find("#fillUTRDate").on('click', function() {
                        frappe.prompt([
                            {
                                label: 'Select Date to fill',
                                fieldname: 'utr_date_value',
                                fieldtype: 'Date',
                                reqd: 1
                            }
                        ],
                        function(values) {
                            d.$wrapper.find(".utr-date").val(values.utr_date_value || '');
                            frappe.show_alert({ message: 'UTR Date filled.', indicator: 'green' });
                        },
                        'Fill Date',
                        'Submit');
                    }); */
                });
            }
        }, 600); // wait a bit to ensure menu is ready

    },

    // -------- Field triggers --------
    pd_amount: function(frm) {
        calculate_net_amount(frm);
    },

    pd_tds_percentage: function(frm) {
        calculate_net_amount(frm);
    },

    pd_category_name: function(frm) {
        if (frm.doc.pd_category_name) {
            frm.set_query("pd_sub_category_name", function() {
                return { filters: { scd_category_name: frm.doc.pd_category_name } };
            });
        } else {
            frm.set_query("pd_sub_category_name", function() { return {}; });
        }
    }
});

// Helper function
function calculate_net_amount(frm) {
    let amount = frm.doc.pd_amount || 0;
    let tds = frm.doc.pd_tds_percentage || 0;
    let net = amount - ((tds / 100) * amount);
    frm.set_value('pd_net_amount', net);
}
