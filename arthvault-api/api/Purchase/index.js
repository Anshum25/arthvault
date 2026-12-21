const Razorpay = require('razorpay');
const Purchase = require('express').Router();
const {InitiatePayment,VerifyPayment} = require('./controller/PurchaseSmallcase');


// Created on first use so the API still starts when Razorpay keys are not configured.
let razorpayClient = null;
function getRazorpay(res) {
    if (!razorpayClient) {
        if (!process.env.RAZORPAY_ID || !process.env.RAZORPAY_SECRET) {
            res.status(503).json({ error: true, message: 'Payments are not configured' });
            return null;
        }
        razorpayClient = new Razorpay({key_id : process.env.RAZORPAY_ID, key_secret : process.env.RAZORPAY_SECRET});
    }
    return razorpayClient;
}

Purchase.post('/purchase/order',async (req,res)=>{

    // create order id and transfer it to frontend
    const razorpay = getRazorpay(res);
    if (!razorpay) return;
    InitiatePayment(req,res,razorpay);
});

Purchase.post('/purchase/success',async (req,res)=>{
    const razorpay = getRazorpay(res);
    if (!razorpay) return;
    VerifyPayment(req,res,razorpay);
});

exports.Purchase = Purchase;
