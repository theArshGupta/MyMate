import React from "react";
import styles from "./style.module.css";
import { useRef, useEffect } from "react";
export default function Modal({ title, children, close }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
    ref.current.scrollTop = 0;
  }, [title]);
  return (
    <dialog ref={ref} onCancel={close}>
      <button className="close" aria-label="Close" onClick={close}>
        ×
      </button>
      <h2>{title}</h2>
      <div className={styles.body}>{children}</div>
    </dialog>
  );
}
