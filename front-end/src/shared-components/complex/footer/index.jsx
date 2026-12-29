import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { PRODUCTS } from "../../../constants/products";
import { getCompanies } from "../../../utils/companies";
import { questionCategories, questionPath } from "../../../utils/question-path";
import Modal from "../../fundamental/modal";
import styles from "./style.module.css";

const SOCIALS = [
  ["LinkedIn", "https://www.linkedin.com/company/myanatomy/"],
  ["Instagram", "https://www.instagram.com/myanatomyoffical/"],
  ["YouTube", "https://www.youtube.com/@Myanatomy"],
  ["X", "https://x.com/MyAnatomyMA"],
];

const POLICIES = {
  "Privacy Policy": "Interview Connect stores your account, booking details, programme requests and feedback in MongoDB. Cookies identify your browser and signed-in session. Assigned interviewers can see your booking contact details. External meeting and social sites have their own privacy policies.",
  "Terms of Service": "Use sessions for interview practice only. Sample profiles do not provide live meetings. Interviewers act independently of their employers. Bookings do not guarantee referrals or employment. The site does not collect online payments. You can reschedule or cancel before the session starts.",
};

export default function Footer({ roles, experts }) {
  const [policy, setPolicy] = useState("");
  const { pathname } = useLocation();
  const companies = getCompanies(experts);
  const topics = questionCategories(roles).flatMap(group => group.topics);
  const support = [["How it works", "/#guide"], ["FAQs", "/#faq"]];
  if (pathname !== "/") support.push(["Sample report", "/resources#report"]);

  const columns = [
    ["Products", PRODUCTS.map(product => [product.name, product.path || "/?product=" + product.slug + "#experts"])],
    ["Mock interviews", roles.map((role, i) => [role, "/?role=" + i + "#experts"])],
    ["Companies", companies.slice(0, 8).map(company => [company.name, company.to])],
    ["Questions", ["JavaScript", ...roles].map(topic => [topic, questionPath(topic)])],
    ["MyMate", [
      ["Find an interviewer", "/#experts"],
      ["My bookings", "/dashboard"],
      ["Become an interviewer", "/dashboard/profile"],
      ["College & alumni", "/programmes"],
      ["All companies", "/#companies"],
      ["All questions", "/interview-questions"],
    ]],
    ["Support", support],
  ];

  return (
    <footer className={styles.footer}>
      <div className={styles.columns}>
        {columns.map(([title, links]) => (
          <div key={title}>
            <h3>{title}</h3>
            {links.map(([label, path]) => <NavLink key={label} to={path}>{label}</NavLink>)}
          </div>
        ))}
        <div>
          <h3>Legal</h3>
          {Object.keys(POLICIES).map(label => (
            <button key={label} onClick={() => setPolicy(label)}>{label}</button>
          ))}
        </div>
        <div>
          <h3>Social</h3>
          {SOCIALS.map(([label, url]) => (
            <NavLink key={label} to={url} target="_blank" rel="noopener noreferrer">{label}</NavLink>
          ))}
        </div>
      </div>
      <div className={styles.directory}>
        <h3>Find an expert</h3>
        {companies.map(company => (
          <NavLink key={company.name} to={company.to}>{company.name} mock interviews</NavLink>
        ))}
      </div>
      <div className={styles.directory}>
        <h3>Explore interview questions</h3>
        {topics.map(topic => <NavLink key={topic} to={questionPath(topic)}>{topic}</NavLink>)}
      </div>
      <div className={styles.bottom}>
        <NavLink to="/">MyMate by MyAnatomy</NavLink>
        <span>© {new Date().getFullYear()} MyAnatomy</span>
      </div>
      {policy && <Modal title={policy} close={() => setPolicy("")}><p>{POLICIES[policy]}</p></Modal>}
    </footer>
  );
}
