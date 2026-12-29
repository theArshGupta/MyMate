import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { Icon } from "../../../shared-components";
import { questionPath } from "../../../utils/question-path";
import styles from "./style.module.css";

const ALIASES = {
  AI: "artificial intelligence",
  LLM: "llms large language models",
  DSA: "data structures and algorithms",
  NLP: "natural language processing",
};

export default function TopicDirectory({ categories, role }) {
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase().replaceAll(".", "");
  const groups = categories.map(({ title, topics }) => ({
    title,
    topics: topics.filter(topic => {
      const keywords = [title, topic, ALIASES[topic]].join(" ").toLowerCase();
      return keywords.replaceAll(".", "").includes(search);
    }),
  })).filter(group => group.topics.length);
  const count = groups.flatMap(group => group.topics).length;

  return (
    <div className={styles.directory}>
      <div className={styles.tools}>
        <label>
          <Icon name="search" />
          <input type="search" aria-label="Search topics" placeholder={role ? "Search " + role + " topics" : "Search topics, e.g. Next.js, AI, LLM"}
            value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        <span role="status">{count} {count === 1 ? "topic" : "topics"}</span>
      </div>
      {!count && <p>No matching topics. <button onClick={() => setQuery("")}>Show all topics</button></p>}
      {groups.map(group => (
        <div key={group.title} className={styles.group}>
          <h2>{group.title}</h2>
          <div className={styles.cards}>
            {group.topics.map(topic => (
              <NavLink key={topic} to={questionPath(topic, role)}>
                {topic}{role && " Questions"}<span aria-hidden="true">→</span>
              </NavLink>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
