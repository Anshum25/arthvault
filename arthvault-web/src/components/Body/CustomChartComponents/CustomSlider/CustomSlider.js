import React from "react";
import NotRecovered from "../../../NotRecovered/NotRecovered";

// The styled slider variants used below were defined in lines lost during
// recovery (their styling is unknown). Gap-mode stubs until rebuilt.
function AppSlider(props) { return <NotRecovered name="CustomSlider.AppSlider" />; }
function AppSliderVertical(props) { return <NotRecovered name="CustomSlider.AppSliderVertical" />; }
function AppSliderShort(props) { return <NotRecovered name="CustomSlider.AppSliderShort" />; }

class CustomSlider extends React.PureComponent {
    render() {
        
        if(!this.props.short)
        {
            if(this.props.orientation === 'vertical')
            {
              return (
                <>
                    <AppSliderVertical 
                        min={this.props.min} 
                        max={this.props.max} 
                        defaultValue={this.props.value} 
                        marks={this.props.marks} 
                        valueLabelDisplay="off" 
                        disabled
                    />
                    
                </>
              )
            }
            else
            {
              return (
                <>
                    <AppSlider 
                        min={this.props.min} 
                        max={this.props.max} 
                        defaultValue={this.props.value} 
                        marks={this.props.marks} 
                        valueLabelDisplay="off" 
                        orientation='horizontal'
                        disabled
                    />
                </>
              )
            }
        }

        else
        {
            return (
                <>
                    <AppSliderShort 
                        min={this.props.min} 
                        max={this.props.max} 
                        defaultValue={this.props.value} 
                        marks={this.props.marks} 
                        valueLabelDisplay="off" 
                        disabled
                    />
                </>
            )
        }
        
    }
}

export default CustomSlider;
