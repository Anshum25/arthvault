const Pay = require('express').Router();

const { Payin } = require('./controller/PayIn');
const { Payout } = require('./controller/Payout');

// These are public form endpoints (no login). Each request stores a row and sends a
// WhatsApp alert to the ops number, so inputs are validated and requests are limited
// per client address.
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 10;
const hits = new Map();

function limitPerIp(req, res, next) {
    const now = Date.now();
    if (hits.size > 50000) hits.clear();
    const key = req.ip || 'unknown';
    const entry = hits.get(key);
    if (!entry || now - entry.start > WINDOW_MS) {
        hits.set(key, { start: now, count: 1 });
        return next();
    }
    entry.count += 1;
    if (entry.count > MAX_PER_WINDOW) {
        return res.status(429).json({ success: false, message: 'Too many requests. Please try again later.' });
    }
    next();
}

const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
function validate(withUtr) {
    return (req, res, next) => {
        const b = req.body || {};
        const str = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
        const amount = Number(b.amount);
        const ok =
            str(b.pannumber, 10) && PAN_RE.test(b.pannumber.toUpperCase()) &&
            str(b.clientid, 32) &&
            str(b.accountno, 20) && /^[0-9]{6,20}$/.test(b.accountno) &&
            (typeof b.amount === 'string' || typeof b.amount === 'number') && Number.isFinite(amount) && amount > 0 && amount <= 1e10 &&
            (!withUtr || (str(b.utr, 40) && /^[A-Za-z0-9]+$/.test(b.utr)));
        if (!ok) return res.status(400).json({ success: false, message: 'Please check the details you entered' });
        b.pannumber = b.pannumber.toUpperCase();
        next();
    };
}

Pay.post('/pay/payin', limitPerIp, validate(true), Payin);
Pay.post('/pay/payout', limitPerIp, validate(false), Payout);


exports.Pay = Pay;
