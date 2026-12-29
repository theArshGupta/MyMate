import React from "react";
import styles from "./style.module.css";
import { Routes, Route, NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectUser } from "../../app-store/selectors";
import { useBookingsQuery } from "../../app-store/api";
import { Loading, Sidebar } from "../../shared-components";
import { ACCOUNT } from "../../enumerations";
import Account from "../account";
import Admin from "../admin";
import SessionCard from "../session-card";
export default function Dashboard() {
  const user = useSelector(selectUser);
  const { data, error, refetch } = useBookingsQuery(undefined, {
    refetchOnMountOrArgChange: true,
    pollingInterval: 60000,
  });
  if (!data) return <Loading error={error} />;
  function list(items, host = false) {
    return (
      <div>
        <div className={styles.heading}>
          <h2>{host ? "Interview sessions" : "My bookings"}</h2>
          <button onClick={refetch}>Refresh ↻</button>
        </div>
        {!user && (
          <p>
            Guest bookings are visible in this browser.{" "}
            <NavLink to="/account">Sign in</NavLink> before booking to access
            new sessions across devices.
          </p>
        )}
        {!items.length ? (
          <article>
            No sessions yet.{" "}
            <NavLink to="/#experts">Explore interviewers →</NavLink>
          </article>
        ) : (
          items.map((item) => (
            <SessionCard
              key={item._id}
              booking={item}
              host={host}
              now={data.now}
            />
          ))
        )}
      </div>
    );
  }
  return (
    <section className={styles.panel}>
      <Sidebar user={user} />
      <Routes>
        <Route path="profile" element={<Account />} />
        {user?.role === ACCOUNT.EXPERT && (
          <Route path="sessions" element={list(data.assigned, true)} />
        )}
        {user?.role === ACCOUNT.ADMIN && (
          <Route path="admin" element={<Admin />} />
        )}
        <Route path="*" element={list(data.mine)} />
      </Routes>
    </section>
  );
}
