import { NavLink } from "react-router-dom";
import {
  Compass,
  CalendarDays,
  Bookmark,
  GraduationCap,
  LayoutDashboard,
  Contact,
  Layers,
  Clock3,
  Inbox,
  Wallet,
  Star,
  CreditCard,
  Bell,
  Settings,
  ArrowUpRight,
} from "lucide-react";
import { useAccount } from "../../../hooks";
import s from "./style.module.css";
const discover = [
  ["/", "Explore Experts", Compass],
  ["/bookings", "My Bookings", CalendarDays],
  ["/saved", "Saved Experts", Bookmark],
];
const workspace = [
  ["/workspace", "Mentor Dashboard", LayoutDashboard],
  ["/profile", "My Mentor Profile", Contact],
  ["/services", "My Services", Layers],
  ["/availability", "Manage Availability", Clock3],
  ["/incoming", "Incoming Bookings", Inbox],
  ["/earnings", "Earnings and Payouts", Wallet],
  ["/reviews", "My Reviews", Star],
];
const account = [
  ["/payments", "Payment History", CreditCard],
  ["/notifications", "Notifications", Bell],
  ["/settings", "Settings", Settings],
];
export default function Sidebar({ open, close }) {
  const { mentor } = useAccount();
  const groups = [
    ["Discover", discover],
    ...(mentor ? [["Mentor workspace", workspace]] : []),
    ["Account", account],
  ];
  return (
    <>
      {open && (
        <button
          className={s.cover}
          aria-label="Close navigation"
          onClick={close}
        />
      )}
      <aside className={s.side + " " + (open ? s.open : "")}>
        {groups.map(([title, links]) => (
          <div key={title}>
            <h4>{title}</h4>
            {links.map(([path, name, Icon]) => (
              <NavLink key={path} to={path} onClick={close}>
                <Icon />
                {name}
              </NavLink>
            ))}
          </div>
        ))}
        {!mentor && (
          <div className={s.invite}>
            <GraduationCap size={30} />
            <h3>Become an expert</h3>
            <p>Share what you know and earn from 1:1 sessions.</p>
            <NavLink to="/join" onClick={close}>
              Become a Mentor <ArrowUpRight />
            </NavLink>
          </div>
        )}
      </aside>
    </>
  );
}
