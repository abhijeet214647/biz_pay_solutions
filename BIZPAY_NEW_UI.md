# BizPay - New UI (branch `Development-New-Ui`)

What this branch adds on top of `main`:

| Part | Where |
|---|---|
| Custom desk page "Biz Pay" (dashboard, payments, new payment, reports, settings) | `biz_pay_solutions/biz_pay_solutions/page/biz_pay/` |
| Backend of the page (all calls run as the logged-in user) | `biz_pay_solutions/biz_pay_solutions/pay_api.py` |
| Union Bank: bulk NEFT table, 2 Excel files, Email, Union to Union report | `bankfiles.py`, `bank_mail.py`, `report/bizpay_bankwise_report/`, `report/bizpay_union_to_union_report/` |
| Mobile web app (`/bizpay/m`), APK install page (`/bizpay/app`) | `biz_pay_solutions/www/bizpay/`, `mobile_api.py`, `mobile_reports.py` |
| Android APK (`com.dux.bizpay` 1.0.0) | `biz_pay_solutions/public/apk/BizPay-v1.0.0.apk` |

The APK is a thin shell around the live `/bizpay/m` page, so UI changes reach the phones without a new APK.
The install page links to `/assets/biz_pay_solutions/apk/BizPay-v1.0.0.apk` (served from `public/apk/`).
The signing keystore is deliberately **not** in the repo.

## Frappe v15 and v16

The same code runs on both.

- `pay_api._agg()` writes aggregate columns the way the running Frappe wants them: v16 refuses SQL functions as strings in
  `get_list(fields=[...])` ("use dict syntax"), v15 does not understand the dict form.
- The page hides Frappe's own chrome with CSS scoped to `body.bp-active:has(.bp-app)`; the rules cover the v15 navbar /
  page head and the v16 left `.body-sidebar-container`. Scrolling is reset in the window (v15) and in `.main-section` (v16).
- The page route is `/app/biz_pay` on v15 and `/desk/biz_pay` on v16 (`/app` redirects).

Checked against Frappe 15.93 (live, read-only: the dashboard and list numbers are identical before and after) and
16.12 (APIs, query shapes and response handlers on a v16 test site, read-only). A full install on a v16 site has not been done yet.

## Deploy

`bench --site <site> clear-cache` is enough for the page, the www pages and the new Python modules (new files).
A change to an already imported `.py` needs the web workers restarted.
`pd_branch` is a field of Party Details BPS but has no database column yet; `bench --site <site> migrate` creates it.
