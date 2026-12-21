import NotRecovered, { notRecovered } from "../../NotRecovered/NotRecovered";
import React from "react";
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
class AccountInfo extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }

    componentDidMount() {}

    GetUserDetails(clientid) { return notRecovered("AccountInfo.GetUserDetails"); }

    GetInitials(name) { return notRecovered("AccountInfo.GetInitials"); }

    render() { return <NotRecovered name="AccountInfo" />; }
}

export default AccountInfo;
