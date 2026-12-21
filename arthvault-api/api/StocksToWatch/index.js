const StocksToWatch = require('express').Router();
const ExchangeStocks = require('../../exports/ExchangeStocks');
const { sendNotRecovered } = require('../../exports/NotRecovered');

function getStocks(req,res)
{
    // Gap-mode guard (recovery): the ExchangeStocks data was lost. The loop below needs at least
    // 10 entries to finish; with fewer it would spin forever and block the server.
    if (!Array.isArray(ExchangeStocks) || ExchangeStocks.length < 10) {
        return sendNotRecovered(res, "StocksToWatch (ExchangeStocks data)");
    }

    let randomindices = [];
    let stocks = [];

    let generatedstocks = 0;

    while(generatedstocks < 10)
    {
        let randomindx = Math.floor(Math.random() * ExchangeStocks.length);
        if(randomindices.indexOf(randomindx) == -1)
        {
            randomindices.push(randomindx);
            stocks.push(ExchangeStocks[randomindx]);
            generatedstocks++;
        }
    }

    res.send({
        error : false,
        message : 'success',
        stocks : stocks.sort(() => .5 - Math.random()).slice(0)
    })


}

StocksToWatch.get('/stockstowatch',getStocks);

exports.StocksToWatch = StocksToWatch;
