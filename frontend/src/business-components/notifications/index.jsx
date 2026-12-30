import { useState } from "react";
import { useRead } from "../../app-store/api";
import { useAction, useAccount } from "../../hooks";
import { Button, Result, Pager, Badge } from "../../shared-components";
import { date } from "../../utils";
export default function Notifications() {
  const [page, go] = useState(1),
    query = useRead("notifications?page=" + page),
    { run } = useAction(),
    { zone } = useAccount();
  return (
    <div className="stack">
      <div className="row between">
        <h1>Notifications</h1>
        <Button
          tone="outline"
          onClick={() =>
            run("notifications/read", null, "PATCH", "Marked all read")
          }
        >
          Mark all as read
        </Button>
      </div>
      <Result query={query} empty="You’re all caught up.">
        {(data) => (
          <>
            <div className="panel stack">
              {data.items.map((n) => (
                <div className="row between" key={n._id}>
                  <div>
                    <h3>
                      {n.label} {!n.read && <Badge>New</Badge>}
                    </h3>
                    <p>
                      {n.title} · {date(n.createdAt, zone)}
                    </p>
                  </div>
                  {!n.read && (
                    <button
                      className="link"
                      onClick={() =>
                        run("notifications/" + n._id + "/read", null, "PATCH")
                      }
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              ))}
            </div>
            <Pager data={data} go={go} />
          </>
        )}
      </Result>
    </div>
  );
}
