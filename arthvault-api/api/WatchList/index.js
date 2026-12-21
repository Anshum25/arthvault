const WatchList = require('express').Router();
const {fetchValue , pushValue, getQuantity} = require('./watchlist');
const UserAuth = require('../Auth/UserAuth');


WatchList.get('/fetch_watchlist', UserAuth, async (req, res, next) => {
    fetchValue(req,res,next);
});
WatchList.post('/push_watchlist', UserAuth, async (req, res, next) => {
    pushValue(req,res,next);
});;

WatchList.get('/get_quantity/:code', UserAuth, async (req, res, next) => {
    console.log(req.account_code)
    getQuantity(req,res,next);
});


exports.WatchList = WatchList;
