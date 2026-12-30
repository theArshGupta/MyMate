import { useRead } from "../../app-store/api";
import { useAccount } from "../../hooks";
import { Button, Badge, Avatar, Result } from "../../shared-components";
import { Summary } from "../earnings";
import { date } from "../../utils";
export default function Workspace() {
  const { mentor, zone } = useAccount(),
    query = useRead("earnings"),
    incoming = useRead("bookings?incoming=true&status=CONFIRMED&limit=5");
  return (
    <div className="stack">
      <h1>Mentor dashboard</h1>
      <div className="panel row between">
        <div className="row">
          <Avatar person={mentor} />
          <div>
            <h2>{mentor.name}</h2>
            <Badge tone={mentor.published ? "green" : "gray"}>
              {mentor.published ? "Published" : "Private"}
            </Badge>
          </div>
        </div>
        <Button to={"/experts/" + mentor._id} tone="outline">
          Preview profile
        </Button>
      </div>
      <p>Simulated earnings and payouts</p>
      <Result query={query}>{(x) => <Summary data={x} />}</Result>
      <div className="row">
        <Button to="/services">Manage services</Button>
        <Button to="/availability" tone="outline">
          Update hours
        </Button>
      </div>
      <h2>Recent confirmed sessions</h2>
      <Result query={incoming} empty="New bookings will appear here.">
        {(data) =>
          data.items.map((b) => (
            <div className="panel row between" key={b._id}>
              <strong>
                {b.title} · {b.learnerName}
              </strong>
              {date(b.start, zone)}
              <Button to={"/incoming?id=" + b._id}>View session</Button>
            </div>
          ))
        }
      </Result>
    </div>
  );
}
