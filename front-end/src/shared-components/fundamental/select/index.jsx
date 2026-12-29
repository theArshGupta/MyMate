import React from "react";
export default function Select({ label, value, change, options }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => change(+e.target.value)}
    >
      {options.map((x, i) => (
        <option value={i} key={i}>
          {x}
        </option>
      ))}
    </select>
  );
}
