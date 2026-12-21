import React from 'react';

export class StockItem extends React.PureComponent {


    render() {

        if (this.props.config) {
            let { code, name, symbol, nse_code, bse_code, company, exchange } = this.props.config;

            // console.log(this.props.config);

            let stocksymbol = exchange.exchange === 'NSE' ? nse_code : code;

            stocksymbol = stocksymbol ? stocksymbol : symbol;

            symbol = exchange.exchange === 'NSE' ? symbol : code;


            return (
                <div className="stock__item" onClick={e => { this.props.selectedStock(this.props.config); this.props.handleSelection() }}>
                    <div>
                        <p className="stock__name">{stocksymbol}</p>
                        <p className="stock__fullname">{company}</p>
                    </div>
                    <div className="stock__exchange__section">
                        <p className="stock__exchange">{exchange.exchange}</p>
                    </div>
                </div>
            )
        }
        else {
            return null;
        }


    }
}

export default StockItem;

