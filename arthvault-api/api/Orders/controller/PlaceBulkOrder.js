const PlaceOrder = require('./PlaceOrder');

async function PlaceBulkOrder(req, res) {

    const internal_code = req.account_code;
    const account_code = req.body.account_code;
    const stocks = req.body.stocks;

    const response = await PlaceOrder(internal_code, account_code, stocks, 'Bulk');
    res.json(response);
}





module.exports = PlaceBulkOrder
