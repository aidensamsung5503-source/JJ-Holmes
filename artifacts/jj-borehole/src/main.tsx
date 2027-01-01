import { createRoot } from "react-dom/client";
import App from "./App";
import { initExplorer } from "@/lib/theme-explorer";
import { initBentoPolish } from "@/lib/bento-polish";
import "./index.css";
import "./styles/photo-pass.css";
import "./styles/preloader.css";
import "./styles/royal-contrast.css";
import "./styles/readability.css";
import "./styles/glass.css";
import "./styles/hero-blend.css";

// Apply owner-preview theme/hero choice before first paint (no flash).
initExplorer();
initBentoPolish();

createRoot(document.getElementById("root")!).render(<App />);
