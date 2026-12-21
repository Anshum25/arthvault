const test = require("node:test");
const assert = require("node:assert/strict");
const { createFamilyService, hashCode } = require("../api/Account/Family");

// In-memory stand-in for the four tables, answering exactly the statements Family.js issues.
function fakeDb() {
  const db = {
    accounts: [
      { account_code: "OWNER", name: "Owner Person", email: "owner@example.com", pan: "AAAAA1111A", user_role: "MAC" },
      { account_code: "MEMBER", name: "Member Person", email: "member@example.com", pan: "BBBBB2222B", user_role: "MAC" },
      { account_code: "OTHER", name: "Other Person", email: "other@example.com", pan: "CCCCC3333C", user_role: "MAC" },
      { account_code: "STAFF", name: "Staff", email: "staff@example.com", pan: "DDDDD4444D", user_role: "ADMIN" },
    ],
    portfolios: [],
    members: [],
    invites: [],
    seq: 0,
  };
  const memberRows = (pid) =>
    db.members
      .filter((m) => m.portfolio_id === pid && m.portfolio_customer_status === "active")
      .map((m) => ({ account_code: m.portfolio_customer, name: (db.accounts.find((a) => a.account_code === m.portfolio_customer) || {}).name }));

  async function query(sql, p = []) {
    const s = sql.replace(/\s+/g, " ").trim();
    if (/^SELECT portfolio_id, portfolio_owner, portfolio_name, portfolio_status, include_self FROM family_portfolios WHERE portfolio_id = \?/.test(s))
      return db.portfolios.filter((x) => x.portfolio_id === p[0] && x.portfolio_owner === p[1] && x.portfolio_status === "active");
    if (/^SELECT portfolio_id, portfolio_name, include_self FROM family_portfolios WHERE portfolio_owner = \?/.test(s))
      return db.portfolios.filter((x) => x.portfolio_owner === p[0] && x.portfolio_status === "active");
    if (/^SELECT portfolio_id, portfolio_name FROM family_portfolios WHERE portfolio_owner = \?/.test(s))
      return db.portfolios.filter((x) => x.portfolio_owner === p[0] && x.portfolio_status === "active");
    if (/^SELECT portfolio_id FROM family_portfolios WHERE portfolio_owner = \? AND portfolio_status = 'active' AND LOWER/.test(s))
      return db.portfolios.filter((x) => x.portfolio_owner === p[0] && x.portfolio_status === "active" && x.portfolio_name.toLowerCase() === p[1].toLowerCase() && x.portfolio_id !== p[2]);
    if (/^SELECT T1.portfolio_customer AS account_code/.test(s)) return memberRows(p[0]);
    if (/^SELECT COUNT\(\*\) AS n FROM family_invites WHERE portfolio_id = \?/.test(s))
      return [{ n: db.invites.filter((i) => i.portfolio_id === p[0] && i.status === "pending" && i.expires_at > p[1]).length }];
    if (/^SELECT COUNT\(\*\) AS n FROM family_invites WHERE owner_code = \?/.test(s))
      return [{ n: db.invites.filter((i) => i.owner_code === p[0] && i.created_at > p[1]).length }];
    if (/^SELECT T2.portfolio_id, T2.portfolio_name, T3.name AS owner_name/.test(s))
      return db.members
        .filter((m) => m.portfolio_customer === p[0] && m.portfolio_customer_status === "active")
        .map((m) => db.portfolios.find((x) => x.portfolio_id === m.portfolio_id && x.portfolio_status === "active" && x.portfolio_owner !== p[1]))
        .filter(Boolean)
        .map((x) => ({ portfolio_id: x.portfolio_id, portfolio_name: x.portfolio_name, owner_name: db.accounts.find((a) => a.account_code === x.portfolio_owner).name }));
    if (/^INSERT INTO family_portfolios/.test(s)) {
      db.portfolios.push({ portfolio_id: p[0], portfolio_owner: p[1], portfolio_name: p[2], portfolio_status: "active", include_self: p[3] });
      return { affectedRows: 1 };
    }
    if (/^UPDATE family_portfolios SET portfolio_name/.test(s)) {
      const x = db.portfolios.find((y) => y.portfolio_id === p[2] && y.portfolio_owner === p[3]);
      Object.assign(x, { portfolio_name: p[0], include_self: p[1] });
      return { affectedRows: 1 };
    }
    if (/^UPDATE family_portfolios SET portfolio_status = 'deleted'/.test(s)) {
      db.portfolios.find((y) => y.portfolio_id === p[0] && y.portfolio_owner === p[1]).portfolio_status = "deleted";
      return { affectedRows: 1 };
    }
    if (/^UPDATE customer_family_portfolios SET portfolio_customer_status = 'removed' WHERE portfolio_id = \? AND portfolio_customer_status/.test(s)) {
      db.members.filter((m) => m.portfolio_id === p[0]).forEach((m) => (m.portfolio_customer_status = "removed"));
      return { affectedRows: 1 };
    }
    if (/^UPDATE customer_family_portfolios SET portfolio_customer_status = '(removed|left)' WHERE portfolio_id = \? AND portfolio_customer = \?/.test(s)) {
      const status = s.includes("'left'") ? "left" : "removed";
      const hit = db.members.filter((m) => m.portfolio_id === p[0] && m.portfolio_customer === p[1] && m.portfolio_customer_status === "active");
      hit.forEach((m) => (m.portfolio_customer_status = status));
      return { affectedRows: hit.length };
    }
    if (/^INSERT INTO customer_family_portfolios/.test(s)) {
      db.members.push({ portfolio_id: p[0], portfolio_customer: p[1], portfolio_customer_status: "active" });
      return { affectedRows: 1 };
    }
    if (/^SELECT account_code, name, email FROM swiftfolios_accounts WHERE LOWER\(email\)/.test(s))
      return db.accounts.filter((a) => a.email.toLowerCase() === p[0] && a.pan.toUpperCase() === p[1] && p[2].includes(a.user_role));
    if (/^SELECT name FROM swiftfolios_accounts WHERE account_code = \?/.test(s)) return db.accounts.filter((a) => a.account_code === p[0]);
    if (/^UPDATE family_invites SET status = 'cancelled' WHERE portfolio_id = \? AND member_account/.test(s)) {
      db.invites.filter((i) => i.portfolio_id === p[0] && i.member_account === p[1] && i.status === "pending").forEach((i) => (i.status = "cancelled"));
      return { affectedRows: 1 };
    }
    if (/^UPDATE family_invites SET status = 'cancelled' WHERE portfolio_id = \? AND status/.test(s)) {
      db.invites.filter((i) => i.portfolio_id === p[0] && i.status === "pending").forEach((i) => (i.status = "cancelled"));
      return { affectedRows: 1 };
    }
    if (/^UPDATE family_invites SET status = 'cancelled' WHERE id = \?/.test(s)) {
      db.invites.find((i) => i.id === p[0]).status = "cancelled";
      return { affectedRows: 1 };
    }
    if (/^INSERT INTO family_invites/.test(s)) {
      const id = ++db.seq;
      db.invites.push({ id, portfolio_id: p[0], owner_code: p[1], member_account: p[2], code_salt: p[3], code_hash: p[4], expires_at: p[5], attempts: 0, status: "pending", created_at: p[6] });
      return { insertId: id };
    }
    if (/^SELECT id, member_account, code_salt, code_hash, expires_at, attempts, status FROM family_invites WHERE id = \?/.test(s))
      return db.invites.filter((i) => String(i.id) === p[0] && i.portfolio_id === p[1] && i.owner_code === p[2]);
    if (/^UPDATE family_invites SET attempts = \?, status = \? WHERE id = \?/.test(s)) {
      Object.assign(db.invites.find((i) => i.id === p[2]), { attempts: p[0], status: p[1] });
      return { affectedRows: 1 };
    }
    if (/^UPDATE family_invites SET status = '(accepted|expired)' WHERE id = \?/.test(s)) {
      db.invites.find((i) => i.id === p[0]).status = s.includes("'accepted'") ? "accepted" : "expired";
      return { affectedRows: 1 };
    }
    throw new Error(`fake db: unexpected SQL: ${s}`);
  }
  return { db, query, withTransaction: (fn) => fn(query) };
}

function setup({ holdings = {}, deliverFails = false } = {}) {
  const f = fakeDb();
  const sent = [];
  let clock = new Date("2026-12-21T06:00:00Z");
  let n = 0;
  const svc = createFamilyService({
    query: f.query,
    withTransaction: f.withTransaction,
    holdingsOf: async (acc) => {
      if (holdings[acc] instanceof Error) throw holdings[acc];
      return holdings[acc] || { items: [], totals: { count: 0, invested: 0, value: null, pnl: null, priceDates: [] } };
    },
    deliver: async (msg) => {
      if (deliverFails) throw new Error("smtp down");
      sent.push(msg);
    },
    now: () => clock,
    newId: () => `FP${++n}`,
  });
  return { ...f, svc, sent, advance: (ms) => (clock = new Date(clock.getTime() + ms)) };
}

test("create: names are checked and must be unique per owner", async () => {
  const { svc } = setup();
  await assert.rejects(svc.create("OWNER", { name: " " }), /2 to 60 characters/);
  const p = await svc.create("OWNER", { name: "  Sharma   family " });
  assert.deepEqual(p, { id: "FP1", name: "Sharma family", includeSelf: true });
  await assert.rejects(svc.create("OWNER", { name: "sharma FAMILY" }), /already have/);
  await svc.create("OTHER", { name: "Sharma family" }); // another owner may reuse it
});

test("nobody can act on someone else's family portfolio", async () => {
  const { svc } = setup();
  const p = await svc.create("OWNER", { name: "Family" });
  for (const call of [
    () => svc.update("OTHER", p.id, { name: "Mine now" }),
    () => svc.remove("OTHER", p.id),
    () => svc.invite("OTHER", p.id, { email: "member@example.com", pan: "BBBBB2222B" }),
    () => svc.details("OTHER", p.id),
    () => svc.removeMember("OTHER", p.id, "MEMBER"),
  ]) {
    await assert.rejects(call(), (e) => e.status === 404);
  }
});

test("invite: the code goes only to the member's registered email and is never returned or stored in clear", async () => {
  const { svc, sent, db } = setup();
  const p = await svc.create("OWNER", { name: "Family" });
  const r = await svc.invite("OWNER", p.id, { email: " Member@Example.com ", pan: "bbbbb2222b" });

  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, "member@example.com");
  assert.match(sent[0].code, /^\d{6}$/);
  assert.equal(JSON.stringify(r).includes(sent[0].code), false, "the owner never sees the code");
  assert.equal(r.sentTo, "me••••@example.com");
  const inv = db.invites[0];
  assert.notEqual(inv.code_hash, sent[0].code);
  assert.equal(inv.code_hash, hashCode(inv.code_salt, sent[0].code));
});

test("invite: refuses bad input, no match, staff accounts, yourself and existing members", async () => {
  const { svc } = setup();
  const p = await svc.create("OWNER", { name: "Family" });
  await assert.rejects(svc.invite("OWNER", p.id, { email: "nope", pan: "BBBBB2222B" }), /email/);
  await assert.rejects(svc.invite("OWNER", p.id, { email: "member@example.com", pan: "123" }), /PAN/);
  await assert.rejects(svc.invite("OWNER", p.id, { email: "member@example.com", pan: "CCCCC3333C" }), /No customer account/);
  await assert.rejects(svc.invite("OWNER", p.id, { email: "staff@example.com", pan: "DDDDD4444D" }), /No customer account/);
  await assert.rejects(svc.invite("OWNER", p.id, { email: "owner@example.com", pan: "AAAAA1111A" }), /your own account/);
});

test("verify: the right code adds the member; wrong codes count down and lock", async () => {
  const { svc, sent, db } = setup();
  const p = await svc.create("OWNER", { name: "Family" });
  const r = await svc.invite("OWNER", p.id, { email: "member@example.com", pan: "BBBBB2222B" });
  const wrong = sent[0].code === "111111" ? "222222" : "111111";

  await assert.rejects(svc.verify("OWNER", p.id, { inviteId: r.inviteId, code: wrong }), /4 tries left/);
  for (let i = 0; i < 3; i++) await assert.rejects(svc.verify("OWNER", p.id, { inviteId: r.inviteId, code: wrong }), /tries left/);
  await assert.rejects(svc.verify("OWNER", p.id, { inviteId: r.inviteId, code: wrong }), /Too many wrong codes/);
  // Locked: even the right code no longer works.
  await assert.rejects(svc.verify("OWNER", p.id, { inviteId: r.inviteId, code: sent[0].code }), /no longer active/);
  assert.equal(db.members.length, 0);

  const r2 = await svc.invite("OWNER", p.id, { email: "member@example.com", pan: "BBBBB2222B" });
  const ok = await svc.verify("OWNER", p.id, { inviteId: r2.inviteId, code: sent[1].code });
  assert.deepEqual(ok, { added: true, account: "MEMBER" });
  await assert.rejects(svc.invite("OWNER", p.id, { email: "member@example.com", pan: "BBBBB2222B" }), /already in the portfolio/);
});

test("verify: expired codes are refused; an invite can't be used on another portfolio", async () => {
  const { svc, sent, advance } = setup();
  const a = await svc.create("OWNER", { name: "First" });
  const b = await svc.create("OWNER", { name: "Second" });
  const r = await svc.invite("OWNER", a.id, { email: "member@example.com", pan: "BBBBB2222B" });
  await assert.rejects(svc.verify("OWNER", b.id, { inviteId: r.inviteId, code: sent[0].code }), /no longer active/);
  advance(11 * 60 * 1000);
  await assert.rejects(svc.verify("OWNER", a.id, { inviteId: r.inviteId, code: sent[0].code }), /expired/);
});

test("invite: if the code can't be sent the invite is cancelled; invites are rate limited", async () => {
  const failing = setup({ deliverFails: true });
  const p = await failing.svc.create("OWNER", { name: "Family" });
  await assert.rejects(failing.svc.invite("OWNER", p.id, { email: "member@example.com", pan: "BBBBB2222B" }), (e) => e.status === 502);
  assert.equal(failing.db.invites[0].status, "cancelled");

  const { svc } = setup();
  const q = await svc.create("OWNER", { name: "Family" });
  for (let i = 0; i < 5; i++) await svc.invite("OWNER", q.id, { email: "member@example.com", pan: "BBBBB2222B" });
  await assert.rejects(svc.invite("OWNER", q.id, { email: "member@example.com", pan: "BBBBB2222B" }), (e) => e.status === 429);
});

test("a member sees portfolios that include them and can leave; the owner can remove members", async () => {
  const { svc, sent } = setup();
  const p = await svc.create("OWNER", { name: "Family" });
  const r = await svc.invite("OWNER", p.id, { email: "member@example.com", pan: "BBBBB2222B" });
  await svc.verify("OWNER", p.id, { inviteId: r.inviteId, code: sent[0].code });

  const seen = await svc.list("MEMBER");
  assert.deepEqual(seen.sharedWithMe, [{ id: p.id, name: "Family", ownerName: "Owner Person" }]);
  await svc.leave("MEMBER", p.id);
  assert.deepEqual((await svc.list("MEMBER")).sharedWithMe, []);
  await assert.rejects(svc.leave("MEMBER", p.id), /aren't in/);
  await assert.rejects(svc.removeMember("OWNER", p.id, "MEMBER"), /isn't a member/);
});

test("details: holdings are combined by symbol across the owner (if included) and members", async () => {
  const h = (items) => ({
    items,
    totals: { count: items.length, invested: items.reduce((a, i) => a + i.invested, 0), value: null, pnl: null, priceDates: ["2026-12-18"] },
  });
  const { svc, sent } = setup({
    holdings: {
      OWNER: h([{ symbol: "TCS", quantity: 2, invested: 5000, close: 2540, closeDate: "2026-12-18", value: 5080 }]),
      MEMBER: h([
        { symbol: "TCS", quantity: 1, invested: 2600, close: 2540, closeDate: "2026-12-18", value: 2540 },
        { symbol: "NOPRICE", quantity: 5, invested: 500, close: null, closeDate: null, value: null },
      ]),
    },
  });
  const p = await svc.create("OWNER", { name: "Family" });
  const r = await svc.invite("OWNER", p.id, { email: "member@example.com", pan: "BBBBB2222B" });
  await svc.verify("OWNER", p.id, { inviteId: r.inviteId, code: sent[0].code });

  const d = await svc.details("OWNER", p.id);
  const tcs = d.holdings.find((i) => i.symbol === "TCS");
  assert.deepEqual([tcs.quantity, tcs.invested, tcs.value, tcs.pnl, tcs.holders], [3, 7600, 7620, 20, 2]);
  assert.equal(d.holdings.find((i) => i.symbol === "NOPRICE").value, null);
  assert.deepEqual([d.totals.accounts, d.totals.invested, d.totals.value, d.totals.pnl, d.totals.unpriced], [2, 8100, 7620, 20, 1]);

  await svc.update("OWNER", p.id, { includeSelf: false });
  const d2 = await svc.details("OWNER", p.id);
  assert.deepEqual(d2.members.map((m) => m.account), ["MEMBER"]);
});

test("deleting a portfolio removes its members and cancels pending invites", async () => {
  const { svc, db } = setup();
  const p = await svc.create("OWNER", { name: "Family" });
  await svc.invite("OWNER", p.id, { email: "member@example.com", pan: "BBBBB2222B" });
  await svc.remove("OWNER", p.id);
  assert.equal(db.invites[0].status, "cancelled");
  assert.deepEqual((await svc.list("OWNER")).portfolios, []);
  await assert.rejects(svc.details("OWNER", p.id), (e) => e.status === 404);
});
