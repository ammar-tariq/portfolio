"use client";
import { useEffect, useRef, useState } from "react";
import { Check, RotateCcw } from "lucide-react";

const classes = [
  { time: "6:00 pm", name: "Pottery basics", left: 4 },
  { time: "7:30 pm", name: "Glazing workshop", left: 2 },
  { time: "9:00 pm", name: "Open studio", left: 6 },
];
const earlier = [
  { who: "Sana K.", time: "6:00 pm" },
  { who: "Daniel R.", time: "7:30 pm" },
];
const steps = ["Book a class on the phone", "Confirm it from the dashboard", "The customer sees it at once"];

/** A small booking product with sample data. Nothing leaves the page. */
export function ProductDemo() {
  const [pick, setPick] = useState(1);
  const [step, setStep] = useState(0);
  const confirm = useRef<HTMLButtonElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);
  const chosen = classes[pick];
  const booked = step > 0;
  const done = step === 2;
  // The button just pressed is gone, so keyboard focus goes to the next one.
  useEffect(() => {
    if (!moved.current) return;
    (step === 1 ? confirm : step === 2 ? again : undefined)?.current?.focus({ preventScroll: true });
  }, [step]);
  function go(next: number) {
    moved.current = true;
    setStep(next);
  }
  const log = [
    { on: booked, call: "POST /bookings", result: "Saved to the database" },
    { on: booked, call: "Dashboard", result: "New booking shown to staff" },
    { on: done, call: "PATCH /bookings/104", result: "Marked as confirmed" },
    { on: done, call: "Notification", result: "Sent to the customer" },
  ];
  return (
    <section className="demo-section" id="full-stack">
      <div className="section-head">
        <div>
          <span className="folio-label">Try it</span>
          <h2>One engineer for the whole product</h2>
          <p>
            Your customers see a screen. Behind it, a backend has to save what they did and your team has to
            act on it. I build all three. Here’s a small booking product to show how they connect.
          </p>
        </div>
      </div>
      <div className="demo">
        <ol className="demo-steps">
          {steps.map((text, i) => (
            <li key={text} aria-current={i === step ? "step" : undefined} data-done={i < step || done}>
              {text}
            </li>
          ))}
        </ol>
        <div className="demo-stage">
          <div className="demo-phone" role="group" aria-label="Customer’s phone">
            <span className="demo-tag">Customer’s app</span>
            <div className="demo-screen">
              <strong className="demo-title">{booked ? "Your booking" : "Tonight’s classes"}</strong>
              {booked ? (
                <div className="demo-ticket" data-done={done}>
                  <span>{chosen.time}</span>
                  <strong>{chosen.name}</strong>
                  <em aria-live="polite">{done ? "Confirmed. See you tonight." : "Waiting for the studio"}</em>
                </div>
              ) : (
                <fieldset>
                  <legend className="sr-only">Choose a class</legend>
                  {classes.map((item, i) => (
                    <label key={item.name}>
                      <input type="radio" name="demo-class" checked={pick === i} onChange={() => setPick(i)} />
                      <span>
                        <b>{item.name}</b>
                        {item.time} · {item.left} places left
                      </span>
                    </label>
                  ))}
                </fieldset>
              )}
              {step === 0 && (
                <button type="button" className="demo-button" onClick={() => go(1)}>
                  Book this class
                </button>
              )}
              {done && (
                <button type="button" ref={again} className="demo-button demo-quiet" onClick={() => go(0)}>
                  <RotateCcw aria-hidden /> Start again
                </button>
              )}
            </div>
          </div>
          <div className="demo-api" role="group" aria-label="Backend">
            <span className="demo-tag">Backend</span>
            <ul>
              {log.map((line) => (
                <li key={line.call} data-on={line.on}>
                  <code>{line.call}</code>
                  <span>{line.result}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="demo-desk" role="group" aria-label="Team dashboard">
            <span className="demo-tag">Your team’s dashboard</span>
            <div className="demo-window">
              <div className="demo-bar" aria-hidden>
                <i />
                <i />
                <i />
              </div>
              <div className="demo-dash">
                <div className="demo-dash-head">
                  <strong className="demo-title">Tonight’s bookings</strong>
                  <span>
                    {step === 1 ? "1 waiting" : "All confirmed"}
                  </span>
                </div>
                <ul>
                  {booked && (
                    <li className="demo-new">
                      <span>
                        <b>New customer</b>
                        {chosen.name}, {chosen.time}
                      </span>
                      {done ? (
                        <em>
                          <Check aria-hidden /> Confirmed
                        </em>
                      ) : (
                        <button type="button" ref={confirm} className="demo-button" onClick={() => go(2)}>
                          Confirm
                        </button>
                      )}
                    </li>
                  )}
                  {earlier.map((row) => (
                    <li key={row.who}>
                      <span>
                        <b>{row.who}</b>
                        {classes.find((c) => c.time === row.time)?.name}, {row.time}
                      </span>
                      <em>
                        <Check aria-hidden /> Confirmed
                      </em>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
        <p className="demo-note">A demo with sample data. Nothing you do here is sent or saved.</p>
      </div>
    </section>
  );
}
