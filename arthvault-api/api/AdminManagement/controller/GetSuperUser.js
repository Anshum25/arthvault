const { conn } = require("../../../connection/index");

async function GetSuperUser(req, res) {
    const data = await GetSuperUsersFromDB();
    res.json({
        users: data
    });
}

async function GetSuperUsersFromDB() {
    return new Promise((resolve, reject) => {
        conn.query(`SELECT * FROM swiftfolios_accounts WHERE user_role='SU'`, (err, result) => {
            if (err) {
                resolve([]);
            }
            else {
                resolve(JSON.parse(JSON.stringify(result)));
            }
        })
    });
}

module.exports = GetSuperUser;
