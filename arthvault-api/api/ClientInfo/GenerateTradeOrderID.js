const moment = require('moment');

function GenerateTradeOrderID() {
    let firstpart = parseInt(moment().unix() / 100);
    let secondpart = randomnum(4);

    let random = parseInt(firstpart + (secondpart).split('').sort(function () { return 0.5 - Math.random() }).join(''));
    return random;
}

function randomnum(len) {
    let num = '';
    for (let i = 0; i < len; i++) {
        num += Math.floor(Math.random() * 10).toString();
    }

    return num
}

module.exports = GenerateTradeOrderID;
