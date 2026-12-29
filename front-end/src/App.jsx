import React, { useEffect } from "react";
import { useDispatch } from "react-redux";
import { restoreSession } from "./app-store/thunks/session";
import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectSession } from "./app-store/selectors";
import { useCatalogQuery } from "./app-store/api";
import { AppLayout, Loading } from "./shared-components";
import {
  Home,
  Dashboard,
  Auth,
  Resources,
  InterviewQuestions,
  Programmes,
  Booking,
  SkillSwap,
} from "./business-components";
export default function App() {
  const { ready, user, failed } = useSelector(selectSession);
  const dispatch = useDispatch();
  const { data, error, refetch } = useCatalogQuery(undefined, { skip: !ready });
  useEffect(() => {
    if (!failed && (data || !error)) return;
    const timer = setInterval(() => {
      if (failed) dispatch(restoreSession());
      else if (ready) refetch();
    }, 4000);
    return () => clearInterval(timer);
  }, [failed, error, data, ready, dispatch, refetch]);
  if (failed || !data) return <Loading error={failed || error} />;
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/account"
          element={user ? <Navigate to="/dashboard" replace /> : <Auth />}
        />
        <Route path="/dashboard/*" element={<Dashboard />} />
        <Route path="/interview-questions/:slug?" element={<InterviewQuestions />} />
        <Route path="/interview-questions/:roleSlug/:slug" element={<InterviewQuestions />} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/programmes" element={<Programmes />} />
        <Route path="/skill-swap" element={<SkillSwap />} />
        <Route path="/book/:expertId" element={<Booking />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
}
