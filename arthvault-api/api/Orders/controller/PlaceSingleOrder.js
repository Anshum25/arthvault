const PlaceOrder = require('./PlaceOrder');

async function PlaceSingleOrder(req, res) {

    const internal_code = req.account_code;

    const {account_code,stocks} = req.body;

    const response = await PlaceOrder(internal_code, account_code, stocks, 'Single');
    res.json(response);
}

module.exports = PlaceSingleOrder
