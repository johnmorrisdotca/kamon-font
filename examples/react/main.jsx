import "@johnmorrisdotca/kamon-font";
import { codepoints } from "@johnmorrisdotca/kamon-font/codepoints";
import { createRoot } from "react-dom/client";

function Crest({ id, label }) {
  return (
    <span role="img" aria-label={label} style={{ fontFamily: "Kamon Crests", fontSize: "8rem" }}>
      {codepoints[id].character}
    </span>
  );
}

createRoot(document.getElementById("app")).render(<Crest id="mitsuba-aoi" label="Three hollyhock leaves" />);
