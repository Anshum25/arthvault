const test = require("node:test");
const assert = require("node:assert/strict");
const { createSupportService, LIMITS, sniff } = require("../api/Account/Support");

const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(32)]);
const JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(32)]);
const PDF = Buffer.from("%PDF-1.7\n% test file\n");
const file = (buffer, originalname = "shot.png") => ({ buffer, originalname, size: buffer.length });

// In-memory stand-in for the tables, answering exactly the statements Support.js issues.
function fakeDb() {
  const db = { topics: ["Orders and trades", "Something else"], tickets: [], messages: [], attachments: [], seq: 0 };
  async function query(sql, p = []) {
    const s = sql.replace(/\s+/g, " ").trim();
    if (/^SELECT topic FROM ticket_questions/.test(s)) return db.topics.map((topic) => ({ topic }));
    if (/^SELECT ticket_id, topic, subject, status, created_at, updated_at FROM tickets WHERE ticket_id = \? AND account_code = \?/.test(s))
      return db.tickets.filter((t) => t.ticket_id === p[0] && t.account_code === p[1]);
    if (/^SELECT T.ticket_id, T.topic/.test(s))
      return db.tickets
        .filter((t) => t.account_code === p[0])
        .map((t) => ({ ...t, messages: db.messages.filter((m) => m.ticket_id === t.ticket_id).length }))
        .reverse();
    if (/^SELECT id, author, body, created_at FROM ticket_messages/.test(s)) return db.messages.filter((m) => m.ticket_id === p[0]);
    if (/^SELECT id, message_id, original_name, mime, size_bytes FROM ticket_attachments/.test(s)) return db.attachments.filter((a) => a.ticket_id === p[0]);
    if (/^SELECT A.stored_name, A.original_name, A.mime FROM ticket_attachments A JOIN tickets T/.test(s))
      return db.attachments.filter(
        (a) => a.id === p[0] && a.ticket_id === p[1] && db.tickets.some((t) => t.ticket_id === a.ticket_id && t.account_code === p[2])
      );
    if (/^SELECT COUNT\(\*\) AS n FROM tickets WHERE account_code = \? AND status <> 'Closed'/.test(s))
      return [{ n: db.tickets.filter((t) => t.account_code === p[0] && t.status !== "Closed").length }];
    if (/^SELECT COUNT\(\*\) AS n FROM tickets WHERE account_code = \? AND created_at > \?/.test(s))
      return [{ n: db.tickets.filter((t) => t.account_code === p[0] && t.created_at > p[1]).length }];
    if (/^SELECT COUNT\(\*\) AS n FROM ticket_messages WHERE ticket_id = \?/.test(s)) return [{ n: db.messages.filter((m) => m.ticket_id === p[0]).length }];
    if (/^INSERT INTO tickets/.test(s)) {
      const [ticket_id, account_code, topic, subject, status, created_at, updated_at] = p;
      db.tickets.push({ ticket_id, account_code, topic, subject, status, created_at, updated_at });
      return { affectedRows: 1 };
    }
    if (/^INSERT INTO ticket_messages/.test(s)) {
      if (db.failNextMessage) {
        db.failNextMessage = false;
        throw new Error("db down");
      }
      const id = ++db.seq;
      db.messages.push({ id, ticket_id: p[0], author: "customer", account_code: p[1], body: p[2], created_at: p[3] });
      return { insertId: id };
    }
    if (/^INSERT INTO ticket_attachments/.test(s)) {
      const [ticket_id, message_id, stored_name, original_name, mime, size_bytes, created_at] = p;
      db.attachments.push({ id: ++db.seq, ticket_id, message_id, stored_name, original_name, mime, size_bytes, created_at });
      return { affectedRows: 1 };
    }
    if (/^UPDATE tickets SET status = \?, updated_at = \? WHERE ticket_id = \? AND account_code = \?/.test(s)) {
      const t = db.tickets.find((x) => x.ticket_id === p[2] && x.account_code === p[3]);
      Object.assign(t, { status: p[0], updated_at: p[1] });
      return { affectedRows: 1 };
    }
    throw new Error(`unexpected SQL: ${s}`);
  }
  // Rolls back the in-memory rows if fn throws, like a real transaction.
  async function withTransaction(fn) {
    const snapshot = JSON.parse(JSON.stringify({ tickets: db.tickets, messages: db.messages, attachments: db.attachments }));
    try {
      return await fn(query);
    } catch (e) {
      Object.assign(db, snapshot);
      throw e;
    }
  }
  return { db, query, withTransaction };
}

function setup() {
  const { db, query, withTransaction } = fakeDb();
  const disk = new Map();
  let n = 0;
  const files = {
    save: async (buffer, ext) => {
      const name = `${String(++n).padStart(32, "0")}.${ext}`;
      disk.set(name, buffer);
      return name;
    },
    remove: async (name) => disk.delete(name),
    path: (name) => `/files/${name}`,
  };
  let clock = new Date("2026-12-21T10:00:00Z").getTime();
  let ids = 0;
  const svc = createSupportService({ query, withTransaction, files, now: () => new Date((clock += 1000)), newId: () => `TK${++ids}` });
  return { svc, db, disk };
}

const good = { topic: "Orders and trades", subject: "Order not showing", message: "My order from this morning is missing." };

async function rejects(p, status, re) {
  await assert.rejects(p, (e) => {
    assert.equal(e.status, status, e.message);
    if (re) assert.match(e.message, re);
    return true;
  });
}

test("opening a ticket stores the first message and lists it for the owner only", async () => {
  const { svc } = setup();
  const t = await svc.create("ME", good, []);
  assert.equal(t.id, "TK1");
  assert.equal(t.status, "Open");
  assert.equal(t.messages.length, 1);
  assert.equal(t.messages[0].from, "you");
  assert.equal(t.messages[0].body, good.message);

  const mine = await svc.list("ME");
  assert.equal(mine.tickets.length, 1);
  assert.deepEqual(mine.counts, { all: 1, open: 1, answered: 0, closed: 0 });
  assert.deepEqual(mine.topics, ["Orders and trades", "Something else"]);
  assert.equal((await svc.list("SOMEONE")).tickets.length, 0);
});

test("checks topic, subject and message", async () => {
  const { svc, db } = setup();
  await rejects(svc.create("ME", { ...good, topic: "Made up" }, []), 400, /topic/);
  await rejects(svc.create("ME", { ...good, subject: "hey" }, []), 400, /subject/);
  await rejects(svc.create("ME", { ...good, message: "help" }, []), 400, /at least/);
  await rejects(svc.create("ME", { ...good, message: "x".repeat(LIMITS.bodyMax + 1) }, []), 400, /under/);
  assert.equal(db.tickets.length, 0);
  // Control characters are dropped, line breaks kept.
  const t = await svc.create("ME", { ...good, message: "Line one\r\nLine\u0007 two here" }, []);
  assert.equal(t.messages[0].body, "Line one\nLine two here");
});

test("someone else's ticket is not found for every action", async () => {
  const { svc } = setup();
  const t = await svc.create("ME", good, [file(PNG)]);
  const fileId = t.messages[0].files[0].id;
  await rejects(svc.get("OTHER", t.id), 404);
  await rejects(svc.reply("OTHER", t.id, { message: "Let me in please" }, []), 404);
  await rejects(svc.close("OTHER", t.id), 404);
  await rejects(svc.attachment("OTHER", t.id, fileId), 404);
  // Right owner, but the file id belongs to another ticket.
  const t2 = await svc.create("ME", good, []);
  await rejects(svc.attachment("ME", t2.id, fileId), 404);
  const f = await svc.attachment("ME", t.id, fileId);
  assert.equal(f.mime, "image/png");
  assert.match(f.path, /^\/files\/0+\d\.png$/);
});

test("files are accepted only when their content is PNG, JPEG or PDF", async () => {
  const { svc, disk } = setup();
  assert.equal(sniff(PNG).mime, "image/png");
  assert.equal(sniff(JPG).mime, "image/jpeg");
  assert.equal(sniff(PDF).mime, "application/pdf");
  assert.equal(sniff(Buffer.from("<script>alert(1)</script>")), null);

  await rejects(svc.create("ME", good, [file(Buffer.from("<html><script>x</script></html>"), "fake.png")]), 400, /isn't a PNG/);
  await rejects(svc.create("ME", good, [file(PNG), file(PNG), file(PNG), file(PNG)]), 400, /at most 3/);
  await rejects(svc.create("ME", good, [file(Buffer.concat([PNG, Buffer.alloc(LIMITS.fileBytes)]))]), 400, /5 MB/);
  assert.equal(disk.size, 0);

  const t = await svc.create("ME", good, [file(JPG, "../../etc/passwd.jpg"), file(PDF, "statement.pdf")]);
  const names = t.messages[0].files.map((f) => f.name);
  assert.deepEqual(names, ["passwd.jpg", "statement.pdf"]);
  assert.deepEqual(t.messages[0].files.map((f) => f.mime), ["image/jpeg", "application/pdf"]);
  assert.equal(disk.size, 2);
  // The extension on disk comes from the content, not the upload's name.
  const pdf = await svc.attachment("ME", t.id, t.messages[0].files[1].id);
  assert.match(pdf.path, /\.pdf$/);
});

test("saved files are removed again when the database write fails", async () => {
  const { svc, db, disk } = setup();
  db.failNextMessage = true;
  await assert.rejects(svc.create("ME", good, [file(PNG)]), /db down/);
  assert.equal(disk.size, 0);
  assert.equal(db.tickets.length, 0);
});

test("replying reopens a closed ticket; support replies show as Support only", async () => {
  const { svc, db } = setup();
  const t = await svc.create("ME", good, []);
  db.messages.push({ id: 99, ticket_id: t.id, author: "support", account_code: "STAFF01", body: "We're checking.", created_at: new Date() });
  db.tickets[0].status = "Answered";

  const seen = await svc.get("ME", t.id);
  assert.equal(seen.status, "Answered");
  assert.equal(seen.messages[1].from, "support");
  assert.ok(!JSON.stringify(seen).includes("STAFF01"));

  const closed = await svc.close("ME", t.id);
  assert.equal(closed.status, "Closed");
  const again = await svc.reply("ME", t.id, { message: "It happened again today." }, [file(PNG)]);
  assert.equal(again.status, "Open");
  assert.equal(again.messages.length, 3);
  assert.equal(again.messages[2].files.length, 1);
});

test("limits open tickets and tickets per day", async () => {
  const { svc } = setup();
  for (let i = 0; i < LIMITS.openTickets; i++) await svc.create("ME", good, []);
  await rejects(svc.create("ME", good, []), 409, /open tickets/);
  // Closing frees a slot, but the daily limit still applies.
  for (const t of (await svc.list("ME")).tickets) await svc.close("ME", t.id);
  await rejects(svc.create("ME", good, []), 429);
});

test("disk store uses random names and refuses anything else", async () => {
  const fs = require("fs");
  const os = require("os");
  const path = require("path");
  const { createTicketFiles } = require("../api/Account/TicketFiles");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ticket-files-"));
  try {
    const store = createTicketFiles(dir);
    const a = await store.save(PNG, "png");
    const b = await store.save(PNG, "png");
    assert.match(a, /^[a-f0-9]{32}\.png$/);
    assert.notEqual(a, b);
    assert.deepEqual(fs.readFileSync(store.path(a)), PNG);
    if (process.platform !== "win32") assert.equal(fs.statSync(store.path(a)).mode & 0o777, 0o600);
    assert.throws(() => store.path("../../.env"), /bad stored file name/);
    assert.throws(() => store.path(`${"a".repeat(32)}.html`), /bad stored file name/);
    await store.remove(a);
    assert.equal(fs.existsSync(path.join(dir, a)), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
