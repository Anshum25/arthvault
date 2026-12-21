import React from 'react';

class LottieAnimation extends React.PureComponent {


    render() {

        const {lottie,width,height} = this.props;


        const defaultOptions = {
            loop: true,
            autoplay: true, 
            animationData: lottie,
            rendererSettings: {
              preserveAspectRatio: 'xMidYMid slice'
            }
          };

        return (
            <div>
                
            </div>
        )
    }
}

export default LottieAnimation;

