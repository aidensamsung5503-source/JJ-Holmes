import { createRoot } from "react-dom/client";
import App from "./App";
import { initExplorer } from "@/lib/theme-explorer";
import "./index.css";
import "./styles/photo-pass.css";
import "./styles/preloader.css";
import "./styles/royal-contrast.css";
import "./styles/readability.css";

// Apply owner-preview theme/hero choice before first paint (no flash).
initExplorer();

createRoot(document.getElementById("root")!).render(<App />);
