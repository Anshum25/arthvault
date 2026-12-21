// Disk storage for support ticket attachments. Files get random names (the uploaded name is kept
// only in the database), are readable by the API user only, and live outside the repo and the web
// root: TICKET_FILES_DIR, or arthvault-api/storage/ticket-files (git-ignored).
const crypto = require("crypto");
const fs = require("fs/promises");
const path = require("path");

const NAME_RE = /^[a-f0-9]{32}\.(png|jpg|pdf)$/;

function createTicketFiles(dir = process.env.TICKET_FILES_DIR || path.join(__dirname, "../../storage/ticket-files")) {
  const root = path.resolve(dir);
  const fullPath = (name) => {
    if (!NAME_RE.test(String(name))) throw new Error("bad stored file name");
    return path.join(root, name);
  };
  return {
    async save(buffer, ext) {
      await fs.mkdir(root, { recursive: true, mode: 0o700 });
      const name = `${crypto.randomBytes(16).toString("hex")}.${ext}`;
      await fs.writeFile(fullPath(name), buffer, { flag: "wx", mode: 0o600 });
      return name;
    },
    async remove(name) {
      await fs.unlink(fullPath(name)).catch(() => {});
    },
    path: fullPath,
  };
}

module.exports = { createTicketFiles };
