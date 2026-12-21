const sqlEsc = require("../../exports/SqlEscape");
const { conn } = require("../../connection/index");
const moment = require("moment");
const GetSwiftAccount = require("./GetSwiftAccount");
const GetAccountDetails = require("./GetAccountDetails");
const { GetBrokerDetails } = require("../Common/GetBrokerDetails");
const { ExecuteAPIRoute } = require("./TradingAPI/ExecuteAPIRoute");

async function GetCashPosition(account_code) {


    return new Promise(async (resolve, reject) => {

        const account = await GetSwiftAccount(account_code);

        if (account.error) {
            resolve({
                error: true
            })
        }
        else {

            const user_role = account.data.user_role;

            if (user_role === 'BRC') {
                const data = await GetBrokingCustomerCashPosition(account_code);
                resolve(data);
            }
            else if (user_role === 'MAC') {
                const data = await GetManagedCustomerCashPosition(account_code);
                resolve(data);
            }
            else {
                resolve({
                    error: true
                })
            }

        }

    })
}

async function GetBrokingCustomerCashPosition(account_code) {
    return new Promise(async (resolve, reject) => {

        const {cash,completed,sell_inclusion} = await GetBrokingAPICash(account_code);
        let { buy_value, sell_value, cash_virtual } = await GetVirtualCash(account_code,completed);
        const payinout_cash = await GetPayInOutCash(account_code);

        if(sell_inclusion){
            cash_virtual = cash - buy_value;
        }
        else{
            cash_virtual += cash;
        }

        cash_virtual += payinout_cash;

        try {
            resolve({
                error: false,
                cash: parseFloat(parseFloat(cash_virtual).toFixed(2)),
                cash_original: parseFloat(parseFloat(cash).toFixed(2)),
                buy_value: buy_value,
                sell_value: sell_value,
                cash_virtual: parseFloat(parseFloat(cash_virtual).toFixed(2))
            });
        }
        catch (e) {
            resolve({
                error: true
            });
        }
    });
}

async function GetManagedCustomerCashPosition(account_code) {

    return new Promise(async (resolve, reject) => {
        const account = await GetAccountDetails(account_code);

        if (account.error) {
            resolve({
                error: true
            })
        }
        else {

            const custody_user_code = account.data.custody_user_code;

            const cash = await GetManagedAPICash(custody_user_code);
            let { buy_value, sell_value, cash_virtual } = await GetVirtualCash(account_code);
            const payinout_cash = await GetPayInOutCash(account_code);

            cash_virtual += cash;
            cash_virtual += payinout_cash;

            try {
                resolve({
                    error: false,
                    cash: parseFloat(parseFloat(cash_virtual).toFixed(2)),
                    cash_original: parseFloat(parseFloat(cash).toFixed(2)),
                    buy_value: buy_value,
                    sell_value: sell_value,
                    cash_virtual: parseFloat(parseFloat(cash_virtual).toFixed(2))
                });
            }
            catch (e) {
                resolve({
                    error: true
                });
            }
        }
    });
}

async function GetBrokingAPICash(account_code) {

    return new Promise(async (resolve, reject) => {

        try {
            const account_details = await GetAccountDetails(account_code);

            if(!account_details || account_details?.error){
                resolve({cash: 0,completed: true, sell_inclusion: false});
                return;
            }

            const broker = account_details['data']['broker'];
            const broker_details = await GetBrokerDetails(broker);

            if(!broker_details){
                resolve({cash: 0,completed: true, sell_inclusion: false});
                return;
            }

            let cash = 0;

            if(broker === 'TIPSONS'){
                cash = await GetCashTIPSONS(account_code);
                resolve({cash: cash,completed: true, sell_inclusion: false});
            }
            else if(broker === 'CHOICE'){
                // resolve({cash: 0,completed: false});
                // return;
                const cash = await GetCashChoice(account_code);
                resolve({cash: cash, completed: true, sell_inclusion: true})
                
            }

        }
        catch (e) {
            resolve(0);
        }

    });
}

async function GetManagedAPICash(custody_user_code) {
    return new Promise((resolve, reject) => {
        const sql = `SELECT * FROM frontend_cash_managed WHERE CUSTODY_USER_CODE=${sqlEsc(custody_user_code)} ORDER BY TIMESTAMP DESC LIMIT 1`;

        try {
            conn.query(sql, (err, result) => {
                if (result.length > 0) {
                    const row = result[0];
                    resolve(parseFloat(row['BEGINNING_INTERNAL_CASH']) ? parseFloat(row['BEGINNING_INTERNAL_CASH']) : 0)
                }
                else {
                    resolve(0);
                }
            })
        }
        catch (e) {
            resolve(0);
        }

    });
}

async function GetVirtualCash(account_code,completed=true) {
    return new Promise((resolve, reject) => {

        const current_date = moment().format('YYYY-MM-DD');

        let sql = '';

        if(completed){
            sql = `SELECT * FROM order_book WHERE accountCode=${sqlEsc(account_code)} AND Date>=${sqlEsc(current_date)} AND (Status='Complete' OR Status='Pending')`
        }
        else{
            sql = `SELECT * FROM order_book WHERE accountCode=${sqlEsc(account_code)} AND Date>=${sqlEsc(current_date)} AND Status='Pending'`
        }

        try {
            conn.query(sql, (err, result) => {

                if (result.length > 0) {

                    let buy_value = 0;
                    let sell_value = 0;
                    let cash_virtual = 0;

                    result.forEach((row) => {

                        const net_value = parseFloat(row['Net']);

                        if (row['Status'] == 'Complete') {
                            if (row['Side'] == 'Buy') {
                                buy_value += net_value;
                            }
                            else {
                                sell_value += net_value;
                            }
                        }
                    });


                    cash_virtual = sell_value - buy_value;

                    resolve({
                        buy_value: parseFloat(parseFloat(buy_value).toFixed(2)),
                        sell_value: parseFloat(parseFloat(sell_value).toFixed(2)),
                        cash_virtual: parseFloat(parseFloat(cash_virtual).toFixed(2))
                    });

                }
                else {
                    resolve({
                        buy_value: 0,
                        sell_value: 0,
                        cash_virtual: 0
                    });
                }
            })
        }
        catch (e) {
            resolve(0);
        }

    });
}

async function GetPayInOutCash(account_code){
    return new Promise((resolve, reject) => {

        const current_date = moment().format('YYYY-MM-DD');

        let sql = `SELECT * FROM frontend_payinout WHERE account_code=${sqlEsc(account_code)} AND input_timestamp>=${sqlEsc(current_date)} AND status='success'`;

        try {
            conn.query(sql, (err, result) => {

                if (result.length > 0) {
                    let cash = 0;
                    result?.forEach((r)=>{
                        
                        if(r?.request_type == 'payin'){
                            cash += parseFloat(r?.amount);
                        }
                        else{
                            cash -= parseFloat(r?.amount);
                        }
                    });
                    
                    resolve(cash);
                }
                else {
                    resolve(0);
                }
            })
        }
        catch (e) {
            resolve(0);
        }

    });
}

async function GetCashTIPSONS(account_code){
    return new Promise((resolve,rejece)=>{
        const sql = `SELECT * FROM frontend_cash WHERE ACCOUNT_CODE=${sqlEsc(account_code)} AND REMARKS !='***Opening Balance'`;

        conn.query(sql, (err, result) => {
            if (result.length > 0) {
                const row = result[result.length - 1];
                resolve(parseFloat(row['BALANCE']) ? parseFloat(row['BALANCE']) : 0)
            }
            else {
                resolve(0);
            }
        });
    });
}

async function GetCashChoice(account_code){
    return new Promise(async (resolve,rejece)=>{
        const data = await ExecuteAPIRoute(account_code,{
            method: 'GET',
            route: 'FundsViewNew',
            auth: true,
            body: {},
            params: {}
        },true);
        
        if(!data || data.Status === 'Fail'){
            resolve(0);
            return;
        }

        const {Response} = data;
        const {FundsViewNew=false} = Response; 

        if(!FundsViewNew){
            resolve(0);
            return;
        }

        resolve(FundsViewNew?.LedgerBalance);

    });
}

// Importers of this file were lost in recovery: support both the default and the named ({ ... }) import style.
module.exports = GetCashPosition;
module.exports.GetCashPosition = GetCashPosition;
