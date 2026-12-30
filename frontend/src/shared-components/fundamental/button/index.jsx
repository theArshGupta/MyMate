import { Link } from "react-router-dom";
export function Button({ to, tone = "", className = "", ...props }) {
  const css = "button " + tone + " " + className;
  return to ? (
    <Link className={css} to={to} {...props} />
  ) : (
    <button className={css} type="button" {...props} />
  );
}
