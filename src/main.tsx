import { Intro } from "./Intro";
import { Dock } from "./Dock";
import { Footer } from "./Footer";
import { About } from "./About";
import { Services } from "./Services";
import { Projects } from "./Projects";
import { Skills } from "./Skills";
import { Contact } from "./Contact";
import { Navigation } from "./Navigation";
import { Flight } from "./Flight";
import { useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { effects } from "./effects";
import { startUtilities } from "./utilities";
import { startGame } from "./game";
function Portfolio() {
  useLayoutEffect(effects, []);
  return (
    <>
      <Intro />
      <Navigation name="Srinivas Akella" />
      <main id="top">
        <div className="chapter" id="about">
          <div className="scene">
            <About />
            <Flight leg={0} />
          </div>
        </div>
        <div className="chapter" id="services">
          <div className="scene">
            <Services />
            <Flight leg={1} />
          </div>
        </div>
        <div className="chapter" id="projects">
          <div className="scene">
            <Projects />
            <Flight leg={2} />
          </div>
        </div>
        <div className="chapter" id="skills">
          <div className="scene">
            <Skills />
            <Flight leg={3} />
          </div>
        </div>
        <Contact />
      </main>
      <Dock />
      <Footer />
    </>
  );
}
const app = createRoot(document.getElementById("root")!);
flushSync(() => app.render(<Portfolio />));
startUtilities();
startGame();
