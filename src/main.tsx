import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.tsx";
import { AppProvider } from "./contexts/AppContext.tsx";

// Demande #53 : aperçu des deux propositions de titres (?titres=1 ou ?titres=2).
// Sans paramètre, la landing page reste inchangée tant qu'Antoine n'a pas choisi.
const titresProposal = new URLSearchParams(window.location.search).get("titres");
if (titresProposal === "1" || titresProposal === "2") {
  document.documentElement.dataset.titres = titresProposal;
}

const rootElement = document.getElementById("root");

if (!rootElement) {
  console.error("Failed to find root element");
} else {
  createRoot(rootElement).render(
    <StrictMode>
      <HelmetProvider>
        <BrowserRouter>
          <AppProvider>
            <App />
          </AppProvider>
        </BrowserRouter>
      </HelmetProvider>
    </StrictMode>,
  );
}
