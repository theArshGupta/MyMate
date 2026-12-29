import React from "react";
import styles from "./style.module.css";
import { useCatalogQuery, useOverviewQuery } from "../../app-store/api";
import { Loading, Button } from "../../shared-components";
import { useSave } from "../../hooks/use-save";
export default function Admin() {
  const { data, error, refetch } = useOverviewQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const {
    data: { roles, experts },
  } = useCatalogQuery();
  const action = useSave();
  if (!data) return <Loading error={error} />;
  return (
    <div className={styles.admin}>
      <h2>Administration</h2>
      <p>
        {data.count} bookings · {data.applicants.length} applications
      </p>
      <button onClick={refetch}>Refresh ↻</button>
      <div className="error">{action.error}</div>
      {data.applicants.map(({ _id, name, email, profile }) => (
        <article key={_id}>
          <b>
            {name} · {email}
          </b>
          <p>
            {profile.company} · {profile.years} years · ₹{profile.fee}{" "}
            {profile.alumni ? " · Alumni" : ""}
          </p>
          <p>
            {profile.skills.map((n) => roles[n]).join(", ")} · {profile.topic}
          </p>
          {[true, false].map((approve) => (
            <Button
              busy={action.busy}
              key={String(approve)}
              onClick={() => action.save("decision", { id: _id, approve })}
            >
              {approve ? "Approve" : "Decline"}
            </Button>
          ))}
        </article>
      ))}
      <h3>Completed sessions · offline payments</h3>
      <p>
        Record only transfers already made outside this website. These controls
        do not move money.
      </p>
      {data.ledger.map((item) => {
        const expert = experts.find((person) => person.id === item.expert);
        const actionName = item.receivedAt ? "payout" : "receive";
        const label = item.receivedAt
          ? "Record expert payout"
          : "Record student payment";
        return (
          <article key={item._id}>
            <b>
              {item.student} · {expert?.name} · {item.slot} IST
            </b>
            <p>
              Fee ₹{item.price} · Platform ₹{item.commission} · Expert ₹
              {(item.price - item.commission).toFixed(2)}
            </p>
            {item.paidAt ? (
              "Settled"
            ) : (
              <Button
                busy={action.busy}
                onClick={() => {
                  if (confirm(label + " as already completed?"))
                    action.save("settle", { id: item._id, action: actionName });
                }}
              >
                {label}
              </Button>
            )}
          </article>
        );
      })}
      <h3>Programme enquiries</h3>
      {data.enquiries.map((x) => (
        <article key={x._id}>
          {x.organization} · {x.programme} · {x.email}
        </article>
      ))}
    </div>
  );
}
