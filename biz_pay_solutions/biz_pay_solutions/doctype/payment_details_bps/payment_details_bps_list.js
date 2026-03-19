

// //Fifth code with 5 logic(copy version 2)
frappe.listview_settings['Payment Details BPS'] = {
    onload(listview) {
        console.log("✅ Payment Details BPS ListView loaded");

        // =========================
        // 1️⃣ Custom Dropdown Filter padding: var(--input-padding);
        // =========================
        setTimeout(() => {
            if (!listview.page.custom_status_dropdown) {
                const id_field = listview.page.fields_dict.name;
                const $id_input = id_field.$wrapper.find('input');

                const $wrapper = $('<div style="display:inline-flex; align-items:center; margin-left:10px;"></div>');
                const $select = $(`
                                    <select style="
                                        width: 140px;
                                        padding-left: 8px; a
                                        text-align: left;  
                                        height: var(--input-height);
                                        
                                        font-size: var(--text-base);
                                        font-weight: var(--weight-regular);
                                        letter-spacing: .02em;
                                        border: none;
                             System Manager           border-radius: var(--border-radius-sm);
                                        background-color: var(--control-bg);
                                        color: var(--text-color);
                                        outline: none;
                                        position: relative;
                                        margin-right: 10px;
                                        margin-left: -10px;
                             System Manager           margin-bottom: 2px;

                                        -webkit-appearance: none;  /* remove default arrow */
                                        -moz-appearance: none;
                                        appearance: none;
                                        background-image: url('/mnt/data/b55d5297-f8cc-4745-8e75-0b1f7041cadc.png'); /* your down arrow */
                                        background-repeat: no-repeat;
                                        background-position: right 15px center; /* move arrow 15px left */
                                        background-size: 12px; /* adjust arrow size if needed */
                                    ">
                                        <option value="" disabled selected>Status</option>
                                        <option value="New">New</option>
                                        <option value="Approved">Approved</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                `);


                $select.appendTo($wrapper);
                $wrapper.insertAfter($id_input.closest('.form-group'));
                listview.page.custom_status_dropdown = $select;

                const fieldname = 'workflow_state';

                $select.on('change', function () {
                    const selected = $(this).val();
                    listview.filter_area.remove('Payment Details BPS', fieldname);
                    if (selected) {
                        listview.filter_area.add([
                            ['Payment Details BPS', fieldname, '=', selected]
                        ]);
                    }
                    listview.refresh();
                });
            }
        }, 500);

        // =========================
        // 2️⃣ Add UTR Button
        // =========================
        const $utr_btn = $(`<button class="btn btn-sm btn-dark" id="add-utr-btn" style="display:none; color:white;">+ Add UTR</button>`);
        listview.page.inner_toolbar.append($utr_btn);

        listview.$result.on('change', 'input.list-row-checkbox', function () {
            const selected = listview.get_checked_items();
            const hasApproved = selected.some(doc => doc.workflow_state === "Approved");
            $("#add-utr-btn").toggle(hasApproved);
        });

        $utr_btn.on('click', async function () {
            const selected = listview.get_checked_items().filter(doc => doc.workflow_state === "Approved");
            if (!selected.length) {
                frappe.msgprint("Please select at least one 'Approved' entry.");
                return;
            }

            let tableHTML = `
                <div id="utr-toolbar" style="margin-bottom:10px; display:flex; gap:10px; justify-content:flex-end;">
                    <button class="btn btn-xs btn-secondary" id="clearAllUTR">Clear All</button>
                    <button class="btn btn-xs btn-primary" id="fillAllUTRDate">Fill All Dates</button>
                    <button class="btn btn-xs btn-primary" id="fillAllBank">Select Bank</button>
                </div>
                <div style="max-height:400px; overflow-y:auto; border-radius:6px;">
                    <table class="table table-bordered table-sm" style="font-size:13px; margin:0; width:100%;">
                        <thead style="position:sticky; top:0; background:#f8f9fa; z-index:1;">
                            <tr>
                                <th>Company</th>
                                <th>Project</th>
                                <th>Party</th>
                                <th>UTR Number</th>
                                <th>UTR Date</th>
                                <th>Bank</th>
                            </tr>
                        </thead>
                        <tbody>`;

            selected.forEach((doc) => {
                tableHTML += `
                    <tr data-docname="${doc.name}">
                        <td>${frappe.utils.escape_html(doc.pd_company_name || '')}</td>
                        <td>${frappe.utils.escape_html(doc.pd_project_name || '')}</td>
                        <td>${frappe.utils.escape_html(doc.pd_party_name || '')}</td>
                        <td><input type="text" class="form-control utr-number" value="${doc.pd_utr_number || ''}"></td>
                        <td><input type="date" class="form-control utr-date" value="${doc.pd_utr_date || ''}"></td>
                        <td>
                            <div style="display:flex; align-items:center;">
                                <input type="text" class="form-control utr-bank" value="${doc.pd_bank_name || ''}" readonly>
                            </div>
                        </td>
                    </tr>`;
            });

            tableHTML += `</tbody></table></div>`;

            const d = new frappe.ui.Dialog({
                title: "Add UTR Details (with Bank)",
                size: "large",
                fields: [{ fieldtype: "HTML", fieldname: "utr_table", options: tableHTML }],
                primary_action_label: "Update",
                primary_action: async function () {
                    const rows = d.$wrapper.find("tbody tr");
                    let incompleteRows = [];

                    for (const row of rows) {
                        const $row = $(row);
                        const docname = $row.data("docname");
                        const utr_number = $row.find(".utr-number").val();
                        const utr_date = $row.find(".utr-date").val();
                        const bank_name = $row.find(".utr-bank").val();

                        if (!utr_number || !utr_date || !bank_name) {
                            incompleteRows.push(docname);
                            continue;
                        }

                        try {
                            await frappe.call({
                                method: "frappe.client.set_value",
                                args: { doctype: "Payment Details BPS", name: docname, fieldname: "pd_utr_number", value: utr_number }
                            });
                            await frappe.call({
                                method: "frappe.client.set_value",
                                args: { doctype: "Payment Details BPS", name: docname, fieldname: "pd_utr_date", value: utr_date }
                            });
                            await frappe.call({
                                method: "frappe.client.set_value",
                                args: { doctype: "Payment Details BPS", name: docname, fieldname: "pd_bank_name", value: bank_name }
                            });

                            await frappe.call({
                                method: "frappe.model.workflow.apply_workflow",
                                args: { doc: { doctype: "Payment Details BPS", name: docname }, action: "Add UTR" }
                            });

                        } catch (err) {
                            frappe.msgprint(`Failed to update ${docname}: ${err.message}`);
                        }
                    }

                    if (incompleteRows.length) {
                        frappe.msgprint(`Some entries were skipped as UTR Number, UTR Date or Bank is missing: ${incompleteRows.join(', ')}`);
                    }

                    // 🧹 Clear highlight and icons after update
                    d.$wrapper.find(".utr-bank").css({
                        "background-color": "",
                        "border-color": "",
                        "font-weight": "",
                        "color": ""
                    });
                    d.$wrapper.find(".bank-check").remove();

                    frappe.show_alert({ message: "UTR + Bank details updated & workflow triggered.", indicator: "green" });
                    d.hide();
                    listview.refresh();
                }
            });

            d.$wrapper.find('.modal-dialog').css('max-width', '950px');
            d.show();

            // === Clear All
            d.$wrapper.find('#clearAllUTR').on('click', function () {
                d.$wrapper.find('.utr-number').val('');
                d.$wrapper.find('.utr-date').val('');
                d.$wrapper.find('.utr-bank').val('');
                d.$wrapper.find('.bank-check').remove();
                d.$wrapper.find('.utr-bank').css({
                    "background-color": "",
                    "border-color": "",
                    "font-weight": "",
                    "color": ""
                });
            });

            // === Fill All Dates
            d.$wrapper.find('#fillAllUTRDate').on('click', function () {
                frappe.prompt(
                    [{ label: 'Select Date', fieldname: 'utr_date_value', fieldtype: 'Date', reqd: 1 }],
                    (values) => {
                        d.$wrapper.find('.utr-date').val(values.utr_date_value || '');
                        frappe.show_alert({ message: 'UTR Date filled in all rows.', indicator: 'green' });
                    },
                    'Fill All Dates',
                    'Submit'
                );
            });

            // === Select Bank (Popup list + highlight)
            d.$wrapper.find('#fillAllBank').on('click', async function () {
                const company_name = selected[0]?.pd_company_name;
                if (!company_name) {
                    frappe.msgprint("Company name not found for selection.");
                    return;
                }

                const resp = await frappe.call({
                    method: "frappe.client.get_list",
                    args: {
                        doctype: "Bank to Company",
                        fields: ["name", "boc_bank_name", "boc_ifsc_code", "boc_branch_name"],
                        filters: { boc_company_name: company_name },
                        limit_page_length: 50
                    }
                });

                const banks = resp.message || [];
                if (!banks.length) {
                    frappe.msgprint(`No banks found for ${company_name}`);
                    return;
                }

                const bankDialog = new frappe.ui.Dialog({
                    title: `Select Bank for ${company_name}`,
                    fields: [{
                        label: "Choose Bank",
                        fieldname: "selected_bank",
                        fieldtype: "Select",
                        options: banks.map(b => b.boc_bank_name).join("\n"),
                        reqd: 1
                    }],
                    primary_action_label: "OK",
                    primary_action(values) {
                        const selected_bank = values.selected_bank;

                        // ✅ Fill bank in all rows + green highlight + icon
                        d.$wrapper.find('.utr-bank').each(function () {
                            $(this)
                                .val(selected_bank)
                                .css({
                                    "background-color": "#d4edda",
                                    "border-color": "#28a745",
                                    "font-weight": "bold",
                                    "color": "#155724"
                                })
                                .attr("data-selected", "true");

                            // Add ✔ only if not already added
                            if (!$(this).next('.bank-check').length) {
                                $(this).after(`<span class="bank-check" style="margin-left:5px; color:#28a745;">✔</span>`);
                            }
                        });

                        frappe.show_alert({ message: `✅ '${selected_bank}' applied to all rows.`, indicator: 'green' });
                        bankDialog.hide();
                    }
                });

                bankDialog.show();
            });
        });


        // =========================
        // 3️⃣ Approve with Bank Selection
        // =========================
        if (!listview.page.custom_actions_initialized) {
                const setupAction = () => {
                    listview.page.wrapper.find('.dropdown-menu .dropdown-item').each(function () {
                        if ($(this).text().trim() === "Approve") $(this).remove();
                    });

                    listview.page.wrapper.find('.dropdown-menu .dropdown-item').each(function () {
                        if ($(this).text().trim() === "Add UTR") $(this).remove();
                    });

                    listview.page.add_action_item("Approve", async function () {
                        let selected = listview.get_checked_items().filter(d => d.workflow_state === "New");
                        if (!selected.length) return frappe.msgprint("Select 'New' entries only.");

                        const uniqueCompanies = [...new Set(selected.map(d => d.pd_company_name))];
                        if (uniqueCompanies.length > 1) return frappe.show_alert({ message: "Different Company Names selected.", indicator: "red" });

                        const company_name = uniqueCompanies[0];
                        const resp = await frappe.call({ method: "frappe.client.get_list", args: { doctype: "Bank to Company", fields: ["name","boc_company_name","boc_bank_name","boc_ifsc_code","boc_branch_name"], filters: { boc_company_name: company_name }, limit_page_length: 100 }});
                        let banks = resp.message || [];
                        if (!banks.length) return frappe.msgprint(`No banks found for ${company_name}`);

                        let selected_bank = null;
                        const dialog = new frappe.ui.Dialog({
                            title: `Select Bank for ${company_name}`,
                            size: "extra-large",
                            fields: [{ fieldtype: "HTML", fieldname: "bank_table", label: "Bank List" }],
                            primary_action_label: "Confirm and Approve",
                            primary_action() {
                                if (!selected_bank) return frappe.msgprint("Select a bank.");
                                let count = 0;
                                selected.forEach(doc_item => {
                                    frappe.db.set_value("Payment Details BPS", doc_item.name, { pd_bank_name: selected_bank.boc_bank_name })
                                    .then(() => frappe.db.get_doc("Payment Details BPS", doc_item.name))
                                    .then(doc => frappe.call({ method: "frappe.model.workflow.apply_workflow", args: { doc: doc, action: "Approve" }}))
                                    .then(() => { count++; if (count === selected.length) { frappe.msgprint("All approved"); dialog.hide(); listview.refresh(); }})
                                    .catch(err => frappe.msgprint(`Error approving ${doc_item.name}`));
                                });
                            }
                        });

                        let table_html = `<table class="table table-bordered table-hover"><thead><tr><th>Select</th><th>Company</th><th>Bank</th><th>IFSC</th><th>Branch</th></tr></thead><tbody>`;
                        banks.forEach(bank => table_html += `<tr data-bank='${JSON.stringify(bank)}' style="cursor:pointer"><td><input type="radio" name="bank_select"></td><td>${bank.boc_company_name}</td><td>${bank.boc_bank_name}</td><td>${bank.boc_ifsc_code}</td><td>${bank.boc_branch_name}</td></tr>`);
                        table_html += "</tbody></table>";
                        dialog.fields_dict.bank_table.$wrapper.html(table_html);
                        dialog.fields_dict.bank_table.$wrapper.find("tr").on("click", function () {
                            dialog.fields_dict.bank_table.$wrapper.find("input[name='bank_select']").prop("checked", false);
                            $(this).find("input[name='bank_select']").prop("checked", true);
                            selected_bank = $(this).data("bank");
                        });
                        dialog.show();
                    });

                    listview.page.custom_actions_initialized = true;
                };

                const interval = setInterval(() => {
                    if (listview.page.wrapper.find('.dropdown-menu .dropdown-item').length > 0) { clearInterval(interval); setupAction(); }
                }, 500);
            }

        // =========================
        // 4️⃣ Update Date Button
        // =========================
        listview.page.add_inner_button(__('Update Date'), async function () {
            let selected = listview.get_checked_items();

            if (!selected.length) {
                frappe.msgprint(__('Please select at least one record.'));
                return;
            }

            let new_entries = selected.filter(d => d.workflow_state === "New");

            if (!new_entries.length) {
                frappe.msgprint(__('Select "New" records for Update Date.'));
                return;
            }

            frappe.confirm(
                __('Update current date to today for {0} selected record(s)?', [new_entries.length]),
                async () => {
                    frappe.show_alert({ message: 'Updating dates...', indicator: 'orange' });
                    for (let doc of new_entries) {
                        try {
                            await frappe.db.set_value('Payment Details BPS', doc.name, 'pd_date', frappe.datetime.get_today());
                        } catch (e) {
                            console.log("Error updating:", doc.name, e);
                        }
                    }
                    frappe.show_alert({ message: 'Dates updated successfully!', indicator: 'green' });
                    listview.refresh();
                }
            );
        });

        // =========================
        // 5️⃣ Floating Total Net Amount
        // =========================
        const add_total_display_box = () => {
        if ($("#net-total-container").length) return;

        const box = $(`
            <div id="net-total-container"
                style="
                    display:none;
                    margin-left: 12px;
                    padding: 6px 12px;
                    border: 1px solid #d1d5db;
                    border-radius: 6px;
                    background: #f9fafb;
                    font-size: 13px;
                    font-weight: 600;
                    color: #111827;
                ">
                Total Net: ₹ <span id="net-total-value">0.00</span>
            </div>
        `);

        const header_actions = $(".page-head .page-actions.justify-content-end");
        if (header_actions.length) {
            header_actions.css({ display: "flex", alignItems: "center" });
            header_actions.prepend(box);
        }
         };

        const update_total = () => {
            const select_all_checked = $(".list-check-all").prop("checked");
            const selected = listview.get_checked_items();
            const selected_names = selected.map(item => item.name);

            $("#net-total-container").show();
            $("#net-total-value").text("Calculating...");

            const visible_rows = listview.data.length;
            const visible_selected_count = selected_names.length;

            // ✅ CASE 1: "Select All" checked, but only visible entries available
            if (select_all_checked && visible_selected_count === visible_rows) {
                const total = listview.data.reduce(
                    (sum, d) => sum + (parseFloat(d.pd_net_amount) || 0),
                    0
                );
                $("#net-total-value").text(
                    total.toLocaleString("en-IN", { minimumFractionDigits: 2 })
                );
            }
            // ✅ CASE 2: "Select All" checked, and pagination allows multiple pages
            else if (select_all_checked) {
                frappe.call({
                    method: "frappe.client.get_list",
                    args: {
                        doctype: "Payment Details BPS",
                        filters: listview.filter_area.get(),
                        fields: ["pd_net_amount"],
                        limit_page_length: 5000
                    },
                    callback: function (r) {
                        const total = (r.message || []).reduce(
                            (sum, d) => sum + (parseFloat(d.pd_net_amount) || 0),
                            0
                        );
                        console.log("dsakdbnsakjd" , r.message)
                        $("#net-total-value").text(
                            total.toLocaleString("en-IN", { minimumFractionDigits: 2 })
                        );
                    }
                });
            }
            // ✅ CASE 3: Manually selected items
            else if (selected_names.length) {
                frappe.call({
                    method: "frappe.client.get_list",
                    args: {
                        doctype: "Payment Details BPS",
                        filters: [["name", "in", selected_names]],
                        fields: ["pd_net_amount"]
                    },
                    callback: function (r) {
                        const total = (r.message || []).reduce(
                            (sum, d) => sum + (parseFloat(d.pd_net_amount) || 0),
                            0
                        );
                        $("#net-total-value").text(
                            total.toLocaleString("en-IN", { minimumFractionDigits: 2 })
                        );
                    }
                });
            } else {
                $("#net-total-container").hide();
            }
        };

        // Initialize once
        add_total_display_box();

        // Bind events
        $(document).on("change", "input.list-row-checkbox, .list-check-all", update_total);

 
    }
};

