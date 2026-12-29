"""Version check for the two Biz Pay clients. No payment or user data is returned."""

from functools import lru_cache
from hashlib import sha256
from pathlib import Path

import frappe

from biz_pay_solutions.biz_pay_solutions.pay_api import PAYMENT


ROOT = Path(__file__).resolve().parent
MODULE = ROOT / "biz_pay_solutions"
FILES = (
	ROOT / "www/bizpay/m.html",
	ROOT / "www/bizpay/m.py",
	ROOT / "templates/includes/bizpay_updates.js",
	MODULE / "page/biz_pay/biz_pay.js",
	MODULE / "pay_api.py",
	MODULE / "mobile_api.py",
	MODULE / "api.py",
	MODULE / "mobile_reports.py",
	MODULE / "bankfiles.py",
	MODULE / "bank_mail.py",
)


@lru_cache(maxsize=2)
def _digest(stamps):
	# Re-read only when a deploy changes a file. Identical copies keep the same revision.
	digest = sha256()
	for path in FILES:
		digest.update(sha256(path.read_bytes()).digest())
	return digest.hexdigest()


def current_revision():
	return _digest(tuple((s.st_mtime_ns, s.st_size, s.st_ino) for s in map(Path.stat, FILES)))


@frappe.whitelist(methods=["GET"])
def revision():
	frappe.has_permission(PAYMENT, "read", throw=True)
	return current_revision()
