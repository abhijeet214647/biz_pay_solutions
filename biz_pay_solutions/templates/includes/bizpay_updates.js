// Included by the Biz Pay page and the mobile template.
function watchBizPayUpdates({ client, initial, active, safe, snapshot }) {
	const storageKey = "bizpay.update." + client;
	const valid = (v) => typeof v === "string" && /^[a-f0-9]{64}$/.test(v);
	let current = valid(initial) ? initial : null;
	let inFlight = false, reloading = false, lastCheck = 0, retry = 0, lastInput = Date.now();
	const available = () => !document.hidden && navigator.onLine !== false && active();
	const markBusy = () => { lastInput = Date.now(); };
	for (const type of ["pointerdown", "keydown", "input", "scroll"]) {
		document.addEventListener(type, markBusy, { capture: true, passive: true });
	}

	async function check() {
		if (inFlight || reloading || !available() || Date.now() - lastCheck < 2000) return;
		inFlight = true;
		lastCheck = Date.now();
		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(), 10000);
		try {
			const result = await fetch("/api/method/biz_pay_solutions.ui_updates.revision", {
				credentials: "same-origin", cache: "no-store", signal: controller.signal,
				headers: { Accept: "application/json" }
			});
			if (!result.ok) return;
			const latest = (await result.json()).message;
			if (!valid(latest)) return;
			if (!current) current = latest;
			clearTimeout(retry);
			if (latest === current || !available()) return;
			// Recheck the server after the user is done, in case a release was rolled back.
			if (Date.now() - lastInput < 8000 || document.activeElement?.matches("input,textarea,select,[contenteditable=true]") || !safe()) {
				retry = setTimeout(check, 15000);
				return;
			}
			const previous = JSON.parse(sessionStorage.getItem(storageKey) || "null");
			if (previous && Date.now() - previous.time < (previous.revision === latest ? 300000 : 30000)) return;
			// Only a tab name and status are carried forward. Never store payment data or drafts.
			sessionStorage.setItem(storageKey, JSON.stringify({ revision: latest, time: Date.now(), view: snapshot() }));
			if (client === "desk") localStorage.removeItem("_page:biz_pay");
			reloading = true;
			location.reload();
		} catch (_) {
			// Offline, session expired or storage disabled: keep the working screen.
		} finally {
			clearTimeout(timeout);
			inFlight = false;
		}
	}
	document.addEventListener("visibilitychange", check);
	for (const type of ["pageshow", "online", "focus"]) window.addEventListener(type, check);
	setInterval(check, 60000);
	check();
	return check;
}

function takeBizPayView(client) {
	try {
		const key = "bizpay.update." + client;
		const item = JSON.parse(sessionStorage.getItem(key) || "null");
		if (!item?.view || Date.now() - item.time > 60000) return null;
		const view = item.view;
		delete item.view;
		sessionStorage.setItem(key, JSON.stringify(item));
		return { tab: view.tab, status: ["New", "Approved", "Completed"].includes(view.status) ? view.status : "" };
	} catch (_) {
		return null;
	}
}
