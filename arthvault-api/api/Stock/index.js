const Stock = require('express').Router();

const { AutoComplete } = require('./controller/AutoComplete');
const { AutoCompleteDb } = require('./controller/AutoCompleteDb');

//search filter suggestion
Stock.get('/stock/:query/:type?', (req, res) => {

    let { query, type } = req.params;
    if (type == undefined) {
        type = "stocks";
    }

    if (type.toLowerCase() === "stocks" || type.toLowerCase() === "fut") {
        AutoComplete(query, type)
            .then((response) => {
                res.json(response)
            })
            .catch((error) => {
                console.log(error);
            })
    } else {
        AutoCompleteDb(query, type)
            .then((response) => {
                res.json(response)
            })
            .catch((error) => {
                console.log(error);
            })
    }
});

exports.Stock = Stock;

