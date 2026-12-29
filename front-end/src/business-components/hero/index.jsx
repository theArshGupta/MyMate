import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { questionPath } from "../../utils/question-path";
import InterviewPreview from "./interview-preview";
import StartInterview from "./start-interview";
import styles from "./style.module.css";

const TRACKS = ["Frontend", "Backend", "Full Stack", "System Design", "Data Science", "DevOps"];

export default function Hero({ setPerson }) {
  const [open, setOpen] = useState(false);

  return (
    <div id="home" className={styles.hero}>
      <main className={styles.content}>
        <div className={styles.intro}>
          <div className={styles.live}><span /> Live 1:1 mock interviews</div>
          <h1>
            Nail your<br />next tech<br />
            <span>interview.
              <svg viewBox="0 0 360 20" fill="none" aria-hidden="true">
                <path d="M4 16 Q148 -4 355 11 Q255 7 90 17" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </h1>
          <p>Practice coding, system design, and real project discussions with engineers. Get personal feedback on what to improve before the big day.</p>
          <div className={styles.actions}>
            <button onClick={() => setOpen(true)}>
              Book a mock interview
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 12h16m-7-7 7 7-7 7" />
              </svg>
            </button>
            <NavLink to="/#guide">How it works</NavLink>
          </div>
        </div>
        <InterviewPreview />
      </main>
      <div className={styles.tracks}>
        <div>
          <strong>Practice questions</strong>
          {TRACKS.map(track => <NavLink key={track} to={questionPath(track)}>{track}</NavLink>)}
          <NavLink to="/interview-questions">View all ↗</NavLink>
        </div>
      </div>
      {open && <StartInterview setPerson={setPerson} close={() => setOpen(false)} />}
    </div>
  );
}
