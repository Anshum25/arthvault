const mysql = require("mysql");

// Escapes a value for use inside SQL text. String(v) keeps the old text
// exactly as before for normal input (null -> 'null', arrays -> 'a,b'),
// but quotes and backslashes in the value can no longer change the query.
module.exports = function sqlEsc(value) {
  return mysql.escape(String(value));
};
