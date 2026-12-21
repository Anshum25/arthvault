const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require('../../../connection/index');

async function RemoveTrade(req, res) {
    const { account_code, type = 'single', order_id } = req.query;

    if (!account_code || !type || !order_id) {
        res.json({
            error: true
        });
    }
    else {

        let remove_status = false;
        if (type === 'bulk') {
            remove_status = await RemoveBulkTrades(account_code, order_id);
        }
        else {
            remove_status = await RemoveSingleTrade(account_code, order_id);
        }

        if (remove_status) {
            res.json({
                error: false
            });
        }
        else {
            res.json({
                error: true
            });
        }

    }
}

async function RemoveBulkTrades(account_code, order_id) {
    return new Promise((resolve, reject) => {
        const sql = `UPDATE order_book SET Status='Cancelled' WHERE accountCode=${sqlEsc(account_code)} AND userOrderID=${sqlEsc(order_id)}`;

        conn.query(sql, (err, result) => {
            if (err) {
                resolve(false);
            }
            else {
                resolve(true);
            }
        });

    });
}

async function RemoveSingleTrade(account_code, order_id) {
    return new Promise((resolve, reject) => {
        const sql = `UPDATE order_book SET Status='Cancelled' WHERE accountCode=${sqlEsc(account_code)} AND tradeOrderID=${sqlEsc(order_id)}`;

        conn.query(sql, (err, result) => {
            if (err) {
                resolve(false);
            }
            else {
                resolve(true);
            }
        });

    });
}

module.exports = RemoveTrade;
