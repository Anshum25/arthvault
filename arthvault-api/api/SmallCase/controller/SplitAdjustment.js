const { notRecovered } = require("../../../exports/NotRecovered");
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   splitFactor() pushes into a module-level `splitFactors` array whose declaration (and any reset
   between calls) was in the lost lines above, so it cannot be restored without guessing.
function splitFactor(data,prices)
{
    prices.forEach((p,i) => {
        if(i!== 0)
        {
            let DR = Math.round(Math.abs((prices[i]/prices[i-1]-1))*100,2);
            //console.log(DR);
            if(DR >= 40)
            {
                // console.log(prices[i],'R',i,' -----> ',Math.abs((prices[i]/prices[i-1]-1))*100);
                // console.log(prices[i-1]);
                //console.log(parseFloat((prices[i]/prices[i-1]).toFixed(2)));
                if(prices[i-1])
                    splitFactors.push(parseFloat((prices[i]/prices[i-1]).toFixed(2)));
                else
                    splitFactors.push(1);
            }
            else
            {
                splitFactors.push(1);
            }
        }
        else
        {
            splitFactors.push(1);
        }
    });

    // console.log(splitFactors.length);
    // console.log(prices.length);

    return ModifiedPrice(data,prices,splitFactors);
}
*/
function splitFactor(data, prices) { notRecovered("splitFactor"); }
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   ModifiedPrice() pushes into a module-level `modifiedPrices` array whose declaration (and any reset
   between calls) was lost.
function ModifiedPrice(data,prices,splitFactors)
{
    
    if(prices.length === splitFactors.length)
    {
        prices.reverse();
        splitFactors.reverse();
        let SF = 1;
        prices.forEach((p,i)=>{
            //console.log((p*(SF)).toFixed(2));
            modifiedPrices.push(parseFloat((p*(SF)).toFixed(2)));
            SF = SF*splitFactors[i];
        });
    }
    else
    {
        console.log('Something Wrong...');
    }

    modifiedPrices.reverse();

    //console.log(data.length, modifiedPrices.length, splitFactors.length)
    data.forEach((d,i)=>{
        data[i] = modifiedPrices[i];

    });


    return data;
}
*/
function ModifiedPrice(data, prices, splitFactors) { notRecovered("ModifiedPrice"); }
