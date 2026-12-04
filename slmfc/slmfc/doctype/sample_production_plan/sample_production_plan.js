const STOCK_ITEM = { filters: { is_stock_item: 1, disabled: 0 } };

frappe.ui.form.on("Sample Production Plan", {
  setup(frm) {
    ["wip_warehouse", "target_warehouse", "default_source_warehouse"].forEach((f) =>
      frm.set_query(f, () => ({ filters: { company: frm.doc.company, is_group: 0, disabled: 0 } }))
    );
    frm.set_query("source_warehouse", "materials", () => ({
      filters: { company: frm.doc.company, is_group: 0, disabled: 0 },
    }));
    frm.set_query("item_code", "items", () => STOCK_ITEM);
    frm.set_query("item_code", "ingredients", () => STOCK_ITEM);
    frm.set_query("for_item", "ingredients", () => {
      const codes = (frm.doc.items || []).map((r) => r.item_code).filter(Boolean);
      return { filters: { name: ["in", codes.length ? codes : [""]] } };
    });
  },
  refresh(frm) {
    if (frm.is_new() && !frm.doc.company) {
      frm.set_value("company", frappe.defaults.get_user_default("Company"));
    }
    if (frm.doc.docstatus === 0) {
      if (!frm.is_new()) {
        frm.add_custom_button(__("Recalculate Materials"), () => {
          frm.clear_table("materials");
          frm.set_value("materials_signature", "");
          frm.save();
        });
      }
      const with_ingredients = new Set((frm.doc.ingredients || []).map((r) => r.for_item));
      const missing = (frm.doc.items || [])
        .map((r) => r.item_code)
        .filter((code) => code && !with_ingredients.has(code));
      const short = (frm.doc.materials || []).filter((r) => flt(r.shortfall) > 0);
      if (!frm.is_new() && missing.length) {
        frm.set_intro(__("Add ingredients for: {0}", [missing.join(", ")]), "orange");
      } else if (short.length) {
        frm.set_intro(
          __("Stock is short for {0} raw material row(s): {1}", [
            short.length,
            short.map((r) => r.item_code).join(", "),
          ]),
          "orange"
        );
      } else if (!frm.is_new()) {
        frm.set_intro(
          __("Check the Raw Material Summary: split an item across warehouses by adding rows, then Submit."),
          "blue"
        );
      }
    }
    if (frm.doc.docstatus === 1) {
      if (frm.doc.material_request) {
        frm.add_custom_button(
          __("Material Request"),
          () => frappe.set_route("Form", "Material Request", frm.doc.material_request),
          __("View")
        );
      }
      frm.add_custom_button(
        __("Work Orders"),
        () =>
          frappe.set_route("List", "Custom Work Order", {
            plan_doctype: "Sample Production Plan",
            plan: frm.doc.name,
          }),
        __("View")
      );
    }
  },
});
