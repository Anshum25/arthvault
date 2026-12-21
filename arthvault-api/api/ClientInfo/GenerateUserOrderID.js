const moment = require('moment');

function GenerateUserOrderID()
{
    let firstpart = moment().unix();
    let secondpart = randomnum(6);

    let random = (firstpart + secondpart).split('').sort(function () { return 0.5 - Math.random() }).join('');
    random = random.replace(/0/g, randomnum(1))
    return random;
}

function randomnum(len)
{
    let num = '';
    for(let i=0;i<len;i++)
    {
        num += Math.floor((Math.random() * 9) + 1).toString();
    }

    return num
}



module.exports = GenerateUserOrderID;
