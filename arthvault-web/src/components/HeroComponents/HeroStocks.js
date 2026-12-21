import NotRecovered from "../NotRecovered/NotRecovered";
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   The module-level SYMBOLS list (and the useState / useMarketStock / numberFormat imports) were lost,
   so the component cannot pick a stock to show. Imports to restore when rebuilding:
     import { useState } from "react";
     import useMarketStock from "../../hooks/useMarketStock";
     import { numberFormat } from "../../exports/UtilFunctions";

function HeroStocks() {
  const [symbol, setSymbol] = useState(SYMBOLS[1]);
  const stock_data = useMarketStock(symbol);

  let last_traded_price = false;
  if (stock_data) {
    last_traded_price = stock_data.last_traded_price;
  }

  return (
    <div style={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent:'center', alignItems: 'center', rowGap: '30px'}}>
      <div style={{ display: "flex", columnGap: "10px", rowGap: "15px", width: '100%', flexWrap: 'wrap', justifyContent: 'center' }}>
        {SYMBOLS.map((s) => {
          return (
            <button
              key={s}
              onClick={() => {
                setSymbol(s);
              }}
              style={{
                background: '#00B4CC',
                padding: '10px 20px',
                border: '5px solid',
                borderColor: s === symbol ? '#008C9E' : '#00B4CC',
                outline: 'none',
                borderRadius: '30px',
                cursor: 'pointer',
                fontWeight: '600',
              }}
            >
              {s}
            </button>
          );
        })}
      </div>

      {last_traded_price && (
        <>
          <p style={{fontSize: '2rem', fontWeight: '700', color:'#005F6B'}}>
            LTP: {numberFormat(last_traded_price)}
          </p>
        </>
      )}
    </div>
  );
}
*/
function HeroStocks() {
  return <NotRecovered name="HeroStocks" />;
}
