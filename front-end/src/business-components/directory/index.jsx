import CompanyRows from "../company-rows";
import React, { useEffect, useState } from "react";
import styles from "./style.module.css";
import { NavLink, useLocation } from "react-router-dom";
import { CardTrain, Icon } from "../../shared-components";
import { useCatalogQuery } from "../../app-store/api";
import { COMPANIES } from "../../constants/companies";
import { PRODUCTS } from "../../constants/products";
import { fee } from "../../utils";

const RELOADED_KEY = performance.getEntriesByType("navigation")[0]?.type === "reload"
  ? window.history.state?.key || "default"
  : null;

export default function Directory({ person }) {
  const {
    data: { roles, experts },
  } = useCatalogQuery();
  const location = useLocation();
  const [query, setQuery] = useState(""),
    [name, setName] = useState("");
  useEffect(() => {
    // A refresh keeps the previous role in the URL, but should reset the search.
    if (location.key === RELOADED_KEY) {
      setName("");
      return;
    }
    const value = new URLSearchParams(location.search).get("role");
    setName(value !== null ? roles[value] || "" : "");
  }, [location, roles]);
  const params = new URLSearchParams(location.search);
  const target = params.get("target");
  const product = PRODUCTS.find(item => item.slug === params.get("product") && !item.path);
  const kind = product?.kind ?? 0;
  const matches = experts.filter(
    (x) =>
      [x.name, x.company, x.topic, ...x.skills.map(i => roles[i])]
        .join(" ")
        .toLowerCase()
        .includes(name.toLowerCase().trim()),
  );
  return (
    <>
      <section id="companies" className={styles.section}>
        <div className={styles.heading}>
          <div>
            <h2>Practice by company</h2>
            <p>Choose a company to explore interviewers and practice topics.</p>
          </div>
          <label className={styles.search}>
            <Icon name="search" />
            <input
              id="search"
              onChange={(e) => setQuery(e.target.value)}
              type="search"
              value={query}
              placeholder="Search companies"
              aria-label="Search companies"
            />
          </label>
        </div>
        <CompanyRows experts={experts} person={person} query={query} />
      </section>
      <section id="experts" className={styles.section}>
        <div className={styles.heading}>
          <div>
            <h2>{product?.name || "Meet your interviewers"}</h2>
            <p>{target
              ? "No interviewer from " + target + " is listed yet. Explore other experts below."
              : product ? "Choose an expert for your " + product.minutes + "-minute session."
              : "Find an industry professional or a college alum to practice with."}</p>
          </div>
          <label className={styles.search}>
            <Icon name="search" />
            <input
              type="search"
              placeholder="Search by name, company or skill"
              aria-label="Search interviewers by name, company or skill"
              autoComplete="off"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
        </div>
        <CardTrain id="people" filtered={Boolean(name.trim())} empty="No matching experts. Try another search.">
          {matches.map((x) => (
            <article key={x.id} className={styles.card}>
              <div className={styles.profile}>
                <div className={styles.portrait}>
                  {x.image ? <img src={"/" + x.image + ".jpg"} alt="" /> : x.name[0]}
                  {COMPANIES.includes(x.company) && (
                    <img className={styles.logo} src={"/" + x.company.toLowerCase() + ".png"} alt="" />
                  )}
                </div>
                <div>
                  <h3>{x.name}</h3>
                  <span>{x.company} · {x.years} yrs experience</span>
                </div>
              </div>
              <div className={styles.type}>
                <span>{x.alumni ? "Alumni" : "Industry expert"}</span>
                {x.sample && "Sample profile"}
              </div>
              <p>{x.topic}</p>
              <div className={styles.booking}>
                <span><b>₹{fee(x, kind)}</b> / {product?.minutes ?? 60} min</span>
                <NavLink
                  state={{ person, kind, role: roles.indexOf(name) }}
                  to={"/book/" + x.id}
                  aria-label={"View available slots for " + x.name}
                >
                  View slots <span aria-hidden="true">→</span>
                </NavLink>
              </div>
            </article>
          ))}
        </CardTrain>
      </section>
    </>
  );
}
