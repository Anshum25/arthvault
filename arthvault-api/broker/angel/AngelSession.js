"use strict";
const { EventEmitter } = require("node:events");
const { E } = require("../errors");
const { maskClientCode } = require("../config");

/*
 * Angel One session, held in memory only.
 * The owner types their PIN and the current 6-digit TOTP code into the private screen;
 * the server sends them once to loginByPassword and forgets them. No PIN, TOTP seed or
 * token is stored on disk, logged, or sent back to the browser. A server restart, logout
 * or any session error clears the tokens and requires a fresh login.
 */
function createAngelSession({ config, http, now = Date.now }) {
  const events = new EventEmitter();
  let tokens = null; // { jwt, refresh, feed }
  let info = { state: "DISCONNECTED", since: now(), clientCode: null, detail: null };

  function set(state, detail = null) {
    info = { ...info, state, since: now(), detail };
    events.emit("change", status());
  }

  function status() {
    return {
      state: info.state,
      since: new Date(info.since).toISOString(),
      account: info.clientCode ? maskClientCode(info.clientCode) : null,
      detail: info.detail,
    };
  }

  function clear(state, detail) {
    tokens = null;
    set(state, detail);
  }

  async function login({ pin, totp }) {
    const cfg = config();
    if (!cfg.clientCode) throw E.config("ANGEL_SMARTAPI_CLIENT_CODE is not set on the server");
    if (typeof pin !== "string" || !/^\d{4,8}$/.test(pin)) throw E.validation("Enter your Angel One PIN (digits only)");
    if (typeof totp !== "string" || !/^\d{6}$/.test(totp)) throw E.validation("Enter the current 6-digit TOTP code");
    set("CONNECTING");
    let data;
    try {
      data = await http.call("login", { body: { clientcode: cfg.clientCode, password: pin, totp } });
    } catch (err) {
      clear("DISCONNECTED", "Login failed");
      throw err;
    }
    if (!data || !data.jwtToken || !data.feedToken) {
      clear("DISCONNECTED", "Login failed");
      throw E.upstream("Angel One login did not return a session");
    }
    tokens = { jwt: data.jwtToken, refresh: data.refreshToken || null, feed: data.feedToken };
    // Bind the session to the configured owner account before anything uses it.
    try {
      const profile = await http.call("profile", { jwt: tokens.jwt, method: "GET" });
      if (!profile || String(profile.clientcode || "").toUpperCase() !== cfg.clientCode) {
        await logout().catch(() => {});
        throw E.accountMismatch();
      }
      info.clientCode = cfg.clientCode;
    } catch (err) {
      clear("DISCONNECTED", err.code === "ACCOUNT_MISMATCH" ? "Wrong account" : "Profile check failed");
      throw err;
    }
    set("CONNECTED");
    return status();
  }

  async function logout() {
    const cfg = config();
    const jwt = tokens && tokens.jwt;
    clear("DISCONNECTED", "Logged out");
    if (jwt) {
      await http.call("logout", { jwt, body: { clientcode: cfg.clientCode }, allowNullData: true }).catch(() => {});
    }
    return status();
  }

  // Run an authenticated call; any session error clears the session (fail closed).
  async function authed(key, opts = {}) {
    if (!tokens) throw E.sessionRequired();
    try {
      return await http.call(key, { ...opts, jwt: tokens.jwt });
    } catch (err) {
      if (err.code === "SESSION_EXPIRED") clear("EXPIRED", "Session expired; log in again");
      throw err;
    }
  }

  // Confirms right now, with the broker, that the session belongs to the owner account.
  async function verifyOwner() {
    const cfg = config();
    const profile = await authed("profile", { method: "GET" });
    if (!profile || String(profile.clientcode || "").toUpperCase() !== cfg.clientCode) {
      clear("DISCONNECTED", "Wrong account");
      throw E.accountMismatch();
    }
    return { clientCode: cfg.clientCode, masked: maskClientCode(cfg.clientCode) };
  }

  function streamCredentials() {
    const cfg = config();
    if (!tokens) return null;
    return { jwt: tokens.jwt, feedToken: tokens.feed, apiKey: cfg.apiKey, clientCode: cfg.clientCode };
  }

  return {
    login,
    logout,
    authed,
    verifyOwner,
    status,
    streamCredentials,
    isConnected: () => !!tokens,
    markExpired: () => tokens && clear("EXPIRED", "Session expired; log in again"),
    on: (ev, fn) => events.on(ev, fn),
  };
}

module.exports = { createAngelSession };
