import React from 'react';
import Logout from '../../assets/icons/logout.svg';

class AppLogout extends React.PureComponent {

    render() {

        return (
            <>
                <div >
                    <img src={Logout} alt="->"/>
                    <span>Logout</span> 
                </div>
            </>
  
        )
    }
}

export default AppLogout;

