const { conn } = require("../connection/index");

const ExecuteQuery = (query, params) => {
  return new Promise((resolve, reject) => {
    conn.query(query, params, (err, result) => {
      if (err) {
        console.error("ExecuteQuery failed:", err.code || err.name)
        reject(err.message);
      }
      else {
        resolve(JSON.parse(JSON.stringify(result)));
      }
    });
  });
}

module.exports = { ExecuteQuery };
