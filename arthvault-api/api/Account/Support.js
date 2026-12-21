// Support tickets (rebuilt Raise Ticket page): a customer opens a ticket on a topic, writes back and
// forth with support, attaches screenshots or PDFs, and closes it when done.
//
// Access and safety rules:
// - Every read and write is limited to tickets owned by the logged-in account; anything else is
//   "not found", so ticket IDs can't be probed.
// - Attachments are accepted only when their content is a real PNG, JPEG or PDF (the file name and
//   the browser's type are not trusted). They are saved under random names outside the web root and
//   only ever served back to the ticket's owner.
// - Support staff appear only as "Support": their account codes are never returned.
// - Replying to a closed ticket reopens it.

const crypto = require("crypto");

const LIMITS = {
  subjectMin: 5,
  subjectMax: 120,
  bodyMin: 10,
  bodyMax: 4000,
  filesPerMessage: 3,
  fileBytes: 5 * 1024 * 1024,
  openTickets: 10,
  ticketsPerDay: 10,
  messagesPerTicket: 100,
};
const STATUS = { OPEN: "Open", ANSWERED: "Answered", CLOSED: "Closed" };

class SupportError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

// Identify a file by its first bytes.
function sniff(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 8) return null;
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { mime: "image/png", ext: "png" };
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { mime: "image/jpeg", ext: "jpg" };
  if (buf.subarray(0, 5).toString("latin1") === "%PDF-") return { mime: "application/pdf", ext: "pdf" };
  return null;
}

// Drop control characters (keeping new lines and tabs) and normalise line endings.
const clean = (v) =>
  String(v === undefined || v === null ? "" : v)
    .replace(/\r\n?/g, "\n")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim();

function checkSubject(v) {
  const s = clean(v).replace(/\s+/g, " ");
  if (s.length < LIMITS.subjectMin || s.length > LIMITS.subjectMax)
    throw new SupportError(`Write a subject of ${LIMITS.subjectMin} to ${LIMITS.subjectMax} characters`);
  return s;
}

function checkBody(v) {
  const s = clean(v).replace(/\n{4,}/g, "\n\n\n");
  if (s.length < LIMITS.bodyMin) throw new SupportError(`Write at least ${LIMITS.bodyMin} characters`);
  if (s.length > LIMITS.bodyMax) throw new SupportError(`Keep the message under ${LIMITS.bodyMax} characters`);
  return s;
}

function displayName(v) {
  const base = String(v || "").split(/[\\/]/).pop();
  // eslint-disable-next-line no-control-regex
  const s = base.replace(/[\u0000-\u001f\u007f"<>|:*?]/g, "").trim().slice(-200);
  return s || "attachment";
}

// uploads: [{ buffer, originalname, size }] (multer memory storage)
function checkFiles(uploads) {
  const list = Array.isArray(uploads) ? uploads : [];
  if (list.length > LIMITS.filesPerMessage) throw new SupportError(`Attach at most ${LIMITS.filesPerMessage} files`);
  return list.map((f) => {
    const name = displayName(f && f.originalname);
    const size = f && Buffer.isBuffer(f.buffer) ? f.buffer.length : 0;
    if (!size) throw new SupportError(`${name} is empty`);
    if (size > LIMITS.fileBytes) throw new SupportError(`${name} is larger than 5 MB`);
    const kind = sniff(f.buffer);
    if (!kind) throw new SupportError(`${name} isn't a PNG, JPEG or PDF file`);
    return { buffer: f.buffer, name, size, ...kind };
  });
}

// query(sql, params) -> rows; withTransaction(fn(run)).
// files: { save(buffer, ext) -> storedName, remove(storedName), path(storedName) -> absolute path }
function createSupportService({
  query,
  withTransaction,
  files,
  now = () => new Date(),
  newId = () => `TK${crypto.randomBytes(5).toString("hex").toUpperCase()}`,
}) {
  async function owned(run, account, id, lock = false) {
    const [t] = await run(
      `SELECT ticket_id, topic, subject, status, created_at, updated_at FROM tickets
        WHERE ticket_id = ? AND account_code = ? LIMIT 1${lock ? " FOR UPDATE" : ""}`,
      [String(id || ""), account]
    );
    if (!t) throw new SupportError("Ticket not found", 404);
    return t;
  }

  async function topics() {
    const rows = await query("SELECT topic FROM ticket_questions WHERE topic IS NOT NULL ORDER BY id ASC", []);
    return rows.map((r) => r.topic);
  }

  // Saves the files first, then runs fn(run, stored); removes the files again if fn fails.
  async function withFiles(prepared, fn) {
    const stored = [];
    try {
      for (const f of prepared) stored.push({ ...f, stored: await files.save(f.buffer, f.ext) });
      return await withTransaction((run) => fn(run, stored));
    } catch (err) {
      await Promise.all(stored.map((f) => Promise.resolve(files.remove(f.stored)).catch(() => {})));
      throw err;
    }
  }

  async function addMessage(run, ticketId, account, body, stored, at) {
    const res = await run(
      "INSERT INTO ticket_messages (ticket_id, author, account_code, body, created_at) VALUES (?, 'customer', ?, ?, ?)",
      [ticketId, account, body, at]
    );
    for (const f of stored) {
      await run(
        `INSERT INTO ticket_attachments (ticket_id, message_id, stored_name, original_name, mime, size_bytes, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [ticketId, res.insertId, f.stored, f.name, f.mime, f.size, at]
      );
    }
  }

  // --- Reading ----------------------------------------------------------------------------------

  async function list(account) {
    const [rows, topicList] = await Promise.all([
      query(
        `SELECT T.ticket_id, T.topic, T.subject, T.status, T.created_at, T.updated_at,
                (SELECT COUNT(*) FROM ticket_messages M WHERE M.ticket_id = T.ticket_id) AS messages
           FROM tickets T WHERE T.account_code = ? ORDER BY T.updated_at DESC LIMIT 200`,
        [account]
      ),
      topics(),
    ]);
    const tickets = rows.map((t) => ({
      id: t.ticket_id,
      topic: t.topic,
      subject: t.subject,
      status: t.status || STATUS.OPEN,
      createdAt: t.created_at,
      updatedAt: t.updated_at,
      messages: Number(t.messages) || 0,
    }));
    const counts = { all: tickets.length, open: 0, answered: 0, closed: 0 };
    tickets.forEach((t) => {
      const k = String(t.status).toLowerCase();
      if (k in counts) counts[k] += 1;
    });
    return { tickets, counts, topics: topicList, limits: { filesPerMessage: LIMITS.filesPerMessage, fileMb: LIMITS.fileBytes / 1024 / 1024, bodyMax: LIMITS.bodyMax, subjectMax: LIMITS.subjectMax } };
  }

  async function get(account, id) {
    const t = await owned(query, account, id);
    const [messages, attachments] = await Promise.all([
      query("SELECT id, author, body, created_at FROM ticket_messages WHERE ticket_id = ? ORDER BY id ASC", [t.ticket_id]),
      query("SELECT id, message_id, original_name, mime, size_bytes FROM ticket_attachments WHERE ticket_id = ? ORDER BY id ASC", [t.ticket_id]),
    ]);
    return {
      id: t.ticket_id,
      topic: t.topic,
      subject: t.subject,
      status: t.status || STATUS.OPEN,
      createdAt: t.created_at,
      updatedAt: t.updated_at,
      canReply: messages.length < LIMITS.messagesPerTicket,
      messages: messages.map((m) => ({
        id: m.id,
        from: m.author === "customer" ? "you" : "support",
        body: m.body,
        at: m.created_at,
        files: attachments
          .filter((a) => String(a.message_id) === String(m.id))
          .map((a) => ({ id: a.id, name: a.original_name, mime: a.mime, size: Number(a.size_bytes) })),
      })),
    };
  }

  async function attachment(account, ticketId, fileId) {
    const [a] = await query(
      `SELECT A.stored_name, A.original_name, A.mime FROM ticket_attachments A
         JOIN tickets T ON T.ticket_id = A.ticket_id
        WHERE A.id = ? AND A.ticket_id = ? AND T.account_code = ? LIMIT 1`,
      [Number(fileId) || 0, String(ticketId || ""), account]
    );
    if (!a) throw new SupportError("File not found", 404);
    return { path: files.path(a.stored_name), name: a.original_name, mime: a.mime };
  }

  // --- Writing ----------------------------------------------------------------------------------

  async function create(account, body, uploads) {
    const b = body || {};
    const topic = clean(b.topic);
    const subject = checkSubject(b.subject);
    const message = checkBody(b.message);
    const prepared = checkFiles(uploads);
    if (!(await topics()).includes(topic)) throw new SupportError("Choose a topic from the list");

    const [{ n: open }] = await query("SELECT COUNT(*) AS n FROM tickets WHERE account_code = ? AND status <> 'Closed'", [account]);
    if (Number(open) >= LIMITS.openTickets)
      throw new SupportError(`You have ${LIMITS.openTickets} open tickets. Close one you no longer need, or reply on an existing ticket.`, 409);
    const [{ n: today }] = await query("SELECT COUNT(*) AS n FROM tickets WHERE account_code = ? AND created_at > ?", [
      account,
      new Date(now().getTime() - 24 * 60 * 60 * 1000),
    ]);
    if (Number(today) >= LIMITS.ticketsPerDay) throw new SupportError("You've opened a lot of tickets today. Please reply on an existing one.", 429);

    const id = newId();
    const at = now();
    await withFiles(prepared, async (run, stored) => {
      await run(
        "INSERT INTO tickets (ticket_id, account_code, topic, subject, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [id, account, topic, subject, STATUS.OPEN, at, at]
      );
      await addMessage(run, id, account, message, stored, at);
    });
    return get(account, id);
  }

  async function reply(account, id, body, uploads) {
    const message = checkBody((body || {}).message);
    const prepared = checkFiles(uploads);
    await owned(query, account, id); // 404 before touching any files
    const at = now();
    await withFiles(prepared, async (run, stored) => {
      const t = await owned(run, account, id, true);
      const [{ n }] = await run("SELECT COUNT(*) AS n FROM ticket_messages WHERE ticket_id = ?", [t.ticket_id]);
      if (Number(n) >= LIMITS.messagesPerTicket) throw new SupportError("This ticket has too many messages. Please open a new one.", 409);
      await addMessage(run, t.ticket_id, account, message, stored, at);
      await run("UPDATE tickets SET status = ?, updated_at = ? WHERE ticket_id = ? AND account_code = ?", [STATUS.OPEN, at, t.ticket_id, account]);
    });
    return get(account, id);
  }

  async function close(account, id) {
    const t = await owned(query, account, id);
    if (t.status !== STATUS.CLOSED) {
      await query("UPDATE tickets SET status = ?, updated_at = ? WHERE ticket_id = ? AND account_code = ?", [STATUS.CLOSED, now(), t.ticket_id, account]);
    }
    return get(account, id);
  }

  return { list, get, attachment, create, reply, close };
}

module.exports = { createSupportService, SupportError, LIMITS, STATUS, sniff };
