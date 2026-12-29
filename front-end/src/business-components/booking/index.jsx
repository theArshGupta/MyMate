import React from "react";
import styles from "./style.module.css";
import { useState } from "react";
import { NavLink, useLocation, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectUser } from "../../app-store/selectors";
import { useCatalogQuery, useBookingsQuery } from "../../app-store/api";
import { Button, Loading, Select } from "../../shared-components";
import { useSave } from "../../hooks/use-save";
import { SESSION_TYPES } from "../../enumerations";
import { day, fee, formData } from "../../utils";
export default function Booking() {
  const { expertId } = useParams();
  const { state } = useLocation();
  const user = useSelector(selectUser);
  const {
    data: { experts, roles },
  } = useCatalogQuery();
  const { data, error, refetch } = useBookingsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const expert = experts.find((x) => String(x.id) === expertId);
  if (!data) return <Loading error={error} />;
  const old = state?.id ? data.mine.find((x) => x._id === state.id) : null;
  if (!expert || (state?.id && !old))
    return (
      <section>
        Booking unavailable. <NavLink to="/dashboard">My bookings</NavLink>
      </section>
    );
  const person = old || state?.person || {};
  return (
    <section className={styles.booking}>
      <Schedule
        key={expertId}
        {...{ expert, roles, data, old, refetch }}
        initialRole={old?.role ?? state?.role}
        initialKind={old?.kind ?? state?.kind ?? 0}
        person={{ student: user?.name, email: user?.email, ...person }}
      />
    </section>
  );
}
function Schedule({ expert, roles, data, old, refetch, initialRole, initialKind, person }) {
  const [kind, setKind] = useState(initialKind),
    [role, setRole] = useState(Math.max(0, expert.skills.indexOf(initialRole))),
    [date, setDate] = useState(0),
    [slot, setSlot] = useState(""),
    [done, setDone] = useState(false);
  const { save, busy, error } = useSave();
  const dates = Array.from({ length: 14 }, (_, n) => day(n + 1));
  const slots = expert.hours
    .map((h) => dates[date] + " " + h + ":00")
    .filter(
      (s) =>
        !data.busy.some((b) => b.expert === expert.id && b.slot === s) &&
        !data.mine.some((b) => b.slot === s),
    );
  async function submit(e) {
    const body = {
      ...formData(e),
      id: old?._id,
      expert: expert.id,
      role: expert.skills[role],
      kind,
      slot,
    };
    await save("book", body, () => setDone(true));
    refetch();
  }
  if (done)
    return (
      <article>
        <h2>Booking confirmed</h2>
        <p>
          {expert.name} · {slot} IST
        </p>
        <NavLink to="/dashboard">My bookings →</NavLink>
      </article>
    );
  return (
    <article>
      <NavLink to="/#experts">← Interviewers</NavLink>
      <h2>{expert.name}</h2>
      <p>
        {expert.company} · {expert.years} years · {expert.topic}
      </p>
      {!slot ? (
        <>
          <div>Interview role</div>
          <Select
            label="Interview role"
            options={expert.skills.map((n) => roles[n])}
            value={role}
            change={setRole}
          />
          <div>Session</div>
          <Select
            label="Session"
            options={SESSION_TYPES.map(
              (label, i) => label + " · ₹" + fee(expert, i),
            )}
            value={kind}
            change={setKind}
          />
          <div>Date (IST)</div>
          <Select label="Date" options={dates} value={date} change={setDate} />
          <div className="options">
            {slots.length
              ? slots.map((s) => (
                  <button key={s} onClick={() => setSlot(s)}>
                    {s.slice(-5)}
                  </button>
                ))
              : "No slots available. Try another day."}
          </div>
        </>
      ) : (
        <form onSubmit={submit}>
          <b>
            {roles[expert.skills[role]]} · {SESSION_TYPES[kind]}
          </b>
          <p>
            {slot} IST · ₹{fee(expert, kind)}
          </p>
          <button type="button" onClick={() => setSlot("")}>
            Change time
          </button>
          <input
            required
            name="student"
            defaultValue={person.student}
            placeholder="Full name"
          />
          <input
            required
            name="email"
            defaultValue={person.email}
            type="email"
            placeholder="Email address"
          />
          <input
            required
            name="phone"
            defaultValue={person.phone}
            type="tel"
            pattern="[0-9]{10}"
            placeholder="Mobile number (10 digits)"
          />
          <p>
            {expert.sample
              ? "Sample profile — no real meeting."
              : "The interviewer can see your contact details and share a meeting link in My bookings."}{" "}
            No online payment is collected.
          </p>
          <div className="error">{error}</div>
          <Button busy={busy}>
            {old ? "Confirm reschedule" : "Confirm booking"}
          </Button>
        </form>
      )}
    </article>
  );
}
