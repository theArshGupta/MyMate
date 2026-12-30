import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Video, FileText } from "lucide-react";
import { useAccount, useAction } from "../../hooks";
import { useRead } from "../../app-store/api";
import { Badge, Button, Pager, Result, Modal } from "../../shared-components";
import { money, date, label, params } from "../../utils";
import { Pay } from "../payments";
import { ReviewForm } from "../reviews";
import { Times } from "../booking";
export function Session({ b, incoming }) {
  const { zone } = useAccount();
  const { run, busy } = useAction();
  const [dialog, set] = useState(""),
    [start, choose] = useState("");
  const [error, show] = useState("");
  const confirmed = b.status === "CONFIRMED",
    complete = b.status === "COMPLETED",
    future = Date.parse(b.start) > Date.now();
  async function change() {
    const result = await run(
      "bookings/" + b._id + "/" + dialog,
      { start },
      "POST",
      "Session updated",
    );
    if (result) set("");
    else
      show(
        "Action unavailable. Check your time selection and cancellation window.",
      );
  }
  return (
    <article className="panel stack">
      <div className="row between">
        <Badge tone={confirmed ? "green" : "gray"}>{label(b.status)}</Badge>
        <small>
          {b.demo ? "Demo · " : ""}
          {b._id}
        </small>
      </div>
      <div>
        <h2>{b.title}</h2>
        <p>
          {incoming ? "Learner · " + b.learnerName : "Mentor · " + b.hostName}
        </p>
      </div>
      <div className="row between">
        <strong>
          {date(b.start, zone)} · {zone} · {b.duration} min
        </strong>
        <strong>
          {incoming
            ? "Expected net " + money(b.price - b.commission)
            : money(b.price)}
        </strong>
      </div>
      <p>
        Payment ·{" "}
        {b.payment?.mode === "simulation" ? "Simulated" : "Razorpay test"} ·{" "}
        {label(b.payment?.status || "pending")}{" "}
        {b.refund && " / Refund · " + label(b.refund.status)}
      </p>
      {b.details && Object.values(b.details).some(Boolean) && (
        <details>
          <summary>Booking details</summary>
          {Object.entries(b.details)
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <p key={k}>
                <strong>{k}</strong> · {v}
              </p>
            ))}
        </details>
      )}
      {b.file && (!incoming || confirmed || complete) && (
        <a className="link" href={"/api/v1/files/" + b.file}>
          <FileText size={16} /> Download résumé
        </a>
      )}
      {b.status === "PENDING_PAYMENT" && !incoming && <Pay booking={b} />}
      {confirmed && (
        <>
          {b.meeting?.url ? (
            <a
              className="button"
              href={b.meeting.url}
              target="_blank"
              rel="noreferrer"
            >
              <Video /> Join Google Meet
            </a>
          ) : (
            <p>
              Google Meet · {b.meeting?.reason || "Pending"}{" "}
              {b.meeting?.status === "FAILED" && (
                <button
                  className="link"
                  onClick={() =>
                    run(
                      "meetings/" + b._id + "/retry",
                      null,
                      "POST",
                      "Retry scheduled",
                    )
                  }
                >
                  Retry
                </button>
              )}
            </p>
          )}
          <div className="row">
            {future && (
              <>
                <Button
                  tone="outline"
                  onClick={() => {
                    show("");
                    choose("");
                    set("reschedule");
                  }}
                >
                  Reschedule
                </Button>
                <Button
                  tone="danger"
                  onClick={() => {
                    show("");
                    set("cancel");
                  }}
                >
                  Cancel session
                </Button>
              </>
            )}
            {incoming && (
              <Button
                disabled={Date.parse(b.end) > Date.now() || busy}
                onClick={() => {
                  show("");
                  set("complete");
                }}
              >
                Mark completed
              </Button>
            )}
          </div>
          {incoming && Date.parse(b.end) > Date.now() && (
            <small>Completion opens after the scheduled end.</small>
          )}
        </>
      )}
      {complete && (
        <>
          <p>Session recording integration is currently under development.</p>
          {!incoming &&
            (b.reviewed ? (
              <Badge tone="green">Review submitted</Badge>
            ) : (
              <ReviewForm booking={b._id} />
            ))}
        </>
      )}
      {dialog && (
        <Modal
          title={
            dialog === "cancel"
              ? "Cancel this session?"
              : dialog === "complete"
                ? "Confirm session completion"
                : "Choose a new time"
          }
          close={() => set("")}
        >
          <div className="stack">
            {dialog === "reschedule" ? (
              <Times booking={b._id} value={start} choose={choose} />
            ) : (
              <p>
                {b.title} · {date(b.start, zone)}
              </p>
            )}
            {!incoming && (
              <p>
                Late cancellations require review. Late rescheduling is
                restricted.
              </p>
            )}
            {error && <small role="alert">{error}</small>}
            <Button
              disabled={busy || (dialog === "reschedule" && !start)}
              onClick={change}
            >
              Confirm {dialog}
            </Button>
          </div>
        </Modal>
      )}
    </article>
  );
}
export default function MyBookings({ incoming = false }) {
  const [sp, set] = useSearchParams();
  const status = sp.get("status"),
    id = sp.get("id");
  const query = useRead(
    "bookings?" +
      params({
        id: id || "",
        status: status || "",
        incoming,
        page: sp.get("page") || 1,
        limit: 8,
      }),
    { pollingInterval: 15000 },
  );
  return (
    <div className="stack">
      <h1>{incoming ? "Incoming bookings" : "My bookings"}</h1>
      <div className="row">
        {[
          ["", "All"],
          ["CONFIRMED", "Confirmed"],
          ["COMPLETED", "Completed"],
          ["CANCELLED", "Cancelled"],
        ].map(([s, name]) => (
          <Button
            key={s}
            tone={!id && (status || "") === s ? "" : "outline"}
            onClick={() => set(s ? { status: s } : {})}
          >
            {name}
          </Button>
        ))}
      </div>
      <Result query={query} empty="No sessions in this view.">
        {(data) => (
          <>
            <div className="grid">
              {data.items.map((b) => (
                <Session key={b._id} b={b} incoming={incoming} />
              ))}
            </div>
            <Pager
              data={data}
              go={(page) => set({ page, ...(status ? { status } : {}) })}
            />
          </>
        )}
      </Result>
    </div>
  );
}
