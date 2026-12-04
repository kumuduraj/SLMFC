import frappe


def execute():
	"""Work Orders and Production Entries made before Sample plans existed all come from Custom Production Plans."""
	for doctype in ("Custom Work Order", "Custom Production Entry"):
		frappe.db.sql(
			f"""
			UPDATE `tab{doctype}`
			SET plan_doctype = 'Custom Production Plan', production_type = 'Standard'
			WHERE plan_doctype IS NULL OR plan_doctype = ''
			"""
		)
