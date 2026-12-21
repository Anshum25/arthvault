const sqlEsc = require("../../../exports/SqlEscape");
const brand = require("../../../config/brand");
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");


const PlaceOffer = async (data) => {
    const {transaction_ref_number , broker_name,offer_id,offer_price,offer_yield} = data;
    const today = new Date();

    if(broker_name==null || offer_id == null){
        const insertQuery =  `INSERT INTO bonds_offerbook (transaction_ref_number,offer_id, offer_date, broker_name, offer_price, offer_yield, status) 
        VALUES 
        (${sqlEsc(transaction_ref_number)}, 
         LEFT(UNIX_TIMESTAMP(), 10), 
         CONVERT_TZ(NOW(), '+00:00', '+05:30'), 
         ${sqlEsc(broker_name ? broker_name : brand.BRAND_NAME)}, 
         ${sqlEsc(offer_price)}, 
         ${sqlEsc(offer_yield)}, 
         'Pending');`

         await ExecuteQuery(insertQuery);

         const updateStatusQuery = `UPDATE bonds_orderbook SET status = 'Pending Accept' WHERE transaction_ref_number = ${sqlEsc(transaction_ref_number)}`;
         await ExecuteQuery(updateStatusQuery);
         return;
    }
    else{
        const updateQuery = `UPDATE bonds_offerbook 
        SET 
            offer_price = ${sqlEsc(offer_price)}, 
            offer_yield = ${sqlEsc(offer_yield)}, 
            offer_date = CONVERT_TZ(NOW(), '+00:00', '+05:30')
        WHERE 
            transaction_ref_number = ${sqlEsc(transaction_ref_number)} 
            AND offer_id = ${sqlEsc(offer_id)};`

            await ExecuteQuery(updateQuery);
            return;
    }
}

module.exports = {PlaceOffer}
