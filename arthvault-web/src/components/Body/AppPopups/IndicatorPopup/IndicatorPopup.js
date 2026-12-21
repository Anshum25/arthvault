import React from 'react';
import $ from 'jquery';
import CrossIcon from '../../../../assets/icons/crossicon.svg';
import IndicatorInfo from './IndicatorInfo';
import Indicator from './Indicator';

// TODO(recovery): value lost. The list of indicators shown in this popup (objects with
// IndicatorName and InfoType) was not recovered and is not defined anywhere else in the codebase.
// With an empty list the popup renders no indicator options until it is rebuilt.
const IndicatorsList = [];

class IndicatorPopup extends React.PureComponent {

    constructor(props)
    {
        super(props);
        this.state = {
            indicatorInfoOpen : false,
            indicatorInfoType : '',
        }

        this.OpenIndicatorInfo = this.OpenIndicatorInfo.bind(this);
        this.CloseIndicatorInfo = this.CloseIndicatorInfo.bind(this);
    }

    OpenIndicatorInfo(type)
    {
        // console.log('open info',type);
        if(!this.state.indicatorInfoOpen)
        {
            $('.Indicator__info').addClass('active');
            this.setState({
                indicatorInfoOpen : true,
                indicatorInfoType : type
            });
        }
    }

    CloseIndicatorInfo()
    {
        // console.log('open info');
        if(this.state.indicatorInfoOpen)
        {
            $('.Indicator__info').removeClass('active');
            this.setState({
                indicatorInfoOpen : false
            });
        }
    }

    render() {
        return (
            <div className="Indicator__popup">
                <div className="Indicator__title__name">
                    <p>Indicators & Strategies</p>
                    <span id="Indicator__close" onClick={()=> {this.props.CloseIndicatorPopup()}}>
                        <img src={CrossIcon} alt="X"/>
                    </span>
                    
                </div>
                <div className="Indicator__options">
                    <IndicatorInfo CloseIndicatorInfo={this.CloseIndicatorInfo} indicatorInfoType={this.state.indicatorInfoType}/>
                    {IndicatorsList.map((indicator,indx)=>{
                        return <Indicator key={indx} IndicatorName={indicator.IndicatorName} IndicatorInfo={this.OpenIndicatorInfo} ChangeIndicatorType={this.props.ChangeIndicatorType} Indicator={indicator} InfoType={indicator.InfoType}/>
                    })}

                </div> 
            </div>
        )
    }
}

export default IndicatorPopup;
