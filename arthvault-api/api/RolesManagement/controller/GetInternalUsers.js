const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection/index");

async function GetInternalUsers(account_code) {
    return new Promise((resolve, reject) => {
        const sql = `SELECT * FROM swiftfolios_accounts WHERE super_user_code=${sqlEsc(account_code)}`;
        conn.query(sql, (err, result) => {
            if (err) {
                resolve({
                    error: true,
                })
            }
            else {

                let data = JSON.parse(JSON.stringify(result));
                data = data.filter((d) => {
                    return d.user_role !== 'MAC' && d.user_role !== 'BRC';
                });

                data = data.map((d) => {
                    return { ...d, trading: d?.user_role?.includes('T'), operations: d?.user_role?.includes('O'), marketing: d?.user_role?.includes('M') }
                });

                resolve({
                    error: false,
                    users: data
                });
            }
        });
    });
}

module.exports = GetInternalUsers;
