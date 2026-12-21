// Family portfolios (rebuilt): group your own account with other customers' accounts to see
// their holdings together.
//
// Consent and access rules:
// - Every action checks that the portfolio belongs to the logged-in account.
// - A member is added only after they enter a one-time code sent to their own registered email
//   (the owner must also know their email and PAN). The code is never returned to the owner: only
//   a salted hash is stored. Codes expire after 10 minutes and lock after 5 wrong tries.
// - Anyone included in someone else's family portfolio can see that and leave it.
// - Holdings are read-only here and valued the same way as the Portfolio page.

const crypto = require("crypto");

const LIMITS = { portfolios: 20, members: 10, invitesPerHour: 5, codeMinutes: 10, codeAttempts: 5 };
const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;
const CUSTOMER_ROLES = ["BRC", "MAC"];

class FamilyError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const hashCode = (salt, code) => crypto.createHash("sha256").update(`${salt}:${code}`).digest("hex");
const sameHash = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
const r2 = (n) => (n === null || n === undefined ? null : Math.round(n * 100) / 100);
const maskEmail = (e) => {
  const [user, domain] = String(e || "").split("@");
  if (!domain) return null;
  return `${user.slice(0, 2)}${"•".repeat(Math.max(1, user.length - 2))}@${domain}`;
};

function checkName(v) {
  const name = String(v === undefined || v === null ? "" : v).trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 60) throw new FamilyError("Give the portfolio a name of 2 to 60 characters");
  return name;
}

// query(sql, params) -> rows; withTransaction(fn(run)); holdingsOf(account) -> dashboard holdings;
// deliver({ to, name, portfolioName, ownerName, code }) sends the code (throws on failure).
function createFamilyService({ query, withTransaction, holdingsOf, deliver, now = () => new Date(), newId = () => `FP${crypto.randomBytes(6).toString("hex").toUpperCase()}` }) {
  async function ownPortfolio(run, owner, id, lock = false) {
    const [p] = await run(
      `SELECT portfolio_id, portfolio_owner, portfolio_name, portfolio_status, include_self FROM family_portfolios
        WHERE portfolio_id = ? AND portfolio_owner = ? AND portfolio_status = 'active' LIMIT 1${lock ? " FOR UPDATE" : ""}`,
      [String(id || ""), owner]
    );
    if (!p) throw new FamilyError("Family portfolio not found", 404);
    return p;
  }

  async function activeMembers(run, portfolioId) {
    return run(
      `SELECT T1.portfolio_customer AS account_code, T2.name FROM customer_family_portfolios T1
         LEFT JOIN swiftfolios_accounts T2 ON T2.account_code = T1.portfolio_customer
        WHERE T1.portfolio_id = ? AND T1.portfolio_customer_status = 'active' ORDER BY T1.id ASC`,
      [portfolioId]
    );
  }

  // --- Listing ----------------------------------------------------------------------------------

  async function list(owner) {
    const portfolios = await query(
      "SELECT portfolio_id, portfolio_name, include_self FROM family_portfolios WHERE portfolio_owner = ? AND portfolio_status = 'active' ORDER BY portfolio_name ASC",
      [owner]
    );
    const mine = [];
    for (const p of portfolios) {
      const members = await activeMembers(query, p.portfolio_id);
      const [pending] = await query(
        "SELECT COUNT(*) AS n FROM family_invites WHERE portfolio_id = ? AND status = 'pending' AND expires_at > ?",
        [p.portfolio_id, now()]
      );
      mine.push({
        id: p.portfolio_id,
        name: p.portfolio_name,
        includeSelf: Boolean(Number(p.include_self)),
        members: members.map((m) => ({ account: m.account_code, name: m.name || null })),
        pendingInvites: Number((pending && pending.n) || 0),
      });
    }
    const shared = await query(
      `SELECT T2.portfolio_id, T2.portfolio_name, T3.name AS owner_name FROM customer_family_portfolios T1
         JOIN family_portfolios T2 ON T2.portfolio_id = T1.portfolio_id AND T2.portfolio_status = 'active'
         LEFT JOIN swiftfolios_accounts T3 ON T3.account_code = T2.portfolio_owner
        WHERE T1.portfolio_customer = ? AND T1.portfolio_customer_status = 'active' AND T2.portfolio_owner <> ?`,
      [owner, owner]
    );
    return {
      portfolios: mine,
      sharedWithMe: shared.map((s) => ({ id: s.portfolio_id, name: s.portfolio_name, ownerName: s.owner_name || null })),
      limits: LIMITS,
    };
  }

  // --- Create, rename, delete -----------------------------------------------------------------

  async function create(owner, body = {}) {
    const name = checkName(body.name);
    const includeSelf = body.includeSelf === undefined ? true : Boolean(body.includeSelf);
    return withTransaction(async (run) => {
      const existing = await run(
        "SELECT portfolio_id, portfolio_name FROM family_portfolios WHERE portfolio_owner = ? AND portfolio_status = 'active' FOR UPDATE",
        [owner]
      );
      if (existing.length >= LIMITS.portfolios) throw new FamilyError(`You can have up to ${LIMITS.portfolios} family portfolios`, 409);
      if (existing.some((p) => String(p.portfolio_name).toLowerCase() === name.toLowerCase())) {
        throw new FamilyError("You already have a family portfolio with this name", 409);
      }
      const id = newId();
      await run(
        "INSERT INTO family_portfolios (portfolio_id, portfolio_owner, portfolio_name, portfolio_status, include_self) VALUES (?, ?, ?, 'active', ?)",
        [id, owner, name, includeSelf ? 1 : 0]
      );
      return { id, name, includeSelf };
    });
  }

  async function update(owner, id, body = {}) {
    return withTransaction(async (run) => {
      const p = await ownPortfolio(run, owner, id, true);
      const name = body.name === undefined ? p.portfolio_name : checkName(body.name);
      const includeSelf = body.includeSelf === undefined ? Boolean(Number(p.include_self)) : Boolean(body.includeSelf);
      if (name.toLowerCase() !== String(p.portfolio_name).toLowerCase()) {
        const [clash] = await run(
          "SELECT portfolio_id FROM family_portfolios WHERE portfolio_owner = ? AND portfolio_status = 'active' AND LOWER(portfolio_name) = LOWER(?) AND portfolio_id <> ?",
          [owner, name, p.portfolio_id]
        );
        if (clash) throw new FamilyError("You already have a family portfolio with this name", 409);
      }
      await run("UPDATE family_portfolios SET portfolio_name = ?, include_self = ? WHERE portfolio_id = ? AND portfolio_owner = ?", [
        name,
        includeSelf ? 1 : 0,
        p.portfolio_id,
        owner,
      ]);
      return { id: p.portfolio_id, name, includeSelf };
    });
  }

  async function remove(owner, id) {
    return withTransaction(async (run) => {
      const p = await ownPortfolio(run, owner, id, true);
      await run("UPDATE family_portfolios SET portfolio_status = 'deleted' WHERE portfolio_id = ? AND portfolio_owner = ?", [p.portfolio_id, owner]);
      await run("UPDATE customer_family_portfolios SET portfolio_customer_status = 'removed' WHERE portfolio_id = ? AND portfolio_customer_status = 'active'", [p.portfolio_id]);
      await run("UPDATE family_invites SET status = 'cancelled' WHERE portfolio_id = ? AND status = 'pending'", [p.portfolio_id]);
      return { id: p.portfolio_id, deleted: true };
    });
  }

  // --- Members ----------------------------------------------------------------------------------

  async function invite(owner, id, body = {}) {
    const email = String(body.email || "").trim().toLowerCase();
    const pan = String(body.pan || "").trim().toUpperCase();
    if (!EMAIL_RE.test(email)) throw new FamilyError("Enter the member's email address");
    if (!PAN_RE.test(pan)) throw new FamilyError("Enter the member's PAN (for example ABCDE1234F)");

    const created = await withTransaction(async (run) => {
      const p = await ownPortfolio(run, owner, id, true);
      const [recent] = await run("SELECT COUNT(*) AS n FROM family_invites WHERE owner_code = ? AND created_at > ?", [
        owner,
        new Date(now().getTime() - 60 * 60 * 1000),
      ]);
      if (Number((recent && recent.n) || 0) >= LIMITS.invitesPerHour) throw new FamilyError("Too many invites in the last hour. Try again later.", 429);

      const [member] = await run(
        "SELECT account_code, name, email FROM swiftfolios_accounts WHERE LOWER(email) = ? AND UPPER(pan) = ? AND user_role IN (?) LIMIT 1",
        [email, pan, CUSTOMER_ROLES]
      );
      if (!member) throw new FamilyError("No customer account matches that email and PAN", 404);
      if (member.account_code === owner) throw new FamilyError("That's your own account. Use “Include my account” instead.", 409);

      const members = await activeMembers(run, p.portfolio_id);
      if (members.some((m) => m.account_code === member.account_code)) throw new FamilyError("This customer is already in the portfolio", 409);
      if (members.length >= LIMITS.members) throw new FamilyError(`A family portfolio can have up to ${LIMITS.members} members`, 409);

      // One live code per member and portfolio.
      await run("UPDATE family_invites SET status = 'cancelled' WHERE portfolio_id = ? AND member_account = ? AND status = 'pending'", [
        p.portfolio_id,
        member.account_code,
      ]);
      const code = String(crypto.randomInt(100000, 1000000));
      const salt = crypto.randomBytes(16).toString("hex");
      const at = now();
      const result = await run(
        `INSERT INTO family_invites (portfolio_id, owner_code, member_account, code_salt, code_hash, expires_at, attempts, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 0, 'pending', ?)`,
        [p.portfolio_id, owner, member.account_code, salt, hashCode(salt, code), new Date(at.getTime() + LIMITS.codeMinutes * 60 * 1000), at]
      );
      const [ownerRow] = await run("SELECT name FROM swiftfolios_accounts WHERE account_code = ? LIMIT 1", [owner]);
      return { inviteId: result.insertId, code, member, portfolioName: p.portfolio_name, ownerName: (ownerRow && ownerRow.name) || null };
    });

    try {
      await deliver({ to: created.member.email, name: created.member.name, portfolioName: created.portfolioName, ownerName: created.ownerName, code: created.code });
    } catch (err) {
      await query("UPDATE family_invites SET status = 'cancelled' WHERE id = ?", [created.inviteId]);
      throw new FamilyError("Couldn't send the code to the member. Try again later.", 502);
    }
    return {
      inviteId: created.inviteId,
      memberName: created.member.name || null,
      sentTo: maskEmail(created.member.email),
      expiresInMinutes: LIMITS.codeMinutes,
    };
  }

  async function verify(owner, id, body = {}) {
    const code = String(body.code || "").trim();
    const inviteId = String(body.inviteId || "");
    if (!/^\d{6}$/.test(code)) throw new FamilyError("Enter the 6-digit code the member received");
    if (!/^\d+$/.test(inviteId)) throw new FamilyError("Missing invite");

    const outcome = await withTransaction(async (run) => {
      const p = await ownPortfolio(run, owner, id, true);
      const [inv] = await run(
        "SELECT id, member_account, code_salt, code_hash, expires_at, attempts, status FROM family_invites WHERE id = ? AND portfolio_id = ? AND owner_code = ? FOR UPDATE",
        [inviteId, p.portfolio_id, owner]
      );
      if (!inv || inv.status !== "pending") return { error: new FamilyError("This invite is no longer active. Send a new code.", 410) };
      if (new Date(inv.expires_at) <= now()) {
        await run("UPDATE family_invites SET status = 'expired' WHERE id = ?", [inv.id]);
        return { error: new FamilyError("The code has expired. Send a new one.", 410) };
      }
      if (!sameHash(hashCode(inv.code_salt, code), inv.code_hash)) {
        const attempts = Number(inv.attempts) + 1;
        const locked = attempts >= LIMITS.codeAttempts;
        await run("UPDATE family_invites SET attempts = ?, status = ? WHERE id = ?", [attempts, locked ? "locked" : "pending", inv.id]);
        // Commit the attempt count, then report the failure.
        return {
          error: locked
            ? new FamilyError("Too many wrong codes. Send a new one.", 429)
            : new FamilyError(`That code isn't right. ${LIMITS.codeAttempts - attempts} tries left.`, 400),
        };
      }

      const members = await activeMembers(run, p.portfolio_id);
      if (members.some((m) => m.account_code === inv.member_account)) {
        await run("UPDATE family_invites SET status = 'accepted' WHERE id = ?", [inv.id]);
        return { result: { added: false, alreadyMember: true } };
      }
      if (members.length >= LIMITS.members) return { error: new FamilyError(`A family portfolio can have up to ${LIMITS.members} members`, 409) };
      await run("INSERT INTO customer_family_portfolios (portfolio_id, portfolio_customer, portfolio_customer_status) VALUES (?, ?, 'active')", [
        p.portfolio_id,
        inv.member_account,
      ]);
      await run("UPDATE family_invites SET status = 'accepted' WHERE id = ?", [inv.id]);
      return { result: { added: true, account: inv.member_account } };
    });
    if (outcome.error) throw outcome.error;
    return outcome.result;
  }

  async function removeMember(owner, id, account) {
    return withTransaction(async (run) => {
      const p = await ownPortfolio(run, owner, id, true);
      const r = await run(
        "UPDATE customer_family_portfolios SET portfolio_customer_status = 'removed' WHERE portfolio_id = ? AND portfolio_customer = ? AND portfolio_customer_status = 'active'",
        [p.portfolio_id, String(account || "")]
      );
      if (!r || !r.affectedRows) throw new FamilyError("That account isn't a member of this portfolio", 404);
      return { removed: true };
    });
  }

  // A member leaves someone else's family portfolio.
  async function leave(member, id) {
    const r = await query(
      "UPDATE customer_family_portfolios SET portfolio_customer_status = 'left' WHERE portfolio_id = ? AND portfolio_customer = ? AND portfolio_customer_status = 'active'",
      [String(id || ""), member]
    );
    if (!r || !r.affectedRows) throw new FamilyError("You aren't in that family portfolio", 404);
    return { left: true };
  }

  // --- Combined holdings ------------------------------------------------------------------------

  async function details(owner, id) {
    const p = await ownPortfolio(query, owner, id);
    const members = await activeMembers(query, p.portfolio_id);
    const accounts = [];
    if (Number(p.include_self)) {
      const [me] = await query("SELECT name FROM swiftfolios_accounts WHERE account_code = ? LIMIT 1", [owner]);
      accounts.push({ account: owner, name: (me && me.name) || null, self: true });
    }
    for (const m of members) accounts.push({ account: m.account_code, name: m.name || null, self: false });

    const perMember = [];
    const bySymbol = new Map();
    const dates = new Set();
    for (const a of accounts) {
      let h;
      try {
        h = await holdingsOf(a.account);
      } catch (err) {
        perMember.push({ ...a, ok: false });
        continue;
      }
      perMember.push({ ...a, ok: true, totals: h.totals });
      for (const d of h.totals.priceDates || []) dates.add(d);
      for (const i of h.items) {
        const s = bySymbol.get(i.symbol) || { symbol: i.symbol, quantity: 0, invested: 0, value: 0, priced: i.value !== null, close: i.close, closeDate: i.closeDate, holders: 0 };
        s.quantity += i.quantity || 0;
        s.invested += i.invested || 0;
        if (i.value !== null) s.value += i.value;
        s.priced = s.priced && i.value !== null;
        s.holders += 1;
        bySymbol.set(i.symbol, s);
      }
    }

    const items = [...bySymbol.values()].map((s) => ({
      symbol: s.symbol,
      quantity: s.quantity,
      invested: r2(s.invested),
      close: s.priced ? s.close : null,
      closeDate: s.priced ? s.closeDate : null,
      value: s.priced ? r2(s.value) : null,
      pnl: s.priced ? r2(s.value - s.invested) : null,
      holders: s.holders,
    }));
    items.sort((a, b) => (b.value ?? b.invested) - (a.value ?? a.invested));
    const priced = items.filter((i) => i.value !== null);
    const value = priced.length ? r2(priced.reduce((a, i) => a + i.value, 0)) : null;
    const pricedCost = priced.reduce((a, i) => a + i.invested, 0);
    const loaded = perMember.filter((m) => m.ok);

    return {
      id: p.portfolio_id,
      name: p.portfolio_name,
      includeSelf: Boolean(Number(p.include_self)),
      members: perMember.map((m) => ({
        account: m.account,
        name: m.name,
        self: m.self,
        ok: m.ok,
        invested: m.ok ? m.totals.invested : null,
        value: m.ok ? m.totals.value : null,
        pnl: m.ok ? m.totals.pnl : null,
        holdings: m.ok ? m.totals.count : null,
      })),
      holdings: items,
      totals: {
        accounts: accounts.length,
        loaded: loaded.length,
        invested: r2(items.reduce((a, i) => a + i.invested, 0)),
        value,
        pnl: value !== null ? r2(value - pricedCost) : null,
        priced: priced.length,
        unpriced: items.length - priced.length,
        priceDates: [...dates].sort(),
      },
    };
  }

  return { list, create, update, remove, invite, verify, removeMember, leave, details };
}

module.exports = { createFamilyService, FamilyError, LIMITS, hashCode };
