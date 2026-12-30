import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { store } from "./app-store";
import App from "./App";
import "./index.css";
const h = React.createElement;
createRoot(document.getElementById("root")).render(
  h(Provider, { store }, h(BrowserRouter, null, h(App))),
);
