import React, { useState } from 'react'
import Pulse from '../Loader/Pulse';
import { COLOR_VARS } from '../../exports/ColorVars';
import { OrderBook } from '../CustomComponents/SwiftIcon/Icons';
import "../../css/MFManagement/MFManagement.css"

const MFSip = () => {

    const [loading, setLoading] = useState(false);
        const [transactions, setTransactions] = useState([]);
        const [loadingMsg, setLoadingMsg] = useState("Fetching your portfolio...");
        const [opacityMsg, setOpacityMsg] = useState(true);

  return (
    <div className="mf-wrapper">
            {loading ? (
                <div className="app__login__screen">
                    <div className="app__login__process">
                        <Pulse />
                        <p className={opacityMsg ? 'fadeIn' : 'fadeOut'}>{loadingMsg}</p>
                    </div>
                </div>
            ) : (
                <>
                    <div className="mf-container mf-transaction-container mf-portfolio-container">
                        {transactions.length === 0 ? (
                            <>
                                <div className="mf-empty">
                                    <OrderBook size={40} color={COLOR_VARS["SWIFT_COLOR4"]} />
                                    <div>
                                        <p>No Investments found</p>
                                        <span>Looks like you have't made any Transactions</span>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <></>)}
                    </div>
                </>
            )}
        </div>
  )
}

export default MFSip

