import React from "react";
import NotRecovered, { notRecovered } from "../NotRecovered/NotRecovered";
class MakeSmallcase extends React.PureComponent {

    constructor(props) { super(props); this.state = {}; }

    async componentDidMount() {}

    TopSection() { return notRecovered("MakeSmallcase.TopSection"); }


    Row({ icon, text, type, name, setValue }) { return notRecovered("MakeSmallcase.Row"); }

    async checkDatabase(e, name) { return notRecovered("MakeSmallcase.checkDatabase"); }


    setValue(e, name) { return notRecovered("MakeSmallcase.setValue"); }

    validateInput() { return notRecovered("MakeSmallcase.validateInput"); }

    changeOpacityMsg() { return notRecovered("MakeSmallcase.changeOpacityMsg"); }

    render() { return <NotRecovered name="MakeSmallcase" />; }
}

export default MakeSmallcase;
