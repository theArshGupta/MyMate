import React from "react";
import styles from "./style.module.css";

export default function InterviewPreview() {
  return (
    <div className={styles.preview} role="img"
      aria-label="Example of a one-on-one video interview and feedback score">
      <svg className={styles.arrow} viewBox="0 0 120 94" fill="none" aria-hidden="true">
        <path d="M6 12C10 82 95 54 68 29C46 9 16 79 107 78M94 64L111 78L92 89" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className={styles.call}>
        <img className={styles.interviewer} src="/interviewer.jpg" alt="" fetchPriority="high" />
        <div className={styles.timer}><span /> Live <b /> 18:42</div>
        <div className={styles.candidate}>
          <img src="/candidate.jpg" alt="" />
          <span>You</span>
        </div>
        <div className={styles.controls}>
          <svg viewBox="0 0 24 24">
            <rect x="9" y="2" width="6" height="13" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0m-7 7v4m-3 0h6" />
          </svg>
          <svg viewBox="0 0 24 24">
            <rect x="2" y="5" width="13" height="14" rx="3" />
            <path d="m15 10 7-4v12l-7-4" />
          </svg>
          <svg viewBox="0 0 24 24">
            <path d="M2 15v-3Q12 4 22 12v3l-5 2-1-4a14 14 0 0 0-8 0l-1 4z"
              fill="white" strokeWidth="1.4" />
          </svg>
        </div>
      </div>
      <div className={styles.editor}>
        <div>● ● ● <span>solution.js</span></div>
        <code><b>const</b> sum = (a, b) =&gt; a + b;</code>
        <small>✓ All tests passed</small>
      </div>
      <div className={styles.score}>
        <div>Interview score</div>
        <strong>8.6</strong> / 10
        <svg viewBox="0 0 66 40" fill="none" aria-hidden="true">
          <path d="M2 35 15 22 26 27 43 11 51 16 64 3V40H2Z" fill="#e0fbf1" />
          <path d="M2 35 15 22 26 27 43 11 51 16 64 3M53 3H64V14" stroke="#0bb887"
            strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
