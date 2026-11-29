import { useState } from "react";
import { CONFIG } from "../config.js";
import Reveal from "./Reveal.jsx";

// Turn a number of seconds into a short, readable duration.
function duration(sec) {
  if (sec < 0.001) return `${(sec * 1000).toFixed(3)} milliseconds`;
  if (sec < 1) return `${sec.toFixed(sec < 0.1 ? 3 : 2)} seconds`;
  if (sec < 60) return `${sec.toFixed(1)} seconds`;
  if (sec < 3600) return `${(sec / 60).toFixed(1)} minutes`;
  if (sec < 86400) return `${(sec / 3600).toFixed(1)} hours`;
  return `${(sec / 86400).toFixed(1)} days`;
}

const usd = (n) => "$" + Math.round(n).toLocaleString("en-US");

/** Visitor types their monthly salary; we show how fast Sheru Bhai earns it. */
export default function RichCalc() {
  const [currency, setCurrency] = useState("INR");
  const [raw, setRaw] = useState("50000");

  const perSecond = CONFIG.netWorth?.perSecond || 1_000_000; // USD per second
  const rate = currency === "INR" ? CONFIG.usdToInr || 84 : 1;
  const monthly = Math.max(0, Number(raw.replace(/[^\d.]/g, "")) || 0);
  const monthlyUsd = monthly / rate;
  const tMonth = monthlyUsd / perSecond;
  const tYear = (monthlyUsd * 12) / perSecond;
  const inBlink = perSecond * 0.3; // a blink is ~0.3 s
  const yearsPerBlink = monthlyUsd > 0 ? inBlink / (monthlyUsd * 12) : 0;
  const sym = currency === "INR" ? "₹" : "$";

  return (
    <section className="block calc" id="reality-check">
      <Reveal className="eyebrow">{CONFIG.calcLabel}</Reveal>
      <Reveal as="h2" className="calc-title">{CONFIG.calcTitle}</Reveal>

      <Reveal className="calc-box">
        <label className="calc-label" htmlFor="salary">Your monthly salary</label>
        <div className="calc-input">
          <div className="calc-cur" role="group" aria-label="Currency">
            {["INR", "USD"].map((c) => (
              <button key={c} type="button" className={currency === c ? "on" : ""} onClick={() => setCurrency(c)}>
                {c === "INR" ? "₹" : "$"}
              </button>
            ))}
          </div>
          <input
            id="salary"
            inputMode="numeric"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder={currency === "INR" ? "50000" : "5000"}
            aria-describedby="calc-out"
          />
        </div>

        <div className="calc-out" id="calc-out" aria-live="polite">
          {monthly > 0 ? (
            <>
              <p className="calc-big">
                Sheru Bhai earns your monthly salary in <b>{duration(tMonth)}</b>.
              </p>
              <ul className="calc-facts">
                <li>Your whole year's salary ({sym}{(monthly * 12).toLocaleString("en-IN")}): <b>{duration(tYear)}</b></li>
                <li>
                  In one blink of your eye he makes <b>{usd(inBlink)}</b>
                  {yearsPerBlink >= 1 ? <>, about <b>{Math.round(yearsPerBlink).toLocaleString("en-US")} years</b> of your salary</> : null}.
                </li>
              </ul>
            </>
          ) : (
            <p className="calc-big muted">Type a number. Sheru Bhai is waiting (he's billing by the millisecond).</p>
          )}
        </div>
        {currency === "INR" && <p className="calc-note">Using ₹{CONFIG.usdToInr || 84} = $1, approximately. All numbers are just for fun.</p>}
      </Reveal>
    </section>
  );
}
