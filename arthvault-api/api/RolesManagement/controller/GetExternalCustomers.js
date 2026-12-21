const sqlEsc = require("../../../exports/SqlEscape");
const { conn } = require("../../../connection/index");

async function GetExternalCustomers(account_code) {
    let customers = [];
    const data = await GetCustomers(account_code);


    data.map((d) => {
        const { pan, name, mobile, email, user_role, account_code, kyc_form_id, mci_file, kyc_file, signed_kyc_file, comments, status, cpcode, broker, trading_code, dp_id, client_id, brokerage, stt, stamp_duty, sebi_charges, amc, hurdle, hwm, gst, perf_fee } = d;

        const index = customers.findIndex((c) => { return c.account_code === account_code });
        if (index === -1) {

            customers.push({
                pan, name, mobile, email, user_role, account_code, kyc_form_id, mci_file, kyc_file, signed_kyc_file, comments, status,
                broker_config: [
                    {
                        cpcode, broker, trading_code, dp_id, client_id, brokerage, stt, stamp_duty, sebi_charges, amc, hurdle, hwm, gst, perf_fee
                    }
                ]
            });
        }
        else {
            customers[index]['broker_config'].push({ cpcode, broker, trading_code, dp_id, client_id, brokerage, stt, stamp_duty, sebi_charges, amc, hurdle, hwm, gst, perf_fee })
        }
    });

    return { error: false, customers };
}

async function GetCustomers(account_code) {
    return new Promise((resolve, reject) => {

        const sql = `SELECT T1.pan,T1.name,T1.mobile,T1.email,T1.user_role,T1.account_code,T2.cpcode,T2.broker,T2.trading_code,T2.dp_id,T2.client_id,T2.brokerage,T2.stt,T2.stamp_duty,T2.sebi_charges,T2.amc,T2.hurdle,T2.hwm,T2.gst,T2.perf_fee,T3.kyc_form_id,T3.mci_file,T3.kyc_file,T3.signed_kyc_file,T3.comments,T3.status FROM swiftfolios_accounts AS T1 INNER JOIN broker_config AS T2 ON T1.account_code=T2.account_code INNER JOIN customer_kyc AS T3 ON T2.account_code=T3.account_code WHERE T1.super_user_code=${sqlEsc(account_code)} AND T1.user_role IN ('MAC','BRC')`;


        conn.query(sql, (err, result) => {
            if (!err) {
                resolve(JSON.parse(JSON.stringify(result)));
            }
            else {
                resolve([]);
            }
        });

    });
}

module.exports = GetExternalCustomers;
