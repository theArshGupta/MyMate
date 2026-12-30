import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAccount, useAction } from "../../hooks";
import { useRead } from "../../app-store/api";
import { Field, Button, Result, Avatar } from "../../shared-components";
import { money, date } from "../../utils";
import { Pay } from "../payments";
export function Times({ id, value, choose, booking }) {
  const query = useRead(
    booking ? "bookings/" + booking + "/slots" : "availability/" + id,
    { refetchOnMountOrArgChange: true },
  );
  const { zone } = useAccount();
  const [day, set] = useState("");
  const fmt = (t) =>
    date(t, zone, {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  const days = [...new Set(query.data?.map(fmt))];
  return (
    <Result query={query}>
      {(data) =>
        data.length ? (
          <div className="stack">
            <Field
              label={"Choose date · " + zone}
              options={days}
              value={day || days[0]}
              onChange={(e) => {
                set(e.target.value);
                choose("");
              }}
            />
            <div className="row">
              {data
                .filter((t) => fmt(t) === (day || days[0]))
                .map((t) => (
                  <Button
                    key={t}
                    aria-pressed={value === t}
                    tone={value === t ? "" : "outline"}
                    onClick={() => choose(t)}
                  >
                    {date(t, zone, {
                      hour: "numeric",
                      minute: "2-digit",
                      hour12: true,
                    })}
                  </Button>
                ))}
            </div>
          </div>
        ) : (
          <p>No slots available for this service.</p>
        )
      }
    </Result>
  );
}
export default function Booking() {
  const { id, service } = useParams(),
    query = useRead("mentors/" + id),
    { zone } = useAccount(),
    nav = useNavigate();
  const { data: config } = useRead("config");
  const [start, choose] = useState(""),
    [held, set] = useState(null);
  const { run, busy, toast } = useAction();
  async function submit(e) {
    e.preventDefault();
    if (!start) return toast("Select an available time", true);
    const body = new FormData(e.currentTarget);
    body.set("start", start);
    body.set("service", service);
    if (!body.get("resume")?.size) body.delete("resume");
    if (body.get("resume")?.size > 5242880)
      return toast("PDF exceeds 5 MB", true);
    const b = await run("bookings", body);
    if (b) {
      set(b);
      window.scrollTo(0, 0);
    }
  }
  if (held)
    return (
      <div className="panel narrow stack">
        <h1>Complete checkout</h1>
        <strong>
          {held.title} · {money(held.price)}
        </strong>
        <p>
          {date(held.start, zone)} · {zone}
        </p>
        <Pay booking={held} />
        <Button tone="outline" onClick={() => nav("/bookings")}>
          My bookings
        </Button>
      </div>
    );
  return (
    <Result query={query}>
      {(x) => {
        const item = x.services.find((s) => s._id === service);
        if (!item) return <p>This service is unavailable.</p>;
        const mock = item.category === "Mock interview";
        return (
          <form className="narrow stack" onSubmit={submit}>
            <h1>Book a session</h1>
            <div className="panel stack">
              <div className="row">
                <Avatar person={x} />
                <div>
                  <h2>{item.title}</h2>
                  <p>
                    {x.name} · {item.duration} min · {money(item.price)}
                  </p>
                </div>
              </div>
              <Times id={service} value={start} choose={choose} />
            </div>
            <div className="panel stack">
              <h2>Session details</h2>
              {mock && (
                <>
                  <div className="grid">
                    <Field required label="Target role" name="role" />
                    <Field required label="Experience level" name="level" />
                  </div>
                  <Field label="Target company (optional)" name="company" />
                  <Field
                    label="Job description (optional)"
                    name="description"
                    as="textarea"
                  />
                  <Field label="Focus topics" required name="topics" />
                </>
              )}
              <Field
                label={
                  "Résumé PDF · 5 MB max " +
                  (mock ? "(required)" : "(optional)")
                }
                name="resume"
                type="file"
                accept="application/pdf"
                required={mock}
              />
              <Field
                label="Instructions for your mentor"
                name="instructions"
                as="textarea"
              />
              <p>
                Demo only. Use a sample résumé.{" "}
                {config?.mode === "simulation"
                  ? "Checkout is simulated. No money moves."
                  : "Razorpay test mode only."}{" "}
                {!config?.google && "Google Meet is not configured. "}{" "}
                {!config?.smtp && "Email is not configured. "}Cancel at least{" "}
                {config?.cutoff} hours in advance for a full refund. Later
                cancellations require review.
              </p>
              <label>
                <input
                  name="disclosure"
                  type="checkbox"
                  value="true"
                  required
                />{" "}
                I understand recordings are unavailable in this demo.
              </label>
              {config?.mode === "razorpay" && !config.razorpay && (
                <p role="alert">
                  Razorpay test keys and webhook secret are missing. Configure
                  backend/.env before checkout.
                </p>
              )}
              <Button
                type="submit"
                disabled={
                  busy ||
                  !config ||
                  (config.mode === "razorpay" && !config.razorpay)
                }
              >
                Reserve for 10 minutes · {money(item.price)}
              </Button>
            </div>
          </form>
        );
      }}
    </Result>
  );
}
