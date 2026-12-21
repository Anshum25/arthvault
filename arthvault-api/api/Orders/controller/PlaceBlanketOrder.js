const PlaceOrder = require('./PlaceOrder');

async function PlaceBlanketOrder(req, res) {
    const internal_code = req.account_code;

    const data = req.body.data;

    const promises = data.map(async (d) => {
        const { account_code, stocks } = d;
        return await PlaceOrder(internal_code, account_code, stocks, 'Bulk');
    });

    await Promise.all(promises);

    res.json({
        error: false
    });

}

module.exports = PlaceBlanketOrder;
