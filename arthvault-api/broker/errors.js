"use strict";

// Errors raised by the broker layer. `code` is stable and safe to show; `message` never
// contains credentials, tokens or raw broker payloads.
//
// `definite` matters for orders: true means the broker (or our own validation) answered and
// we know the request was not carried out; false means the outcome is unknown (timeout,
// network failure, unreadable response) and must be reconciled before anything else happens.
class BrokerError extends Error {
  constructor(code, message, { status = 502, definite = true, brokerCode = null } = {}) {
    super(message);
    this.name = "BrokerError";
    this.code = code;
    this.status = status;
    this.definite = definite;
    this.brokerCode = brokerCode;
  }
}

const E = {
  validation: (m) => new BrokerError("VALIDATION", m, { status: 400 }),
  notFound: (m) => new BrokerError("NOT_FOUND", m, { status: 404 }),
  config: (m) => new BrokerError("NOT_CONFIGURED", m, { status: 503 }),
  disabled: (m) => new BrokerError("ORDERS_DISABLED", m, { status: 403 }),
  sessionRequired: () => new BrokerError("SESSION_REQUIRED", "Connect your Angel One session first", { status: 401 }),
  sessionExpired: (brokerCode) =>
    new BrokerError("SESSION_EXPIRED", "Angel One session expired or was rejected. Connect again.", { status: 401, brokerCode }),
  accountMismatch: () =>
    new BrokerError("ACCOUNT_MISMATCH", "The Angel One session is not the configured owner account", { status: 403 }),
  rateLimited: () => new BrokerError("RATE_LIMITED", "Angel One rate limit reached; try again shortly", { status: 429 }),
  blocked: (m) => new BrokerError("BLOCKED", m, { status: 409 }),
  conflict: (m) => new BrokerError("CONFLICT", m, { status: 409 }),
  upstream: (m, brokerCode) => new BrokerError("BROKER_ERROR", m, { status: 502, brokerCode }),
  unknownOutcome: (m) => new BrokerError("UNKNOWN_OUTCOME", m, { status: 504, definite: false }),
};

module.exports = { BrokerError, E };
