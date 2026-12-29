import React from "react";
import { NavLink } from "react-router-dom";
import { CardTrain } from "../../shared-components";
import { getCompanies } from "../../utils/companies";
import styles from "./style.module.css";

export default function CompanyRows({ experts, person, query }) {
  const companies = getCompanies(experts);

  function card({ name, logo, to }) {
    return (
      <NavLink key={name} className={styles.company} to={to} state={{ person }}>
        {logo ? <img src={logo} alt="" /> : <span>{name[0]}</span>}
        <b>{name}</b>
      </NavLink>
    );
  }

  if (query.trim()) {
    const results = companies.filter(({ name }) =>
      name.toLowerCase().includes(query.trim().toLowerCase())
    );
    if (!results.length) return <p role="status">No companies found. Try another search.</p>;
    return <div className={styles.results}>{results.map(card)}</div>;
  }

  return (
    <div className={styles.rows}>
      <CardTrain id="list">{companies.slice(0, 8).map(card)}</CardTrain>
      <CardTrain id="more-companies" reverse>{companies.slice(8).map(card)}</CardTrain>
    </div>
  );
}
