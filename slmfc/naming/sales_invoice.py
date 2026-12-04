import frappe
from frappe.utils import getdate

MONTHS = ("JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC")


def set_month_name(doc, method=None):
	"""Fill custom_month_name from posting_date so .YY.{custom_month_name}._AR01_. names never miss the month
	(the Client Script only runs in the browser; API, import and code paths need this)."""
	if not doc.meta.has_field("custom_month_name"):
		return
	if not doc.custom_month_name:
		doc.custom_month_name = MONTHS[getdate(doc.posting_date or frappe.utils.nowdate()).month - 1]
