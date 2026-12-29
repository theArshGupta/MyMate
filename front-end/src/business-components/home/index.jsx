import styles from "./style.module.css";
import React from "react";
import { useState } from "react";
import { NavLink } from "react-router-dom";

import { FAQ } from "../../constants";
import { PRODUCTS } from "../../constants/products";
import Hero from "../hero";
import Directory from "../directory";
export default function Home() {
  const [person, setPerson] = useState({});
  return (
    <div>
      <Hero setPerson={setPerson} />
      <Directory person={person} />
      <section className={styles.products}>
        <h2>What do you want to work on?</h2>
        <div>
          {PRODUCTS.map(product => (
            <NavLink key={product.slug} to={product.path || "/?product=" + product.slug + "#experts"}>
              <small>{product.minutes ? product.minutes + " min · 1:1" : "Peer learning"} <span aria-hidden="true">↗</span></small>
              <h3>{product.name}</h3>
              <p>{product.description}</p>
            </NavLink>
          ))}
        </div>
      </section>
      <section id="guide" className={styles.guide}>
        <h2>How it works</h2>
        <ol className={styles.steps}>
          <li>
            <h3>Choose an interviewer</h3>
            <p>Compare experience, fees and focus areas to find someone who knows your role.</p>
          </li>
          <li>
            <h3>Practise live</h3>
            <p>Book a time in IST. Bring your résumé and be ready to walk through a project.</p>
          </li>
          <li>
            <h3>Review your feedback</h3>
            <p>Use your scorecard to pick one skill to practise before your next interview.</p>
          </li>
        </ol>
      </section>
      <section id="faq" className={styles.faq}>
        <h2>Frequently asked questions</h2>
        <div>
          {FAQ.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
          <NavLink to="/programmes">College &amp; alumni programme form →</NavLink>
        </div>
      </section>
    </div>
  );
}
