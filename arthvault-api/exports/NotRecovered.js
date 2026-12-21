// Support for "gap mode": functions whose code was lost in recovery are
// replaced by stubs that call notRecovered("Name"). When that happens during
// an API request, the client immediately gets a clear 501 response instead
// of a hang or a crash. Rebuilding a feature = replacing its stub.

const { AsyncLocalStorage } = require("async_hooks");

const requestStore = new AsyncLocalStorage();

class NotRecoveredError extends Error {
    constructor(feature) {
        super(`${feature} is not available yet (its code was lost and has not been rebuilt)`);
        this.name = "NotRecoveredError";
        this.feature = feature;
        this.status = 501;
    }
}

function body(feature) {
    return {
        error: true,
        notRecovered: true,
        feature,
        message: `${feature} is not available yet (its code was lost and has not been rebuilt)`,
    };
}

function sendNotRecovered(res, feature) {
    if (res && !res.headersSent) {
        res.status(501).json(body(feature));
    }
}

// Throws, and answers the current request with 501 if nothing has answered it yet.
function notRecovered(feature) {
    const ctx = requestStore.getStore();
    if (ctx) sendNotRecovered(ctx.res, feature);
    console.warn(`[not recovered] ${feature}`);
    throw new NotRecoveredError(feature);
}

// Express middleware: remembers the response object for this request.
function requestContext(req, res, next) {
    requestStore.run({ req, res }, next);
}

// Express error handler: turns stray errors into JSON responses.
function errorHandler(err, req, res, next) {
    if (res.headersSent) return;
    if (err instanceof NotRecoveredError) return res.status(501).json(body(err.feature));
    // Client errors from body parsing etc. (bad JSON = 400, too large = 413).
    const status = err && (err.status || err.statusCode);
    if (err && err.expose && status >= 400 && status < 500) {
        return res.status(status).json({ error: true, message: status === 413 ? "Request too large" : "Invalid request" });
    }
    // Log without enumerable props such as err.body (may hold request data).
    console.error("[error]", req.method, req.path, err && (err.stack || err.name || err));
    res.status(500).json({ error: true, message: "Internal server error" });
}

module.exports = { NotRecoveredError, notRecovered, sendNotRecovered, requestContext, errorHandler };
