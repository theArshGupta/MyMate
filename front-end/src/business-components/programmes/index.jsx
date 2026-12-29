import React from "react";
import styles from "./style.module.css";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Button } from "../../shared-components";
import { useSave } from "../../hooks/use-save";
import { formData } from "../../utils";
export default function Programmes() {
  const { save, busy, error } = useSave(),
    [sent, setSent] = useState(false);
  return (
    <section className={styles.panel}>
      <h2>College & alumni programmes</h2>
      <p>
        Request a block of interview sessions or invite alumni to mentor
        juniors. To publish a personal profile,{" "}
        <NavLink to="/dashboard/profile">apply as an interviewer</NavLink>.
      </p>
      {sent ? (
        <article>
          Enquiry received. Your request is available to the programme
          administrator.
        </article>
      ) : (
        <form
          onSubmit={(e) => save("request", formData(e), () => setSent(true))}
        >
          <select name="programme">
            <option>College session package</option>
            <option>Join as an alumnus</option>
            <option>Join as an industry expert</option>
          </select>
          College or company
          <input name="organization" required />
          Email
          <input name="email" required type="email" />
          <div className="error">{error}</div>
          <Button busy={busy}>Submit enquiry</Button>
        </form>
      )}
    </section>
  );
}
