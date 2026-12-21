function FormatCashPosition(data)
{

    const cashposition = {};

    const headers = data.headers;
    const values = data.values;

    values.forEach(valuearr => {
        let desc;
        let valueobj = {};
        valuearr.forEach((value,indx)=>{
            if(headers[indx] === 'Description')
            {
                desc = value.replace(' ','_').toUpperCase();
            }
            else
            {
                valueobj[headers[indx]] = value;
            }
        });

        cashposition[desc] = valueobj;
    });

    return cashposition;

}

module.exports = FormatCashPosition;
