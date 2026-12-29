import React from "react";
import styles from "./style.module.css";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { changeSession } from "../../app-store/thunks/session";
import { formData } from "../../utils";
import { Button } from "../../shared-components";
export default function Auth() {
  const [register, setRegister] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const dispatch = useDispatch();
  async function submit(event) {
    const body = formData(event);
    setBusy(true);
    const result = await dispatch(
      changeSession({ action: register ? "register" : "login", body }),
    );
    if (result.error) setError(result.error.message);
    setBusy(false);
  }
  return (
    <section className={styles.auth}>
      <article>
        <h2>{register ? "Create account" : "Welcome back"}</h2>
        <p>
          Manage bookings and feedback across devices. Guest bookings stay on
          this browser when signed out.
        </p>
        <form onSubmit={submit}>
          {register && (
            <>
              Full name
              <input required name="name" autoComplete="name" />
            </>
          )}
          Email
          <input type="email" name="email" required autoComplete="email" />
          Password
          <input
            type="password"
            name="password"
            required
            minLength={10}
            maxLength={128}
            placeholder="At least 10 characters"
            autoComplete={register ? "new-password" : "current-password"}
          />
          <div className="error">{error}</div>
          <Button busy={busy}>{register ? "Register" : "Sign in"}</Button>
        </form>
        <button
          onClick={() => {
            setError("");
            setRegister(!register);
          }}
        >
          {register ? "Sign in instead" : "Create an account →"}
        </button>
      </article>
    </section>
  );
}
