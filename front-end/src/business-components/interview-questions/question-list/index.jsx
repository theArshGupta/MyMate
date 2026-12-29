import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { INTERVIEW_QUESTIONS } from "../../../constants/interview-questions";
import { QUESTION_GUIDES } from "../../../constants/question-guides";
import { TECH_QUESTIONS } from "../../../constants/tech-questions";
import { Icon } from "../../../shared-components";
import styles from "./style.module.css";

function getGroups(topic) {
  const guide = QUESTION_GUIDES[topic] || [];
  const starter = TECH_QUESTIONS[topic] || [];
  const questions = [...(INTERVIEW_QUESTIONS[topic] || []), ...starter.map(([question, answer]) => ({ question, answer }))];
  if (!questions.length) return guide;
  if (!guide.length) return [{ title: topic + " Interview Questions", items: questions }];

  const groups = [...guide];
  const quizIndex = groups.findIndex(group => group.items[0].options);
  const practice = { title: "More practice", items: questions };
  groups.splice(quizIndex < 0 ? groups.length : quizIndex, 0, practice);
  return groups;
}

export default function QuestionList({ topic, roleIndex }) {
  const [query, setQuery] = useState("");
  const { hash } = useLocation();
  const search = query.toLowerCase().trim();
  const groups = getGroups(topic).map((group, index) => ({
    title: group.title,
    items: group.items.map((item, i) => ({
      ...item, number: i + 1, id: "question-" + (index + 1) + "-" + (i + 1),
    })).filter(item => item.question.toLowerCase().includes(search)),
  })).filter(group => group.items.length);

  return (
    <div className={styles.layout}>
      <aside className={styles.index}>
        <label>
          <Icon name="search" />
          <input type="search" aria-label="Search questions" placeholder="Search questions"
            value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        {groups.map((group, i) => (
          <details key={group.title} open={!!search || i === 0 || group.items.some(item => hash === "#" + item.id)}>
            <summary>{group.title}</summary>
            {group.items.map(item => (
              <NavLink key={item.id} to={"#" + item.id} className={hash === "#" + item.id ? styles.active : ""}>
                {item.number}. &nbsp;{item.question}
              </NavLink>
            ))}
          </details>
        ))}
      </aside>
      <div className={styles.reader}>
        {topic === "JavaScript" && !search && (
          <div className={styles.intro}>
            <p>Brendan Eich created JavaScript in 1995 to make web pages interactive. Today, developers also use it to build servers with Node.js, mobile apps and games.</p>
            <p>Start with data types and scope, or jump to advanced topics such as the event loop and memory management. Test your understanding with the multiple-choice questions at the end.</p>
          </div>
        )}
        {!groups.length && <p role="status">{search ? "No questions match your search." : "Questions are coming soon."}</p>}
        {groups.map(group => (
          <div key={group.title}>
            <h2>{group.title}</h2>
            {group.items.map(item => <Question key={item.id} item={item} />)}
          </div>
        ))}
        <NavLink className={styles.practice} to={roleIndex < 0 ? "/#experts" : "/?role=" + roleIndex + "#experts"}>
          Book a mock interview →
        </NavLink>
      </div>
    </div>
  );
}

function Question({ item }) {
  return (
    <div id={item.id} className={styles.question}>
      <h3>{item.number}. {item.question}</h3>
      {item.answer?.split("\n\n").map((part, i) => {
        const block = part.trim();
        if (/^(var |let |const |function |typeof |console\.|\/\/|class |import |export |Promise\.|async function |app\.|router\.|<!DOCTYPE|<[a-z][^>]*>.*<\/)/i.test(block)) {
          return <pre key={i}><code>{block}</code></pre>;
        }
        return <p key={i}>{block}</p>;
      })}
      {item.note && <p>{item.note}</p>}
      {item.options?.map(option => (
        <label key={option}>
          <input type="radio" name={item.id} value={option} />{option}
        </label>
      ))}
    </div>
  );
}
