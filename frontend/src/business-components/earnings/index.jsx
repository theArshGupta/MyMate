import { useState } from "react";
import { useRead } from "../../app-store/api";
import { useAction } from "../../hooks";
import { money, label } from "../../utils";
import { Button, Badge, Pager, Result } from "../../shared-components";
export function Summary({ data: x }) {
  return (
    <div className="stats">
      {[
        ["Earned", money(x.earned)],
        ["Pending", money(x.pending)],
        ["Eligible", money(x.eligible)],
        ["Settled", money(x.settled)],
        ["Completed", x.completed],
      ].map(([name, value]) => (
        <div key={name} className="panel stack tight">
          <p>{name}</p>
          <h2>{value}</h2>
        </div>
      ))}
    </div>
  );
}
export default function Earnings() {
  const [page, go] = useState(1),
    query = useRead("earnings?page=" + page + "&limit=10");
  const { run, busy } = useAction();
  return (
    <div className="stack">
      <h1>Earnings and payouts</h1>
      <p>
        Simulated settlements only. Earned includes completed sessions before
        taxes and processing fees.
      </p>
      <Result query={query}>
        {(x) => (
          <>
            <Summary data={x} />
            <div className="panel stack">
              <div className="row between">
                <h2>Monthly earnings · IST</h2>
                <Button
                  disabled={!x.eligible || busy}
                  onClick={() =>
                    run(
                      "payouts",
                      null,
                      "POST",
                      "Simulated settlement recorded",
                    )
                  }
                >
                  Simulate payout
                </Button>
              </div>
              {Object.entries(x.months)
                .sort()
                .map(([m, n]) => (
                  <div key={m} className="row">
                    <strong>{m}</strong>
                    <meter
                      style={{ flex: 1, height: 24 }}
                      max={Math.max(...Object.values(x.months))}
                      value={n}
                    />
                    {money(n)}
                  </div>
                ))}
              {!x.completed && (
                <p>Complete your first session to see earnings here.</p>
              )}
            </div>
            <h2>Ledger activity</h2>
            <p>
              Each row shows the same session split at a different stage.
              Refunds reverse the split.
            </p>
            {x.transactions.items.map((t) => (
              <div className="panel row between" key={t._id}>
                <div>
                  <Badge>{label(t.kind)}</Badge>{" "}
                  <small>
                    {new Date(t.createdAt).toLocaleDateString()} · {t.booking}
                  </small>
                </div>
                <div>
                  Gross {money(t.gross)} · Commission {money(t.commission)} ·{" "}
                  <strong>Net {money(t.net)}</strong>
                </div>
              </div>
            ))}
            <Pager data={x.transactions} go={go} />
          </>
        )}
      </Result>
    </div>
  );
}
