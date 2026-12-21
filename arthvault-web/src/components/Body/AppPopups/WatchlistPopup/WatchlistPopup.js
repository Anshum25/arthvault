import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import React from "react";
import Pulse from "../../../Loader/Pulse";
import { ReceiptSearch } from "../../../CustomComponents/SwiftIcon/Icons";
import { COLOR_VARS } from "../../../../exports/ColorVars";

class HighLightText extends React.PureComponent {

    constructor(props) {
        super(props);
    }

    render() {
        const text = this.props.text;
        const query = this.props.query;
        const customClass = this.props.customClass;
        const parts = text.split(new RegExp(`(${query})`, 'gi'));
        return <span> {parts.map((part, i) =>
            <span key={i}
                className={part.toLowerCase() === query.toLowerCase() ? `${customClass}` : ''}>
                {part.toUpperCase()}
            </span>)
        } </span>;
        // return <span>{text}</span>
    }
}

class StockSuggestion extends React.PureComponent {
    constructor(props) {
        super(props)
    }

    render() {
        const { search, suggestions, handleSelection } = this.props;

        if (search.length > 0) {
            if (suggestions.length > 0) {

                const exchangeList = ['NSE', 'BSE'];
                return (
                    <>
                        {this.props.suggestions.map((s, index) => {
                            let stocksymbol = exchangeList.includes(s.exchange.exchange) ? s.nse_code : s.code;
                            return <p style={{ fontSize: 10, padding: 0, alignItems: 'center' }}
                                key={s.code}
                                onClick={e => { handleSelection(this.props.suggestions[index]) }}>
                                <span style={{ paddingLeft: 10 }}>{stocksymbol}</span>
                                <HighLightText text={s.company} query={search} customClass="search__highlight" />
                                <span>{s.exchange.exchange}</span>
                            </p>
                        })}
                    </>
                )
            }
            else {
                return (
                    <div className="stock__suggestions__loader">
                        <Pulse />
                        <span>Loading Stocks please wait...</span>
                    </div>
                )
            }
        }
        else {
            return (
                <div className="stock__suggestions__loader">
                    <ReceiptSearch size={60} color={COLOR_VARS['SWIFT_COLOR4']} />
                    <span className="stock__suggestions__empty">
                        Search symbol to add into watchlist
                    </span>
                </div>
            )
        }


    }
}

class WatchlistPopup extends React.Component {

    constructor(props) { super(props); this.state = {}; }


    componentDidMount() {}

    componentWillUnmount() {}


    setComponentRef(node) { return notRecovered("WatchlistPopup.setComponentRef"); }


    handleClickOutside(event) { return notRecovered("WatchlistPopup.handleClickOutside"); }

    handleSearchChange(e) { return notRecovered("WatchlistPopup.handleSearchChange"); }

    getSuggestions() { return notRecovered("WatchlistPopup.getSuggestions"); }

    handleSelection(data) { return notRecovered("WatchlistPopup.handleSelection"); }



    render() { return <NotRecovered name="WatchlistPopup" />; }
}

export default WatchlistPopup;
