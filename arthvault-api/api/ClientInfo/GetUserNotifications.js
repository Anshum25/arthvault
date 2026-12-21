const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require("../../connection/index");
const moment = require("moment");
const GetSwiftAccount = require("./GetSwiftAccount");
const GetMACustomers = require("../Portfolios/controller/GetMACustomers");

async function GetUserNotifications(user_role_type, account_code) {


    let pan_number = '';

    if (user_role_type === 'CUSTOMER') {
        const account_data = await GetSwiftAccount(account_code);
        if (account_code.error) {
            return {
                error: true
            }
        }
        else {
            pan_number = account_data['data']['pan'];
        }
    }
    else {
        const customers_data = await GetMACustomers(account_code);
        if (customers_data.error) {
            return {
                error: true
            }
        }
        else {
            const customers = customers_data.customers;
            if (customers.length === 0) {
                return {
                    error: false,
                    notifications: []
                }
            }
            else {
                pan_number = customers.map((c) => { return c['pan'] }).join('|');
            }
        }
    }

    const data = await GetNotifications(pan_number);
    const notifications = await FormatNotifications(data);
    return {
        error: false,
        notifications: notifications
    }

}

async function GetNotifications(pan_number) {
    return new Promise((resolve, reject) => {
        const sql = `SELECT subject , body , attachments , receivedTime FROM backoffice_email_data WHERE toAddress REGEXP ${sqlEsc(pan_number)} ORDER BY receivedTime DESC`;

        conn.query(sql, (err, result) => {
            if (err || result.length === 0) {
                resolve([]);
            }
            else {
                resolve(JSON.parse(JSON.stringify(result)));
            }
        });

    });
}

async function FormatNotifications(notifications) {

    return new Promise((resolve, reject) => {
        const promises = notifications.map((n) => {
            return new Promise((res, rej) => {
                res({
                    subject: n.subject,
                    body: n.body,
                    time: moment(n.receivedTime).format('YYYY-MM-DD HH:mm:ss'),
                    attachments: n.attachments === '[]' ? [] : JSON.parse(n.attachments)
                })
            })
        });


        Promise.all(promises).then((p) => {
            resolve(p);
        }).catch((e) => {
            resolve([]);
        });
    });
}

module.exports = GetUserNotifications;
