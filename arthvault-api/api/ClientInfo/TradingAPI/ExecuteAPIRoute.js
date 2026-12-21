const sqlEsc = require("../../../exports/SqlEscape");
const { notRecovered } = require("../../../exports/NotRecovered");
const axios = require("axios");
const { conn } = require("../../../connection/index");

// Per-account "token generation in progress" flags, keyed by account_code.
let TOKEN_FLAG = {};

async function ExecuteAPIRoute(account_code, api_config = {}, retry = true) { notRecovered("ExecuteAPIRoute"); }

async function Execute(options) {
  return new Promise((resolve, reject) => {
    axios
      .request(options)
      .then(function (response) {
        const { status, data } = response;
        resolve({ status, data });
      })
      .catch(function (error) {
        resolve({ status: 401, data: false });
      });
  });
}

async function GenerateAccountToken(account_code) {
  // set token flag
  // console.log("SET TOKEN FLAG");
  TOKEN_FLAG[account_code] = true;
  // console.table(TOKEN_FLAG);
  // console.log();

  const token = await GetAccountTokenFromAPI(account_code);

  // console.log("DELETE TOKEN FLAG");
  TOKEN_FLAG[account_code] = false;
  // console.table(TOKEN_FLAG);

  return token;
}

async function GetAccountTokenFromAPI(account_code) { notRecovered("GetAccountTokenFromAPI"); }

async function GetAccountToken(account_code) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT client_token AS token FROM broker_config WHERE account_code=${sqlEsc(account_code)}`;
    conn.query(sql, (err, result) => {
      if (err || result.length === 0) {
        resolve(false);
      } else {
        result = JSON.parse(JSON.stringify(result));
        resolve(result[0]["token"]);
      }
    });
  });
}

async function GetAccountDetails(account_code) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT * FROM broker_config WHERE account_code=${sqlEsc(account_code)} AND broker='CHOICE'`;
    conn.query(sql, (err, result) => {
      if (err || result.length === 0) {
        resolve(false);
      } else {
        result = JSON.parse(JSON.stringify(result));
        resolve(result[0]);
      }
    });
  });
}

async function UpdateToken(account_code, client_id, token) {
  return new Promise((resolve, reject) => {
    const sql = `UPDATE broker_config SET client_token=${sqlEsc(token)} WHERE account_code=${sqlEsc(account_code)} AND client_id=${sqlEsc(client_id)}`;
    console.log(sql);
    conn.query(sql, (err, result) => {
      if (err) {
        resolve(false);
      } else {
        resolve(true);
      }
    });
  });
}

module.exports = { ExecuteAPIRoute };
