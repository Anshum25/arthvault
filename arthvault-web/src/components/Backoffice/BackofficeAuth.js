import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { GetCookie } from "../../exports/CookieManagement";
import ServerRequest from "../../exports/ServerRequest";

// Guards backoffice screens. Without a valid back_token the user is sent to
// the backoffice login screen. Every outcome of the check (no cookie, error
// body, unreachable server) must end the loading state, otherwise the guard
// keeps rendering null and the page stays blank.
function BackofficeAuth({ children }) {
  const [loading, setLoading] = useState(true);
  const [redirect, setRedirect] = useState(false);

  useEffect(() => {
    let active = true;

    function deny() {
      if (!active) return;
      setLoading(false);
      setRedirect(true);
    }

    const token = GetCookie("back_token");
    if (!token) {
      deny();
      return undefined;
    }

    ServerRequest({
      method: "GET",
      url: `/backoffice/auth`,
    })
      .then((data) => {
        if (!active) return;
        if (data && !data.error) {
          setLoading(false);
        } else {
          deny();
        }
      })
      .catch(deny);

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return null;
  }
  if (redirect) {
    return <Navigate to="/backoffice/login" replace />;
  }
  return children;
}

export default BackofficeAuth;
