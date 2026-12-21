const { conn } = require("../../connection/index");


const queryAsync = (sql) => {
    return new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if (err) {
                resolve(false);
            } else {
                resolve(JSON.parse(JSON.stringify(result)));
            }
        });
    });
};

module.exports = queryAsync;
