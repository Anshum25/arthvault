/* [missing line] */
/* [missing line] */
const { ExecuteQuery } = require('../../../exports/ExecuteQuery');


const GetOfferDetail = async (ref, id) => {
    try {
        const offerPriceResult = await ExecuteQuery(`
    SELECT *
    FROM bonds_offerbook
    WHERE transaction_ref_number = ? AND offer_id = ?`,
            [ref, id]
        );
        const brokerData = await ExecuteQuery(`
    SELECT *
    FROM bonds_broker_config
    WHERE broker_name = ?`,
            [offerPriceResult[0].broker_name]
        );
        const { email } = brokerData[0];
        return { ...offerPriceResult[0], email };
    } catch (error) {
        throw error;
    }
};

module.exports = { GetOfferDetail };
