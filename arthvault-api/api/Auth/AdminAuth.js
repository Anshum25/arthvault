const jwt = require('jsonwebtoken');
const { ExecuteQuery } = require('../../exports/ExecuteQuery');

// Admin routes: the JWT must be valid AND belong to an account listed in
// swiftfolios_admin_accounts. (A customer token is signed with the same secret, so a
// signature check alone would let any logged-in customer through.)
// Admin screens send their token as ?token=; an admin_token or token cookie is also accepted.

function verifiedId(token) {
    const secret = process.env.JWT_SECRET;
    if (!secret || typeof token !== 'string' || !token || token.length > 2048) return null;
    try {
        const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
        return decoded && (typeof decoded.id === 'string' || typeof decoded.id === 'number') ? String(decoded.id) : null;
    } catch (err) {
        return null;
    }
}

async function isAdmin(account_code) {
    if (!account_code || account_code.length > 64) return false;
    const rows = await ExecuteQuery(
        'SELECT account_code FROM swiftfolios_admin_accounts WHERE account_code = ? LIMIT 1',
        [account_code]
    );
    return Array.isArray(rows) && rows.length > 0;
}

async function AdminAuth(req, res, next) {
    const cookies = req.cookies || {};
    const candidates = [req.query && req.query.token, cookies.admin_token, cookies.token]
        .filter((t, i, all) => typeof t === 'string' && t && all.indexOf(t) === i);

    if (candidates.length === 0) {
        return res.status(401).json({ error: true, message: 'Unauthorized: No token provided' });
    }

    try {
        for (const token of candidates) {
            const id = verifiedId(token);
            if (id && (await isAdmin(id))) {
                req.account_code = id;
                return next();
            }
        }
    } catch (err) {
        console.error('AdminAuth: lookup failed', err && (err.code || err.name));
        return res.status(500).json({ error: true, message: 'Could not verify access' });
    }

    return res.status(401).json({ error: true, message: 'Unauthorized' });
}

module.exports = AdminAuth;
