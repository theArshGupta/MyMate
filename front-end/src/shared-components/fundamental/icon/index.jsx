import React from "react";
const ICONS = {
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-2q0-5 8-5t8 5v2",
  mail: "M2 5h20v14H2z M2 6l10 8 10-8",
  phone: "M4 3h5l2 5-3 3q2 4 6 6l3-3 5 2v5Q5 23 3 4Z",
  shield: "M12 2l8 4v6q0 6-8 10-8-4-8-10V6z M8 12l3 3 5-6",
  calendar: "M3 5h18v16H3z M3 10h18 M8 3v4m8-4v4",
  download: "M12 2v13m-5-5 5 5 5-5 M4 16v5h16v-5",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6",
};
export default function Icon({ name }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}
