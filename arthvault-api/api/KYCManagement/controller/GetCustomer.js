const sqlEsc = require("../../../exports/SqlEscape");
const axios = require('axios');
const { conn } = require("../../../connection/index");
const { decrypt } = require('../../Common/Crypt');

async function GetCustomer(token) {

    if (!token) {
        return {
            error: true,
            invalid: true
        }
    }

    const pan = await GetPAN(token);

    if (!pan) {
        return {
            error: true,
            invalid: true
        }
    }
    let data = await GetCustomerInfo(pan);
    let json_data = await ReadKYCFile(data?.data?.kyc_file);
    const nominees = json_data['nominees'];
    const count = nominees ? nominees.filter((n) => { return n.active === true }).length : 1;
    json_data['nominee_count'] = count;
    data['data']['config'] = json_data;

    return data;

}

async function GetPAN(token) {
    return new Promise((resolve, reject) => {
        const pan = decrypt(token);
        resolve(pan)
    })
}

async function GetCustomerInfo(pan) {
    return new Promise((resolve, reject) => {
        const sql = `SELECT * FROM customer_kyc WHERE pan=${sqlEsc(pan)}`;
        conn.query(sql, (err, result) => {
            if (!err) {
                resolve({ error: false, data: JSON.parse(JSON.stringify(result[0])) })
            }
            else {
                resolve({ error: false });
            }
        });
    })
}

async function ReadKYCFile(url) {
    return new Promise((resolve, reject) => {
        if (!url || url === undefined) {
            resolve({})
        }

        axios.get(url).then((response) => {
            resolve({ ...response.data })
        }).catch((e) => {
            resolve({});
        });
    })

}

module.exports = GetCustomer;
