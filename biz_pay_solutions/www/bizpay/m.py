"""Bind the initial version to the HTML delivered to the mobile app."""

from biz_pay_solutions.ui_updates import current_revision

no_cache = True


def get_context(context):
	context.bizpay_revision = current_revision()
