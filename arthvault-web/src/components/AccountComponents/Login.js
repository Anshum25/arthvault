import React from "react";
import { Navigate } from "react-router-dom";
import Pulse from "../Loader/Pulse";
import withRouter from "../../hooks/withRouter";
import { GetCookie } from "../../exports/CookieManagement";
import BRAND from "../../config/brand";
import "../../css/Fade.css";

// Landing step after the Express server's GET /auth sets the "token" (and
// "advisor") cookies and redirects here. Shows a short loading state, then
// sends the user into the app, or to the access login if there is no token.
// Token validity itself is checked by <Auth> on the /account/* routes.

const LOADING_MESSAGES = [
    "Logging you in",
    `Setting up your ${BRAND.NAME} account`,
    "Almost there",
];

// Fade.css transitions opacity over 0.6s; swap the text once it has faded out.
const FADE_DURATION = 600;
const MESSAGE_INTERVAL = 1200;
// Long enough for every message to be shown once before leaving the page.
const REDIRECT_DELAY = MESSAGE_INTERVAL * LOADING_MESSAGES.length;

class Login extends React.PureComponent {

    constructor(props)
    {
        super(props);
        // Read once: a navigate() call from componentDidMount is dropped by
        // react-router (withRouter's useNavigate is not active yet), so the
        // no-token redirect is rendered as <Navigate> instead.
        this.hasToken = Boolean(GetCookie("token"));
        this.state = {
            msgIndex: 0,
            opacityMsg: true,
        };
        this.msgInterval = null;
        this.fadeTimeout = null;
        this.redirectTimeout = null;
        this.changeLoadingMsg = this.changeLoadingMsg.bind(this);
    }

    componentDidMount()
    {
        if (!this.hasToken) {
            return;
        }

        this.msgInterval = setInterval(this.changeLoadingMsg, MESSAGE_INTERVAL);
        this.redirectTimeout = setTimeout(() => {
            this.props.router.navigate("/account/dashboard", { replace: true });
        }, REDIRECT_DELAY);
    }

    componentWillUnmount()
    {
        clearInterval(this.msgInterval);
        clearTimeout(this.fadeTimeout);
        clearTimeout(this.redirectTimeout);
    }

    changeLoadingMsg()
    {
        // fade the current message out, swap it, then fade the next one in
        this.setState({ opacityMsg: false });
        clearTimeout(this.fadeTimeout);
        this.fadeTimeout = setTimeout(() => {
            this.setState((prev) => ({
                msgIndex: (prev.msgIndex + 1) % LOADING_MESSAGES.length,
                opacityMsg: true,
            }));
        }, FADE_DURATION);
    }

    render()
    {
        if (!this.hasToken) {
            return <Navigate to="/access/login" replace />;
        }

        const { msgIndex, opacityMsg } = this.state;
        return (
            <div className="app__login__screen" style={{ minHeight: "100vh" }}>
                <div className="app__login__process">
                    <Pulse />
                    <p className={opacityMsg ? "fadeIn" : "fadeOut"}>
                        {LOADING_MESSAGES[msgIndex]}
                    </p>
                </div>
            </div>
        );
    }
}

export default withRouter(Login);
