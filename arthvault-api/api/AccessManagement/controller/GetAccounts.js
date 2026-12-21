const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection/index");
const PROFILE_COLORS = require("../../../exports/ProfileColors");

async function GetAccounts(email) {
    return new Promise((resolve, reject) => {

        if (!email) {
            resolve({
                error: true
            });
            return;
        }

        const sql = `SELECT T1.*,T2.role_name,T2.role_type,T2.role_access FROM swiftfolios_accounts AS T1
        INNER JOIN swiftfolios_roles AS T2
        ON T1.user_role = T2.role_code
        WHERE T1.email=${sqlEsc(email)}`;
        conn.query(sql, (err, result) => {
            if (err) {
                resolve({
                    error: true
                });
            }
            else {

                result = JSON.parse(JSON.stringify(result));
                const random_index = Math.floor(Math.random() * PROFILE_COLORS.length);
                const data = result.map((r, index) => {
                    return {
                        ...r, color: PROFILE_COLORS[(index + random_index) % PROFILE_COLORS.length]
                    }
                });

                resolve({
                    error: false,
                    data: data
                })
            }
        });
    });
}

module.exports = GetAccounts;
