import React from "react";
import styles from "./style.module.css";
export default function Loading({ error }) {
  return (
    <div className={styles.notice} role="status">
      {error ? (
        <>
          {error.message || "Could not connect."}{" "}
          <button onClick={() => location.reload()}>Try again</button>
        </>
      ) : (
        "Loading…"
      )}
    </div>
  );
}
