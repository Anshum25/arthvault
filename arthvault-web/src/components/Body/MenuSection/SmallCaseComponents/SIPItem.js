import React from 'react';
import moment from 'moment';

class SIPItem extends React.PureComponent {

    DateFormat(datetime) {
        return moment(datetime).format('DD-MM-YY')
    }

    render() {

        const { portfolio_name, rebalancing_frequency, last_rebalance_date, next_rebalance_date, smallcase_name, amount } = this.props.sip;

        return <tr className='sip__item'>
            <td>{smallcase_name}</td>
            <td>{portfolio_name}</td>
            <td>{rebalancing_frequency}</td>
            <td>{amount}</td>
            <td>{this.DateFormat(last_rebalance_date)}</td>
            <td>{this.DateFormat(next_rebalance_date)}</td>
            <td onClick={()=>{this.props.ModifySIP(this.props.sip)}}>Modify</td>
            <td onClick={()=>{this.props.DeleteSIP(this.props.sip)}}>Delete</td>
        </tr>;
    }
}

export default SIPItem;

