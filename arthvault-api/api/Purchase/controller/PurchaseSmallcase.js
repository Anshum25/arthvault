const sqlEsc = require("../../../exports/SqlEscape");
const moment = require('moment');
const crypto = require('crypto');
const { conn } = require("../../../connection/index");

async function InitiatePayment(req, res, razorpay) {
    const amount = req.query.amount;

    console.log(req.query)

    const payment_capture = 1;
    const currency = "INR";

    console.log(amount)

    const options = {
        amount: amount * 100,
        currency,
        receipt: moment().unix(),
        payment_capture,
    };

    try {
        const response = await razorpay.orders.create(options);
        res.status(200).send(response);
    }
    catch (error) {
        console.log(error);
        res.status(404);
    }
}

async function VerifyPayment(req, res, razorpay) {
    try {
        const { orderCreationId, razorpayPaymentId, razorpayOrderId, razorpaySignature } = req.body;
        //create a digest in hmac (orderCreationId|razorpayPaymentId)
        const shasum = crypto.createHmac("sha256", process.env.RAZORPAY_SECRET);
        shasum.update(`${orderCreationId}|${razorpayPaymentId}`);

        const digest = shasum.digest("hex");

        // if the created digest in not compared with the signature then return error
        if (digest !== razorpaySignature)
            return res.status(400).json({ msg: "Transaction not legit!" });


        // save the payment details in database

        const dbdata = await SavePayment(req.body);

        // payment is correct and verified
        res.json({
            msg: "success",
            orderId: razorpayOrderId,
            paymentId: razorpayPaymentId,
        });
    }
    catch (error) {
        res.status(500).send(error);
    }
}

async function SavePayment(data) {
    return new Promise((resolve, reject) => {


        const timestamp = moment(Date.now()).add(330, 'minutes').format('YYYY-MM-DD HH:mm:ss');
        const expiry_date = moment(Date.now()).add(1, 'years').format('YYYY-MM-DD');

        const sql = `INSERT INTO smallCase_activated (smallcase_id,pan,owner,expiry_date,payment_id,order_id,payment_signature,timestamp,pName) VALUES (${sqlEsc(data.smallcase_id)},${sqlEsc(data.pannumber)},'other',${sqlEsc(expiry_date)},${sqlEsc(data.razorpayPaymentId)},${sqlEsc(data.razorpayOrderId)},${sqlEsc(data.razorpaySignature)},${sqlEsc(timestamp)},${sqlEsc(data.smallcase_name)})`;

        conn.query(sql, (err, result) => {
            if (!err) {
                resolve(true);
            }
            else {
                console.log(err)
                resolve(false);
            }
        });

    })
}

module.exports = { InitiatePayment, VerifyPayment };
