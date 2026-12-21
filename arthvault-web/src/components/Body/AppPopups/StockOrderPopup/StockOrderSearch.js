import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import React from "react";
import Pulse from "../../../Loader/Pulse";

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
        super(props);
    }

    render() {

        const { search, suggestions, loading } = this.props;

        if (!loading) {
            if (search.length > 0 && suggestions.length > 0) {
                return (
                    <>
                        {suggestions.map((s, index) => {
                            let stocksymbol = s.exchange.exchange === 'NSE' ? s.nse_code : s.bse_code;
                            return <p
                                key={s.code}
                                onClick={e => { this.props.selectedStock(s); this.props.handleSelection() }}
                            >
                                <span>{stocksymbol}</span>
                                <HighLightText text={s.company} query={search} customClass="search-highlight" />
                                <span>{s.exchange.exchange}</span>
                            </p>
                        })}
                    </>
                )
            }
            else {
                return null;
            }

        }
        else {
            return <div className="search-loader">
                <Pulse />
                <p>Loading Stocks Please Wait ...</p>
            </div>
        }
    }
}

class StockOrderSearch extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }

    componentDidMount() {}

    componentWillUnmount() {}

    setComponentRef(node) { return notRecovered("StockOrderSearch.setComponentRef"); }

    handleSearchChange(e) { return notRecovered("StockOrderSearch.handleSearchChange"); }

    handleClickOutside(event) { return notRecovered("StockOrderSearch.handleClickOutside"); }

    handleSelection() { return notRecovered("StockOrderSearch.handleSelection"); }

    getSuggestions() { return notRecovered("StockOrderSearch.getSuggestions"); }

    render() { return <NotRecovered name="StockOrderSearch" />; }
}

export default StockOrderSearch;
