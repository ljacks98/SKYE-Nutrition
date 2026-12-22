import { createRoot } from "react-dom/client";
import { Amplify } from "aws-amplify";
import { Authenticator } from "@aws-amplify/ui-react";
import "@aws-amplify/ui-react/styles.css";
// Brand type: Montserrat for titles, Inter for everything people read and type.
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "./styles.css";
import "./hover.css";
import Gate from "./Gate.jsx";

// Connect to the Cognito user pool that `sam deploy` created (the values come from .env or the host's settings).
Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: import.meta.env.VITE_USER_POOL_ID,
      userPoolClientId: import.meta.env.VITE_USER_POOL_CLIENT_ID,
      loginWith: { email: true },
      signUpVerificationMethod: "code", // new accounts confirm their email with a code
    },
  },
});

const SignInHeader = () => (
  <div className="signin-brand">
    <h1><img src="/truematch-logo-light.png" alt="TrueMatch Resource Navigator" /></h1>
    <p>Sign in to TrueMatch</p>
  </div>
);
const SignInNote = () => (
  <p className="signin-note">
    Demo system. Use made-up patients only, never real health information.
    Reviewing TrueMatch? Create an account, then request Full demo access.
  </p>
);
const email = { label: "Work email", placeholder: "name@yourclinic.org" };
const formFields = { signIn: { username: email, password: { label: "Password", placeholder: "" } }, signUp: { email } };

// <Authenticator> handles sign-in, creating an account, the first-time password change, MFA and "Forgot your password?".
// Nothing past it renders until someone is signed in. totpIssuer is the name shown in their authenticator app.
createRoot(document.getElementById("root")).render(
  <Authenticator totpIssuer="TrueMatch" formFields={formFields} components={{ Header: SignInHeader, Footer: SignInNote }}>
    {({ signOut }) => <Gate signOut={signOut} />}
  </Authenticator>
);
