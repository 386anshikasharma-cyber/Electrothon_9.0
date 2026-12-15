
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

        <div className="devfolio-wrapper">
          <Devfolio_Button />
        </div>
      </section>

      <div className="countdown-wrapper">
        <Countdown />
      </div>
    </div>
  );
}
