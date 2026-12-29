import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCatalogQuery } from "../../../app-store/api";
import { Icon, Modal } from "../../../shared-components";
import { formData } from "../../../utils";
import styles from "./style.module.css";

export default function StartInterview({ setPerson, close }) {
  const [role, setRole] = useState(0);
  const { data: { roles } } = useCatalogQuery();
  const navigate = useNavigate();

  function find(event) {
    setPerson(formData(event));
    close();
    navigate("/?role=" + role + "#experts");
  }

  return (
    <Modal title="Book a mock interview" close={close}>
      <form id="start" className={styles.form} onSubmit={find}>
        <div className={styles.heading}>Select your role</div>
        <div className={styles.roles}>
          {roles.map((name, index) => (
            <button key={name} type="button" aria-pressed={role === index}
              onClick={() => setRole(index)}>
              {name}
            </button>
          ))}
        </div>
        <label>
          <Icon name="user" />
          <input name="student" placeholder="Full name" aria-label="Full name"
            autoComplete="name" required pattern=".*\S.*" />
        </label>
        <label>
          <Icon name="mail" />
          <input name="email" type="email" placeholder="Email address"
            aria-label="Email address" autoComplete="email" required />
        </label>
        <label>
          <Icon name="phone" />
          <span className={styles.countryCode}>+91</span>
          <input name="phone" type="tel" autoComplete="tel-national" placeholder="Mobile number"
            aria-label="Mobile number" required pattern="[0-9]{10}" title="Enter 10 digits" />
        </label>
        <button className={styles.submit}>Find my interviewer →</button>
        <small><Icon name="shield" /> No payment required to explore</small>
      </form>
    </Modal>
  );
}
