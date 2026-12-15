
import Countdown from "./Countdown";
import Devfolio_Button from "./DevfolioButton";

export default function Hero() {
  return (
    <div className="site">
      <section
        className="body"
        aria-labelledby="electrothon-title"
      >
        <h1 id="electrothon-title">
          ELECTROTHON 9.0
        </h1>

        <h2>Kintsugi of Paragons</h2>

        <div className="devfolio-wrapper" style={{ marginTop: "clamp(32px, 5vw, 64px)" }}>
          <Devfolio_Button />
        </div>
      </section>

      <div className="countdown-wrapper" style={{ marginBottom: "clamp(48px, 9vh, 104px)" }}>
        <Countdown />
      </div>
    </div>
  );
}
