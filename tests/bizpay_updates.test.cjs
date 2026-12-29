const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = readFileSync(
	join(__dirname, "../biz_pay_solutions/templates/includes/bizpay_updates.js"), "utf8"
);
const oldVersion = "a".repeat(64);
const newVersion = "b".repeat(64);

function client() {
	const events = new Map(), storage = new Map();
	const state = { now: 1000000, revision: oldVersion, active: true, safe: true, reloads: 0, polls: 0 };
	const addEventListener = (key, fn) => events.set(key, fn);
	const context = vm.createContext({
		document: { addEventListener, hidden: false }, window: { addEventListener },
		navigator: { onLine: true }, Date: { now: () => state.now }, AbortController,
		setInterval: (fn) => { state.poll = fn; }, setTimeout: () => 1, clearTimeout() {},
		location: { reload: () => state.reloads++ },
		sessionStorage: { getItem: (k) => storage.get(k), setItem: (k, v) => storage.set(k, v) },
		async fetch(path, options) {
			state.polls++;
			state.request = { path, options };
			return { ok: !state.denied, json: async () => ({ message: state.revision }) };
		},
	});
	vm.runInContext(source, context);
	context.watchBizPayUpdates({
		client: "mobile", initial: oldVersion, active: () => state.active, safe: () => state.safe,
		snapshot: () => ({ tab: "pay", status: "New" }),
	});
	state.tick = async (event) => {
		await new Promise((resolve) => setImmediate(resolve));
		state.now += 60000;
		await (event ? events.get(event) : state.poll)();
	};
	return { state, context };
}

test("a changed revision waits for safe idle time and restores the view once", async () => {
	const { state, context } = client();
	await state.tick();
	assert.equal(state.reloads, 0);
	assert.equal(state.request.options.cache, "no-store");
	assert.equal(state.request.options.credentials, "same-origin");
	state.safe = false;
	state.revision = newVersion;
	await state.tick();
	assert.equal(state.reloads, 0);
	state.safe = true;
	await state.tick("focus");
	assert.equal(state.reloads, 1);
	assert.equal(context.takeBizPayView("mobile").status, "New");
	assert.equal(context.takeBizPayView("mobile"), null);
	await state.tick();
	assert.equal(state.reloads, 1);
});

test("hidden, offline and inactive clients do not poll", async () => {
	const { state, context } = client();
	state.revision = newVersion;
	context.document.hidden = true;
	await state.tick();
	context.document.hidden = false;
	context.navigator.onLine = false;
	await state.tick();
	context.navigator.onLine = true;
	state.active = false;
	await state.tick();
	assert.equal(state.polls, 1);
	assert.equal(state.reloads, 0);
	state.active = true;
	await state.tick("online");
	assert.equal(state.reloads, 1);
});

test("invalid versions, permission failures and a rolled-back update keep the page", async () => {
	const { state } = client();
	state.revision = "bad response";
	await state.tick();
	state.revision = newVersion;
	state.denied = true;
	await state.tick();
	state.denied = false;
	state.safe = false;
	await state.tick();
	state.safe = true;
	state.revision = oldVersion;
	await state.tick();
	assert.equal(state.reloads, 0);
});
