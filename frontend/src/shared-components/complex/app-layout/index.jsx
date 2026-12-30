import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useLocation } from "react-router-dom";
import { io } from "socket.io-client";
import Header from "../header";
import Sidebar from "../sidebar";
import { selectToast } from "../../../app-store/selectors";
import { message } from "../../../app-store/slices/ui";
import { api } from "../../../app-store/api";
import { useAccount } from "../../../hooks";
export default function Layout({ children }) {
  const [open, set] = useState(false);
  const toast = useSelector(selectToast),
    dispatch = useDispatch(),
    location = useLocation();
  const { user } = useAccount();
  useEffect(() => {
    set(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => dispatch(message(null)), 4800);
      return () => clearTimeout(t);
    }
  }, [toast]);
  useEffect(() => {
    if (!user) return;
    const socket = io();
    socket.on("refresh", () =>
      dispatch(api.util.invalidateTags(["Alerts", "Data"])),
    );
    return () => socket.disconnect();
  }, [user?._id]);
  return (
    <>
      <Header toggle={() => set(!open)} />
      <Sidebar open={open} close={() => set(false)} />
      <main>
        <div className="container">{children}</div>
      </main>
      {toast && (
        <div role="status" className={"toast " + (toast.error ? "error" : "")}>
          {toast.text}
        </div>
      )}
    </>
  );
}
