import NotRecovered, { notRecovered } from "../../NotRecovered/NotRecovered";
import React, { createRef } from "react";

class PortfolioStockItem extends React.PureComponent {

    constructor(props)
    { super(props); this.state = {}; }

    mouseMoveRef = createRef()

    componentDidMount()
    {}

    componentWillUnmount()
    {}

    setHover = () => this.setState({ hover: true });
    setUnhover = () => this.setState({ hover: false });
    setClick = () => this.setState({ click: true });
    setUnClick = () => this.setState({ click: false });



    checkHover = e => {
        if (this.mouseMoveRef.current) {
            const { hover, click } = this.state;
            const mouseOver = this.mouseMoveRef.current.contains(e.target);
            const SHeight = window.screen.availHeight, SWidth = window.screen.availWidth
            if ((!hover || !click) && mouseOver) {
                console.log("here")
                if (SWidth > 768) {
                    this.setHover();
                }
                else {
                    this.setClick();
                }
            }

            if ((hover || click) && !mouseOver) {

                this.setUnhover()
                this.setUnClick()
            }
        }
    };

    async getStockDetails()
    { return notRecovered("PortfolioStockItem.getStockDetails"); }

    feedLiveData(ws)
    { return notRecovered("PortfolioStockItem.feedLiveData"); }

    async makeSocketConnection()
    { return notRecovered("PortfolioStockItem.makeSocketConnection"); }

    checkConnection()
    { return notRecovered("PortfolioStockItem.checkConnection"); }

    convertIntoPriceFormat(num,frac=2)
    { return notRecovered("PortfolioStockItem.convertIntoPriceFormat"); }

    render() { return <NotRecovered name="PortfolioStockItem" />; }
}

export default PortfolioStockItem;
