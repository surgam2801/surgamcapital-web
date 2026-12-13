import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/i18n";
import { App } from "@/App";
import { firebaseAuthEnabled, initFirebase } from "@/lib/firebase";
import { watchFirebaseSession } from "@/lib/auth/firebase-auth";

void initFirebase();
if (firebaseAuthEnabled) watchFirebaseSession();

const root = document.getElementById("root");
if (!root) throw new Error("#root element missing from index.html");

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
