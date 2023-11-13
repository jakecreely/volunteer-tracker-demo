import { Auth0Provider } from "@auth0/auth0-react";
import React from "react";
import { useNavigate } from "react-router-dom";

export const Auth0ProviderWithHistory = ({ children }) => {
  const history = useNavigate();

  const domain = process.env.REACT_APP_AUTH0_DOMAIN;
  const clientId = process.env.REACT_APP_AUTH0_CLIENT_ID;
  const redirectUri = process.env.REACT_APP_AUTH0_CALLBACK_URL;
  const audience = process.env.REACT_APP_AUTH0_AUDIENCE;

  const onRedirectCallback = (appState) => {
    history.push(appState?.returnTo || window.location.pathname);
  };

  if (!(domain && clientId && audience)) {
    return null;
  }

  return (
    <Auth0Provider
      domain={domain}
      clientId={clientId}
      redirectUri={redirectUri}
      onRedirectCallback={onRedirectCallback}
      audience={audience}
      scope={'openid profile email read:training	read:roles	read:documents	read:awards	generate:award-autofill	delete:volunteer	delete:training	delete:roles	delete:documents	delete:awards	read:volunteer	read:volunteers	refresh:awards	refresh:training	view:outstanding-documents	view:upcoming-awards	view:upcoming-birthdays	view:upcoming-training	write:awards	write:documents	write:roles	write:training	write:volunteer read:mailing-list write:mailing-list delete:mailing-list'}
      cacheLocation="localstorage"
      useRefreshTokens="true"
    >
      {children}
    </Auth0Provider>
  );
};