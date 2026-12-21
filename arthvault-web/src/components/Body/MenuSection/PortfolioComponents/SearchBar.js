import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import React from "react";
import Pulse from "../../../Loader/Pulse";
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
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
/* [missing line] */
class StockSuggestion extends React.PureComponent {
    constructor(props) {
        super(props)
    }

    render() {
        const { addTableRow } = this.props;

        const { search, suggestions, loading } = this.props;

        if (!loading) {

            if (search.length > 0 && suggestions.length > 0) {
                return (
                    <>
                        {this.props.suggestions.map((s, index) => {
                            let stocksymbol = s.exchange.exchange === 'NSE' ? s.nse_code : s.bse_code;
                            return <p
                                key={s.code}
                                onClick={() => { addTableRow(this.props.suggestions[index]); this.props.handleSelection() }}>
                                <span >{stocksymbol}</span>
                                <HighLightText text={s.company} query={search} customClass="search__highlight" />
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
            return <div className="search__loader">
                <Pulse />
                <p>Loading...</p>
            </div>
        }
    }
}
/* [missing line] */
class PortfolioSearchBar extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }


    componentDidMount() {}

    componentWillUnmount() {}


    setComponentRef(node) { return notRecovered("PortfolioSearchBar.setComponentRef"); }


    handleClickOutside(event) { return notRecovered("PortfolioSearchBar.handleClickOutside"); }

    handleSearchChange(e) { return notRecovered("PortfolioSearchBar.handleSearchChange"); }

    getSuggestions() { return notRecovered("PortfolioSearchBar.getSuggestions"); }

    handleSelection() { return notRecovered("PortfolioSearchBar.handleSelection"); }



    render() { return <NotRecovered name="PortfolioSearchBar" />; }
}

export default PortfolioSearchBar;
