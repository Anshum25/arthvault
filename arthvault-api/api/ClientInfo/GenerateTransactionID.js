function GenerateTransactionID()
{
    let secondpart = randomnum(6);

    let random = secondpart.split('').sort(function(){return 0.5-Math.random()}).join('');

    return random;
}

function randomnum(len)
{
    let num = '';
    for(let i=0;i<len;i++)
    {
        num+=Math.floor(Math.random()*10).toString();
    }

    return num
}


module.exports = GenerateTransactionID;
