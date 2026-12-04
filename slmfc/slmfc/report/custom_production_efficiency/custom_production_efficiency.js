frappe.query_reports["Custom Production Efficiency"] = {
  filters: [
    { fieldname: "from_date", label: __("From"), fieldtype: "Date", default: frappe.datetime.month_start(), reqd: 1 },
    { fieldname: "to_date", label: __("To"), fieldtype: "Date", default: frappe.datetime.get_today(), reqd: 1 },
    { fieldname: "item_code", label: __("FG Item"), fieldtype: "Link", options: "Item" },
    { fieldname: "raw_item", label: __("Raw Material"), fieldtype: "Link", options: "Item" },
    { fieldname: "work_order", label: __("Work Order"), fieldtype: "Link", options: "Custom Work Order" },
    {
      fieldname: "production_type",
      label: __("Production Type"),
      fieldtype: "Select",
      options: ["", "Standard", "Sample"],
    },
  ],
};
