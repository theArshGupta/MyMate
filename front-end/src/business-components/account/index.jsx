import React from "react";
import styles from "./style.module.css";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, NavLink } from "react-router-dom";
import { selectUser } from "../../app-store/selectors";
import { changeSession, restoreSession } from "../../app-store/thunks/session";
import { useCatalogQuery } from "../../app-store/api";
import { useSave } from "../../hooks/use-save";
import { Button } from "../../shared-components";
import { HOURS } from "../../constants";
import { ACCOUNT } from "../../enumerations";
import { useState } from "react";
export default function Account() {
  const dispatch = useDispatch(),
    user = useSelector(selectUser);
  const {
    data: { roles },
  } = useCatalogQuery();
  const { busy, save, error } = useSave();
  const [message, setMessage] = useState("");
  if (!user) return <Navigate to="/account" replace />;
  const expert = user.role === ACCOUNT.EXPERT;
  const profile = user.profile || {};
  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = {
      ...Object.fromEntries(data),
      fee: Number(data.get("fee")),
      years: Number(data.get("years")),
      alumni: data.has("alumni"),
      skills: data.getAll("skills").map(Number),
      hours: data.getAll("hours").map(Number),
    };
    save(expert ? "availability" : "apply", body, () => {
      dispatch(restoreSession());
      setMessage("Changes saved.");
    });
  }
  return (
    <div className={styles.panel}>
      <h2>{user.name}</h2>
      <p>
        {user.email} · {user.role}
      </p>
      <button
        onClick={() => dispatch(changeSession({ action: "logout", body: {} }))}
      >
        Sign out
      </button>
      {user.role === ACCOUNT.PENDING && (
        <article>Your interviewer application is awaiting review.</article>
      )}
      {user.role === ACCOUNT.ADMIN && (
        <p>
          <NavLink to="/dashboard/admin">Review applications →</NavLink>
        </p>
      )}
      {(user.role === ACCOUNT.STUDENT || expert) && (
        <article>
          <h3>{expert ? "Manage availability" : "Become an interviewer"}</h3>
          {!expert && profile.company && (
            <p>Application not approved. Update your details to reapply.</p>
          )}
          <form onSubmit={submit}>
            {!expert && (
              <>
                Company
                <input required name="company" defaultValue={profile.company} />
                Years of experience
                <input
                  required
                  name="years"
                  type="number"
                  min="0"
                  max="80"
                  defaultValue={profile.years}
                />
                Topics
                <textarea
                  name="topic"
                  required
                  maxLength={300}
                  defaultValue={profile.topic}
                />
                <div>
                  <label>
                    <input
                      type="checkbox"
                      name="alumni"
                      defaultChecked={profile.alumni}
                    />
                    College alumni
                  </label>
                </div>
                <div>Interview roles</div>
                {roles.map((role, i) => (
                  <label key={role}>
                    <input
                      type="checkbox"
                      value={i}
                      name="skills"
                      defaultChecked={profile.skills?.includes(i)}
                    />
                    {role}
                  </label>
                ))}
              </>
            )}
            <p>Daily availability (IST) · uncheck all to pause new bookings.</p>
            {HOURS.map((hour) => (
              <label key={hour}>
                <input
                  type="checkbox"
                  value={hour}
                  name="hours"
                  defaultChecked={(profile.hours || HOURS).includes(hour)}
                />
                {hour}:00
              </label>
            ))}
            <p>Fee for a 60-minute mock (₹)</p>
            <input
              type="number"
              min="100"
              max="50000"
              name="fee"
              required
              defaultValue={profile.fee || 800}
            />
            <small>
              Shorter sessions are priced proportionally. Platform share: 20%.
              No automatic payments or payouts.
            </small>
            <div role="status">{error || message}</div>
            <Button busy={busy}>
              {expert ? "Update availability" : "Apply for review"}
            </Button>
          </form>
        </article>
      )}
    </div>
  );
}
