import React from 'react';
import { Link } from 'react-router-dom';
import $ from 'jquery';

class MoreMenu extends React.PureComponent {

    closeMoreMenu()
    {
        $('.dotmenu__icon .dotmenu__wrapper').removeClass('active');
    }



    render() {


        return (
            <>
                
                <div className="dotmenu__wrapper" onMouseLeave={()=> {this.closeMoreMenu()}}>
                    <span><Link to="about" target="_blank">About Us</Link></span>
                    <span><Link to="trading" target="_blank">Trading Basics</Link></span>
                    <span><Link to="reach" target="_blank">Reach Us</Link></span>
                    <span><Link to="help" target="_blank">Help</Link></span>
                    <span><Link to="FAQ" target="_blank">FAQs</Link></span>
                    <span onClick={this.props.LogoutUser}><a>Logout</a></span>
                </div>
            </>
        )
    }
}

export default MoreMenu;

