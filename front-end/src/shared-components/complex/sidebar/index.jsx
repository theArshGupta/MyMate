import React from "react";
import styles from "./style.module.css";
import { NavLink } from "react-router-dom";
export default function Sidebar({ user }) {
  return (
    <div className={styles.sidebar}>
      <NavLink end to="/dashboard">
        My bookings
      </NavLink>
      <NavLink to="/dashboard/profile">My account</NavLink>
      {user?.role === "expert" && (
        <NavLink to="/dashboard/sessions">Interview sessions</NavLink>
      )}
      {user?.role === "admin" && (
        <NavLink to="/dashboard/admin">Administration</NavLink>
      )}
      <NavLink to="/#experts">Find an expert ↗</NavLink>
    </div>
  );
}
