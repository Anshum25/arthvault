import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { GetCookie } from "../../exports/CookieManagement";
import ServerRequest from "../../exports/ServerRequest";

function AdminAuth({ children }) {
  const [loading, setLoading] = useState(true);
  const [redirect, setRedirect] = useState(false);

  useEffect(() => {
    try {
      const token = GetCookie("admin_token");

      async function CheckToken() {
        const data = await ServerRequest({
          method: "GET",
          url: `/access/checkadmin?token=${token}`,
        });
        return data;
      }

      if (!token) {
        setLoading(false);
        setRedirect(true);
        return;
      }

      CheckToken()
        .then((data) => {
          if (data && !data.error) {
            setLoading(false);
          } else {
            setLoading(false);
            setRedirect(true);
          }
        })
        .catch(() => {
          setLoading(false);
          setRedirect(true);
        });
    } catch (e) {
      setLoading(false);
      setRedirect(true);
    }
  }, []);

  if (loading) {
    return null;
  }
  if (redirect) {
    return <Navigate to="/404" />;
  }
  return children;
}

export default AdminAuth;
