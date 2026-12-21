const GenerateID = (len=10) =>
{
    let secondpart = randomnum(len);

    let random = secondpart.split('').sort(function(){return 0.5-Math.random()}).join('');

    return random;
}

const randomnum = (len) =>
{
    let num = '';
    for(let i=0;i<len;i++)
    {
        num+=Math.floor(Math.random()*10).toString();
    }

    return num
}


module.exports = GenerateID;
