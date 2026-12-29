import { Navigate, useLocation } from "react-router-dom";
import { questionPath } from "../../utils/question-path";
import React from "react";
import styles from "./style.module.css";
import { useCatalogQuery } from "../../app-store/api";
import { SAMPLE_REPORT } from "../../constants";
import { download } from "../../utils";
import { Button } from "../../shared-components";
export default function Resources() {
  const { hash } = useLocation();
  const {
    data: { roles },
  } = useCatalogQuery();
  const match = hash.match(/^#question-([0-9]+)$/);
  if (hash !== "#report") {
    const role = match && roles[match[1]];
    return <Navigate to={role ? questionPath(role) : "/interview-questions"} replace />;
  }
  return (
    <section>
      <div id="report" className={styles.report}>
        <h2>Sample feedback report</h2>
        {SAMPLE_REPORT}
        <br />
        <Button onClick={() => download(SAMPLE_REPORT)}>
          Download report ↓
        </Button>
      </div>
    </section>
  );
}
