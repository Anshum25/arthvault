const crypto = require("crypto");

// Guards machine-only endpoints (cron triggers, trade file upload).
// Callers send the key in the "x-ops-key" header. If OPS_API_KEY is not set,
// the endpoints stay closed.
function OpsKeyAuth(req, res, next) {
    const expected = process.env.OPS_API_KEY || "";
    const given = String(req.get("x-ops-key") || "");
    if (!expected) {
        return res.status(403).json({ error: true, message: "Disabled: OPS_API_KEY is not configured" });
    }
    const a = Buffer.from(given);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return res.status(401).json({ error: true, message: "Unauthorized" });
    }
    next();
}

module.exports = OpsKeyAuth;
