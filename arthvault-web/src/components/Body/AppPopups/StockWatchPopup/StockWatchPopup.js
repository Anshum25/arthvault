import React from "react";
import CrossIcon from "../../../../assets/icons/crossicon.svg";
import Pulse from "../../../Loader/Pulse";
import StockWatch from "./StockWatch";

class StockWatchPopup extends React.PureComponent {

    constructor(props)
    {
        super(props);
        this.handleSelection = this.handleSelection.bind(this);

    }

    handleSelection()
    {
        this.setState({
            stocks : [],
            isLoading : true,
        });
        this.props.CloseStockWatchPopup();
    }

    render() {


        const stocks = this.props.WatchStocks;
        // console.log(stocks);
        return (
            <div className='stock__watch__popup__overlay'>
                <div className="stock__watch__popup">
                    <div className="stock__watch__popup__header">
                        <p>People Also Watch</p>
                        <span className="stock__watch__popup__close" onClick={() => { this.props.CloseStockWatchPopup() }}>
                            <img src={CrossIcon} alt="X" />
                        </span>

                    </div>
                    {stocks.length <= 0 ?
                        <div className="stock__watch__container loader">
                            <Pulse />
                        </div>
                        :
                        <>
                            <div className="stock__watch__container">
                                {stocks && stocks.map((s, indx) => {
                                    return (
                                        <StockWatch
                                            key={indx}
                                            config={s}
                                            selectedStock={this.props.selectedStock}
                                            handleSelection={this.handleSelection}
                                        />
                                    )
                                })}
                            </div>

                        </>
                    }
                </div>
            </div>
        )
    }
}

export default StockWatchPopup;
