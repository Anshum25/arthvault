const { conn } = require("../../connection/index");

// These endpoints are public, so every value from the request goes into SQL as a
// placeholder (?), never pasted into the query text.

function query(sql, params) {
    return new Promise((resolve, reject) => {
        conn.query(sql, params, (err, result) => {
            if (err) return reject(err);
            resolve(result);
        });
    });
}

function toLimit(value, extra) {
    const n = parseInt(value, 10);
    const base = Number.isFinite(n) && n >= 0 ? n : 0;
    return Math.min(base + extra, 100);
}

function capitalize(value) {
    const s = String(value || "");
    return s.charAt(0).toUpperCase() + s.slice(1);
}

async function sendNews(req, res, next) {
    try {
        res.send(await getNews(conn, req));
    } catch (err) {
        console.error("research_news:", err.message);
        res.status(500).json({ error: true, message: "Could not load research news" });
    }
}

async function sendTrending(req, res, next) {
    try {
        res.send(await getTrending(conn, req));
    } catch (err) {
        console.error("research_trending:", err.message);
        res.status(500).json({ error: true, message: "Could not load trending research" });
    }
}

async function incrementDownload(req, res, next) {
    try {
        await increment(conn, req);
        res.send({ error: false });
    } catch (err) {
        if (err.status === 400) return res.status(400).json({ error: true, message: err.message });
        console.error("increment_download:", err.message);
        res.status(500).json({ error: true, message: "Could not record the download" });
    }
}

async function getNews(conn, req) {
    const { field, len, filter } = req.body || {};
    const limit = toLimit(len, 4);
    if (!filter) {
        return query(
            "SELECT * FROM research_section WHERE classification = ? ORDER BY publishedDate DESC LIMIT ?",
            [capitalize(field), limit]
        );
    }
    return query(
        "SELECT * FROM research_section WHERE relatedStocks LIKE ? ORDER BY publishedDate DESC LIMIT ?",
        [`%${filter}%`, limit]
    );
}

async function getTrending(conn, req) {
    const { len } = req.body || {};
    return query("SELECT * FROM research_section ORDER BY downloads DESC LIMIT ?", [toLimit(len, 5)]);
}

async function increment(conn, req) {
    let { date, field } = req.body || {};
    const d = new Date(date);
    if (isNaN(d.getTime())) {
        const e = new Error("invalid date");
        e.status = 400;
        throw e;
    }
    const formatted = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2) + " " + d.toTimeString().slice(0, 8);
    return query(
        "UPDATE research_section SET downloads = downloads + 1 WHERE classification = ? AND publishedDate = ?",
        [capitalize(field), formatted]
    );
}

module.exports = { sendNews, sendTrending, incrementDownload };
