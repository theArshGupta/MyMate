import { Navigate, useLocation } from "react-router-dom";
import { useAccount } from "../../hooks";
import { Loading } from "../../shared-components";
export default function Protected({
  children,
  workspace = false,
  onboard = false,
}) {
  const { user, mentor } = useAccount(),
    location = useLocation();
  if (!user)
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  if ((workspace || onboard) && mentor === undefined) return <Loading />;
  if (workspace && !mentor) return <Navigate to="/join" replace />;
  if (onboard && mentor) return <Navigate to="/workspace" replace />;
  return children;
}
