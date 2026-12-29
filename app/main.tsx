import { createRoot } from "react-dom/client";
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource-variable/dm-sans";
import "./globals.css";
import Page from "./page";

createRoot(document.getElementById("app")!).render(<Page />);
