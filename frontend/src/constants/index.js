export const BRAND = import.meta.env.VITE_NAME || "MyMate";
export const PARENT = import.meta.env.VITE_PARENT || "MyAnatomy";
export const ZONES = [
  ...new Set(["Asia/Kolkata", "UTC", ...Intl.supportedValuesOf("timeZone")]),
];
