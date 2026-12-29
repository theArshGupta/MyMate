import React from "react";
import styles from "./style.module.css";
export default function Button({ children, busy, ...props }) {
  return (
    <button className={styles.button} disabled={busy} {...props}>
      {busy ? "Please wait…" : children}
    </button>
  );
}
