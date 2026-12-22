import { createRoot } from "react-dom/client";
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
import TrueMatchDemo from "./TrueMatchDemo.jsx";

createRoot(document.getElementById("root")).render(<TrueMatchDemo />);
