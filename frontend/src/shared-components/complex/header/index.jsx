import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Search, Menu, Bell, ChevronDown, LogOut } from "lucide-react";
import { useDispatch } from "react-redux";
import { logout } from "../../../app-store/thunks";
import { useRead } from "../../../app-store/api";
import { useAccount, useAction } from "../../../hooks";
import { Avatar, Button } from "../../fundamental";
import { BRAND, PARENT } from "../../../constants";
import s from "./style.module.css";
export default function Header({ toggle }) {
  const { user, mentor } = useAccount();
  const { toast } = useAction();
  const [open, set] = useState("");
  const dispatch = useDispatch(),
    navigate = useNavigate(),
    location = useLocation();
  const { data } = useRead("notifications?limit=4", {
    skip: !user,
    pollingInterval: 45000,
  });
  const [q, search] = useState("");
  useEffect(() => {
    set("");
    search(new URLSearchParams(location.search).get("q") || "");
  }, [location]);
  useEffect(() => {
    const clear = (e) => {
      if (
        e.key === "Escape" ||
        (e.type === "pointerdown" && !e.target.closest("header"))
      )
        set("");
    };
    document.addEventListener("pointerdown", clear);
    document.addEventListener("keydown", clear);
    return () => {
      document.removeEventListener("pointerdown", clear);
      document.removeEventListener("keydown", clear);
    };
  }, []);
  return (
    <header className={s.bar}>
      <button className={s.menu} onClick={toggle} aria-label="Menu">
        <Menu />
      </button>
      <Link className={s.brand} to="/">
        <svg width="38" height="38" viewBox="0 0 40 40" fill="none">
          <rect width="40" height="40" rx="12" fill="#3854e6" />
          <path
            d="M9 28V12L20 24L31 12V28"
            stroke="white"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="11" r="3" fill="#a3efdd" />
        </svg>
        <div>
          {BRAND}
          <small>by {PARENT}</small>
        </div>
      </Link>
      <form
        className={s.search}
        onSubmit={(e) => {
          e.preventDefault();
          navigate("/?q=" + encodeURIComponent(q.trim()));
        }}
      >
        <Search size={19} />
        <input
          aria-label="Search experts"
          placeholder="Search by name, skill or company"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
      </form>
      <div className={s.tools}>
        <button
          aria-label="Notifications"
          className={s.bell}
          onClick={() =>
            user ? set(open === "alerts" ? "" : "alerts") : navigate("/login")
          }
        >
          <Bell size={21} />
          {!!data?.unread && <b>{data.unread}</b>}
        </button>
        {user ? (
          <button
            className="row"
            aria-label="Account menu"
            onClick={() => set(open === "account" ? "" : "account")}
          >
            <Avatar person={mentor?.photo ? mentor : user} size={36} />
            <ChevronDown size={15} />
          </button>
        ) : (
          <Button to="/login">Sign in</Button>
        )}
        {open === "alerts" && (
          <div className={s.drop}>
            <h3>Notifications</h3>
            {data?.items.map((n) => (
              <Link key={n._id} to="/notifications">
                {n.label} · {n.title}
              </Link>
            ))}
            <Link to="/notifications">All notifications →</Link>
          </div>
        )}
        {open === "account" && user && (
          <div className={s.drop}>
            <strong>{user.name}</strong>
            <Link to="/settings">Settings</Link>
            <button
              onClick={async () => {
                try {
                  await dispatch(logout());
                  navigate("/");
                } catch {
                  toast("Sign out failed", true);
                }
              }}
            >
              <LogOut size={16} /> Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
