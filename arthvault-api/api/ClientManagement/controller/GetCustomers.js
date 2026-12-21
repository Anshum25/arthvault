const sqlEsc = require("../../../exports/SqlEscape");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");
const { notRecovered } = require("../../../exports/NotRecovered");

// TODO(recovery): FormateData (the row formatter for GetCustomers) was lost entirely.
function FormateData(data) { notRecovered("FormateData"); }

async function GetCustomers(account_code) {
    console.log(account_code)
    try {
        const selectQuery = `
            SELECT  
            ua.pan_image,
            ua.aadhaar_no,
            ua.aadhaar_image,
            ua.input_timestamp,
            ua.activation_date,
            sa.user_role,
            sa.account_code,
            sa.super_user_code,
            sa.pan,
            sa.name,
            sa.email,
            sa.mobile,
            sa.status,
            sr.role_type,
            sr.role_name,
            bc.custody_user_code,
            bc.client_id,
            bc.client_password,
            bc.cpcode,
            bc.broker,
            bc.trading_code,
            bc.dp_id,
            bc.brokerage,
            bc.stt,
            bc.stamp_duty,
            bc.sebi_charges,
            bc.amc,
            bc.hurdle,
            bc.hwm,
            bc.gst,
            bc.perf_fee
            FROM 
                swiftfolios_accounts sa
            INNER JOIN
                swiftfolios_roles sr ON sa.user_role = sr.role_code
            INNER JOIN 
                user_accounts ua ON ua.pan = sa.pan
            LEFT JOIN
                broker_config bc ON sa.account_code = bc.account_code
            where sa.super_user_code = ${sqlEsc(account_code)}`;
        const data = await ExecuteQuery(selectQuery);
        const formatted_data = FormateData(data);
        // console.log(formatted_data)
        return { data: formatted_data };
    } catch (error) {
        throw error;
    }
}

module.exports = GetCustomers;
