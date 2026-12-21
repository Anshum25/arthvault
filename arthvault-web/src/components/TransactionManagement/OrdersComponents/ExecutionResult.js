import React from 'react'
import { Cross } from '../../CustomComponents/SwiftIcon/Icons'

function ExecutionResult({ data, close }) {
    return (
        <div className='order-execution-result'>
            <div className='execution-result-box'>
                <div className='result-header'>
                    <p>Generated Trades</p>
                    <div className='result-close' onClick={close}>
                        <Cross size={20} color="#192b40" />
                    </div>
                </div>
                <div className='result-table'>
                    <table>
                        <thead>
                            <tr>
                                <td>Broker Name</td>
                                <td>Exchange</td>
                                <td>Trade File</td>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((d, index) => {
                                if(d.url){
                                    return <tr key={index}>
                                        <td>{d.broker}</td>
                                        <td>{d.exchange}</td>
                                        <td><a href={d.url}>Download</a></td>
                                    </tr>
                                }
                                else{
                                    return <></>
                                }
                                
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

export default ExecutionResult
