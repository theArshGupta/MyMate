import { Routes, Route, Navigate } from "react-router-dom";
import { useRead } from "./app-store/api";
import Layout from "./shared-components/complex/app-layout";
import { Result } from "./shared-components";
import {
  Auth,
  Protected,
  Discovery,
  Profile,
  MentorForm,
  Services,
  Availability,
  Booking,
  MyBookings,
  Incoming,
  Saved,
  Workspace,
  Settings,
  Notifications,
  Reviews,
  Payments,
  Earnings,
} from "./business-components";
const account = {
  bookings: <MyBookings />,
  saved: <Saved />,
  settings: <Settings />,
  notifications: <Notifications />,
  payments: <Payments />,
  "book/:id/:service": <Booking />,
};
const workspace = {
  workspace: <Workspace />,
  profile: <MentorForm edit />,
  services: <Services />,
  availability: <Availability />,
  incoming: <Incoming />,
  earnings: <Earnings />,
  reviews: <Reviews />,
};
export default function App() {
  const session = useRead("auth/session", {
    pollingInterval: 30000,
    skipPollingIfUnfocused: true,
  });
  return (
    <Layout>
      <Result query={session}>
        <Routes>
          <Route path="/" element={<Discovery />} />
          <Route path="/experts/:id" element={<Profile />} />
          <Route path="/login" element={<Auth />} />
          <Route
            path="/join"
            element={
              <Protected onboard>
                <MentorForm />
              </Protected>
            }
          />
          {Object.entries({ ...account, ...workspace }).map(
            ([path, element]) => (
              <Route
                key={path}
                path={"/" + path}
                element={
                  <Protected workspace={path in workspace}>{element}</Protected>
                }
              />
            ),
          )}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Result>
    </Layout>
  );
}
