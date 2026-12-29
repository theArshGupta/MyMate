import React, { useState } from "react";
import { NavLink, Navigate, useParams } from "react-router-dom";
import { useCatalogQuery } from "../../app-store/api";
import { questionPath, questionSlug, questionCategories } from "../../utils/question-path";
import { ROLE_TOPICS } from "../../constants/role-topics";
import TopicDirectory from "./topic-directory";
import { Icon } from "../../shared-components";
import QuestionList from "./question-list";
import styles from "./style.module.css";

export default function InterviewQuestions() {
  const { slug, roleSlug } = useParams();
  const { data: { roles } } = useCatalogQuery();
  const role = roles.find(name => questionSlug(name) === roleSlug);
  const categories = ROLE_TOPICS[role] || questionCategories(roles);
  const topics = categories.flatMap(group => group.topics);
  const topic = topics.find(name => questionSlug(name) === slug);
  const groups = ROLE_TOPICS[topic];
  const isGuide = topic && !groups;
  if ((roleSlug && !role) || (slug && !topic)) return <Navigate to="/interview-questions" replace />;

  return (
    <div className={styles.page}>
      <div className={styles.banner}>
        <section>
          <div>
            <div className={styles.breadcrumb}>
              <NavLink to="/">Home</NavLink> / <NavLink to="/interview-questions">Interview questions</NavLink>
              {role && <> / <NavLink to={questionPath(role)}>{role}</NavLink></>}
              {topic && " / " + topic}
            </div>
            <h1>{topic && topic + " "}Interview Questions</h1>
            {!topic && <small>Browse by technology or role to find practice questions and answers.</small>}
            {groups && <small>Choose a topic to explore {topic} questions and answers.</small>}
            {topic === "JavaScript" && <small>Last updated: March 24, 2026</small>}
          </div>
          {isGuide && <GuideActions key={topic} />}
        </section>
      </div>
      <section className={styles.body}>
        {isGuide ? (
          <QuestionList key={topic} topic={topic} roleIndex={roles.indexOf(role)} />
        ) : (
          <TopicDirectory key={topic || "all"} categories={groups || categories} role={topic} />
        )}
      </section>
    </div>
  );
}

function GuideActions() {
  const [status, setStatus] = useState("");
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setStatus("Link copied");
    } catch {
      setStatus("Copy the URL from your address bar");
    }
  }
  return (
    <div className={styles.actions}>
      <button onClick={() => window.print()}><Icon name="download" /> Print / Save PDF</button>
      <button onClick={copyLink}>{status || "Copy link"}</button>
    </div>
  );
}
