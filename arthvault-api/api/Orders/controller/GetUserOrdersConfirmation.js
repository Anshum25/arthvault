const { GetDistinctOrderID, GetTradesByID } = require('./ManagedOrders');

async function GetUserOrdersConfirmation(user_type,account_code) {
    return new Promise(async (resolve, reject) => {
        const order_ids = await GetDistinctOrderID(user_type, account_code);
        if (order_ids.error) {
            resolve({
                error: true
            })
        }
        else {
            const promises = order_ids.ids.map(async (o) => {
                return await GetTradesByID(user_type, account_code, o.id, 'confirmation');
            });

            await Promise.all(promises).then((p) => {

                const d = p.filter((prom) => {
                    return !prom.error
                });

                resolve({
                    error: false,
                    data: d
                })

            });
        }
    })
}

module.exports = GetUserOrdersConfirmation;
