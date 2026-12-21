const axios = require('axios');
const GetUserCredentials = require('../../ClientInfo/GetUserCredentials');

const STOCKS_EXECUTION_URL = process.env.STOCKS_EXECUTION_URL;

async function OrderStatus(req, res) {
    let { pan, oms_order_id } = req.query;

    const data = await GetUserCredentials(pan);


    if (data.error) {
        res.json({
            error: true,
        })
    }
    else {
        // get the order history
        const clientid = data.userrecord['UserID'];
        const authtoken = data.userrecord['Token'];
        var config = {
            method: 'get',
            url: `${STOCKS_EXECUTION_URL}/order/${oms_order_id}/history?client_id=${clientid}`,
            headers: {
                'Authorization': `Bearer ${authtoken}`
            }
        };

        axios(config)
            .then(function (response) {
                const data = response.data;
                if (data.status === 'success') {
                    const orderhistory = data.data;
                    let currentstatus = orderhistory.length > 0 ? orderhistory[0].status : 'invalid';
                    let rejected_reason = orderhistory.length > 0 ? orderhistory[0].reject_reason : '--';
                    console.log(currentstatus)
                    res.json({
                        error: false,
                        status: currentstatus,
                        rejected_reason: rejected_reason
                    })
                }
                else {
                    res.json({
                        error: true,
                    })
                }
            })
            .catch(function (error) {
                res.json({
                    error: true,
                })
            });
    }
}

module.exports = OrderStatus;
