from math import ceil

import frappe
from frappe.utils import flt, getdate


def series(doctype):
	opts = (frappe.get_meta(doctype).get_field("naming_series").options or "").split("\n")
	return next((o for o in opts if o), None)


def round_up(qty, precision=3):
	f = 10**precision
	return flt(ceil(round(flt(qty) * f, 6)) / f, precision)


def cum_std(per, before, out, total=None, final=False):
	"""Standard qty for one production step: round_up of the cumulative standard minus what was already booked.

	Cumulative rounding keeps the sum of all steps equal to round_up(per * planned), so partial completions
	never consume more than the Material Request transferred. When total (the Work Order row's required qty)
	is given, the cumulative standard is capped at it and the final step books exactly up to it, so the steps
	always add up to total even when per was rounded to 9 decimals (sample plans)."""
	cum_now = round_up(flt(per) * (flt(before) + flt(out)))
	cum_prev = round_up(flt(per) * flt(before))
	if total is not None:
		cum_now = flt(total, 3) if final else min(cum_now, flt(total, 3))
		cum_prev = min(cum_prev, flt(total, 3))
	return flt(cum_now - cum_prev, 3)


def suggest_batch(item_code, on_date):
	prefix = f"{item_code}-{getdate(on_date).strftime('%y%m%d')}-"
	n = 1
	while frappe.db.exists("Batch", f"{prefix}{n:02d}"):
		n += 1
	return f"{prefix}{n:02d}"
