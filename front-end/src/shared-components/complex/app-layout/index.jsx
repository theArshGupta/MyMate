import { questionPath, questionTopics } from "../../../utils/question-path";
import Footer from "../footer";
import React from "react";
import styles from "./style.module.css";
import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectUser } from "../../../app-store/selectors";
import { useCatalogQuery } from "../../../app-store/api";
import { getCompanies } from "../../../utils/companies";
import { PRODUCTS } from "../../../constants/products";
const NAV_ITEMS = ["Companies", "Interview questions", "Our Products", "Interview guide"];
export default function AppLayout({ children }) {
  const [open, setOpen] = useState("");
  const location = useLocation();
  const user = useSelector(selectUser);
  const {
    data: { roles, experts },
  } = useCatalogQuery();
  useEffect(() => {
    setOpen("");
    if (location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [location]);
  useEffect(() => {
    function hide(e) {
      if (e.key === "Escape" || !e.target.closest?.("nav")) setOpen("");
    }
    document.addEventListener("pointerdown", hide);
    document.addEventListener("keydown", hide);
    return () => {
      document.removeEventListener("pointerdown", hide);
      document.removeEventListener("keydown", hide);
    };
  }, []);
  const resources = (
    <>
      {!user && <NavLink to="/account">Sign in</NavLink>}
      <NavLink to="/#guide">How it works</NavLink>
      <NavLink to="/interview-questions">Practice questions</NavLink>
      {location.pathname !== "/" && <NavLink to="/resources#report">Sample report</NavLink>}
      <NavLink to="/#faq">FAQs</NavLink>
      <NavLink to="/programmes">College & alumni</NavLink>
    </>
  );
  const menus = {
    "Interview questions": (
      <>
        {questionTopics(roles).map(topic => (
          <NavLink key={topic} to={questionPath(topic)}>{topic} Interview Questions</NavLink>
        ))}
        <NavLink className={styles.allTopics} to="/interview-questions">
          View more <span aria-hidden="true">→</span>
        </NavLink>
      </>
    ),
    "Our Products": PRODUCTS.map(product => (
      <NavLink key={product.slug} to={product.path || "/?product=" + product.slug + "#experts"}>
        {product.name}
      </NavLink>
    )),
    "Companies": (
      <>
        {getCompanies(experts).map(({ name, logo, to }) => (
          <NavLink key={name} to={to}>
            {logo ? <img src={logo} alt="" /> : <span>{name[0]}</span>}
            {name}
          </NavLink>
        ))}
        <NavLink className={styles.more} to="/#companies">And many more →</NavLink>
      </>
    ),
    "Interview guide": resources,
    Mobile: NAV_ITEMS.map(name => (
      <button key={name} onClick={() => setOpen(name)}>{name} →</button>
    )),
  };
  return (
    <div className={styles.layout}>
      <header className={location.pathname === "/" ? styles.landing : ""}>
        <nav onPointerLeave={event => {
          if (event.pointerType === "mouse") setOpen("");
        }}>
          <NavLink to="/" className={styles.brand} onPointerEnter={() => setOpen("")}>
            <svg width="40" height="38" viewBox="0 0 40 38" fill="none" aria-hidden="true">
              <path d="M4 31V7L19 24 35 7V31" stroke="#304fe8" strokeWidth="7" strokeLinejoin="round" />
              <path d="M13 32L20 24 27 32" stroke="#20c6a0" strokeWidth="6" />
            </svg>
            <div className={styles.wordmark}>
              MyMate
              <small>by MyAnatomy</small>
            </div>
          </NavLink>
          <div id="links" className={styles.links}>
            {NAV_ITEMS.map((name) => (
              <button key={name} aria-expanded={open === name}
                onPointerEnter={event => {
                  if (event.pointerType === "mouse") setOpen(name);
                }}
                onClick={() => setOpen(name)}>
                {name} <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true"><path d="M2 2l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            ))}
          </div>
          <NavLink to="/#experts" className={styles.experts} onPointerEnter={() => setOpen("")}>
            Find an expert
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3 13 13 3M4 3h9v9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </NavLink>
          <button className={styles.mobile} aria-expanded={!!open} aria-label="Menu"
            onClick={() => setOpen(open ? "" : "Mobile")}>
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
              <path d={open ? "M4 4 18 18M18 4 4 18" : "M2 5h18M2 11h18M2 17h18"}
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
          {open && <div id="drop" className={styles.dropdown} data-menu={open}>{menus[open]}</div>}
        </nav>
      </header>
      <div className={styles.page}>{children}</div>
      <Footer roles={roles} experts={experts} />
    </div>
  );
}
