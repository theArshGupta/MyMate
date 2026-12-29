import React from "react";
import styles from "./style.module.css";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useCatalogQuery } from "../../app-store/api";
import { SESSION_TYPES } from "../../enumerations";
import { useSave } from "../../hooks/use-save";
import { formData, download } from "../../utils";
import { Button } from "../../shared-components";
export default function SessionCard({ booking, host, now }) {
  const {
    data: { experts, roles },
  } = useCatalogQuery();
  const { save, busy, error } = useSave();
  const [message, setMessage] = useState("");
  const {
    expert,
    slot,
    price,
    student,
    role,
    kind,
    link,
    feedback,
    rating,
    _id: id,
  } = booking;
  const person = experts.find((x) => x.id === expert);
  const upcoming = slot > now;
  function submit(event, path) {
    const body = formData(event);
    if (body.score) body.score = Number(body.score);
    if (body.rating) body.rating = Number(body.rating);
    save(path, { id, ...body }, () => setMessage("Saved successfully."));
  }
  return (
    <article className={styles.card}>
      <b>
        {host ? student : person?.name} · {roles[role]} · {SESSION_TYPES[kind]}
      </b>
      <p>
        {slot} IST · ₹{price} ·{" "}
        {feedback ? "Reviewed" : upcoming ? "Upcoming" : "Past"}{" "}
        {person?.sample ? " · Sample" : ""}
      </p>
      {host && (
        <p>
          {booking.email} · +91 {booking.phone} · Your share ₹
          {(price - booking.commission).toFixed(2)}{" "}
          {booking.paidAt ? "(paid)" : "(unpaid)"}
        </p>
      )}
      {!host && booking.receivedAt && <p>Payment received · ₹{price}</p>}
      {link && !feedback && (
        <NavLink to={link} target="_blank" rel="noopener noreferrer">
          Join meeting ↗
        </NavLink>
      )}
      {!host && upcoming && (
        <div>
          <NavLink to={"/book/" + expert} state={{ id }}>
            Reschedule
          </NavLink>
          <button
            disabled={busy}
            onClick={() => {
              if (confirm("Cancel this booking?")) save("cancel", { id });
            }}
          >
            Cancel
          </button>
        </div>
      )}
      {host && !feedback && (
        <form onSubmit={(e) => submit(e, "meeting")}>
          Meeting link
          <input
            type="url"
            required
            name="link"
            defaultValue={link}
            placeholder="Google Meet, Jitsi or Zoom URL"
          />
          <Button busy={busy}>Share link</Button>
        </form>
      )}
      {host && !upcoming && (
        <form onSubmit={(e) => submit(e, "feedback")}>
          Score out of 10
          <input
            name="score"
            type="number"
            min="1"
            max="10"
            required
            defaultValue={feedback?.score}
          />
          <textarea
            required
            name="strength"
            placeholder="What went well?"
            defaultValue={feedback?.strength}
          />
          <textarea
            required
            name="exercise"
            placeholder="Specific follow-up exercise"
            defaultValue={feedback?.exercise}
          />
          <Button busy={busy}>Publish feedback</Button>
        </form>
      )}
      {feedback && !host && (
        <div>
          <h3>Feedback · {feedback.score}/10</h3>
          <p>{feedback.strength}</p>
          <b>Practice next</b>
          <p>{feedback.exercise}</p>
          <button
            onClick={() =>
              download(
                [
                  slot,
                  feedback.score + "/10",
                  feedback.strength,
                  feedback.exercise,
                ].join("\n"),
              )
            }
          >
            Download feedback ↓
          </button>
          <form onSubmit={(e) => submit(e, "rate")}>
            <select
              aria-label="Rating"
              name="rating"
              defaultValue={rating || 5}
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} / 5 stars
                </option>
              ))}
            </select>
            <Button busy={busy}>Rate session</Button>
          </form>
        </div>
      )}
      {rating && <p>Student rating: {rating}/5</p>}
      <div role="status">{error || message}</div>
    </article>
  );
}
