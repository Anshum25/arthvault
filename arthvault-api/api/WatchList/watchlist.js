const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require("../../connection/index");
const { GetCustomerStockInfo, GetIndividualQuantity } = require("../ClientInfo/GetCustomerStockInfo");
async function fetchValue(req, res, next){

    const account_code = req.account_code;
    let watchlist = await fetchWatchlist(conn, account_code);
    res.send({watchlist})
}

async function pushValue(req, res, next){
    let { watchlist } = req.body;
    const account_code = req.account_code;
    await pushWatchlist(conn, account_code, watchlist);
    res.send({ success: true })
}

async function fetchWatchlist(conn, account_code) {

    let sql = `SELECT stockCode AS symbol, position AS id FROM frontend_watchlist WHERE account_code=${sqlEsc(account_code)}`;
    let watchlist = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result)
        })
    });


    watchlist.forEach(element => {
        element.id = parseInt(element.id);
    });

    watchlist = await GetCustomerStockInfo(account_code, watchlist);

    // watchlist = watchlist.length>0? await FindStockName(conn, watchlist): [];


    return watchlist;
}

async function pushWatchlist(conn, account_code, items) {


    await deleteWatchlist(conn, account_code);

    if(items.length<=0) return;

    items = items.filter((obj, index, self) => {
        return index === self.findIndex((o) => (
            o.id === obj.id && o.symbol === obj.symbol
        ));
    });

    let value = [];
    for(let i=0; i<items.length; i++){

        let row = [];
        row.push(account_code);
        row.push(items[i].symbol);
        row.push(i+1);

        value.push(row);
    }


    let sql = 'INSERT INTO frontend_watchlist (account_code, stockCode, position) VALUES ?';
    let inserts = await new Promise((resolve, reject) => {
        conn.query(sql, [value], (err, result) => {
            if(err) return reject(err);
            resolve(result);
        })
    })
}

async function getQuantity(req,res,next)
{
    const { code } = req.params;
    const account_code = req.account_code;
    const data = await GetIndividualQuantity(account_code, code);
    res.send(data);
}

async function deleteWatchlist(conn, account_code) {
    let sql = `DELETE FROM frontend_watchlist WHERE account_code=${sqlEsc(account_code)}`;
    let deletes = await new Promise((resolve, reject) => {
        conn.query(sql, (err, result) => {
            if(err) return reject(err);
            resolve(result);
        })
    })
}

module.exports = { fetchValue, pushValue, getQuantity };
