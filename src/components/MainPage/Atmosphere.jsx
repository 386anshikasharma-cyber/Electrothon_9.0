/* eslint-disable @next/next/no-img-element -- raw image elements are texture sources for the existing WebGL renderer. */
import shrine from "../../../public/images/forgotten-shrine.webp";
import courtyard from "../../../public/images/temple-courtyard.webp";

export default function Atmosphere(){return <><div className="scene" aria-hidden="true"><img id="base" src={shrine.src} alt=""/><canvas id="depth"/><canvas id="fx"/></div><div className="about-scene" id="aboutScene" aria-hidden="true"><img id="aboutArt" src={courtyard.src} alt=""/><div className="courtyard-haze"/><canvas id="courtyardCanvas" aria-hidden="true"/></div><div className="shade"/><div className="mist-transition" id="mistTransition" aria-hidden="true"/></>}
