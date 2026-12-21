import NotRecovered, { notRecovered } from "../../../NotRecovered/NotRecovered";
import React, { Component } from "react";
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
class ApplySmallcasePopup extends Component {

    constructor(props) { super(props); this.state = {}; }

    componentDidMount() {}

    getCustomerPortfolios() { return notRecovered("ApplySmallcasePopup.getCustomerPortfolios"); }

    getSchemePortfolios(){ return notRecovered("ApplySmallcasePopup.getSchemePortfolios"); }

    setSchemeCustomers(scheme){ return notRecovered("ApplySmallcasePopup.setSchemeCustomers"); }

    setCustomer(customer) { return notRecovered("ApplySmallcasePopup.setCustomer"); }

    removeCustomer(account_code) { return notRecovered("ApplySmallcasePopup.removeCustomer"); }

    getActivatedStrategies() { return notRecovered("ApplySmallcasePopup.getActivatedStrategies"); }

    TopSection() { return notRecovered("ApplySmallcasePopup.TopSection"); }

    setMinInvestment() { return notRecovered("ApplySmallcasePopup.setMinInvestment"); }

    ResetExecute() { return notRecovered("ApplySmallcasePopup.ResetExecute"); }

    RemoveScheme(scheme_id){ return notRecovered("ApplySmallcasePopup.RemoveScheme"); }

    SetTradeWindow(status){ return notRecovered("ApplySmallcasePopup.SetTradeWindow"); }


    render() { return <NotRecovered name="ApplySmallcasePopup" />; }
}

export default ApplySmallcasePopup;
