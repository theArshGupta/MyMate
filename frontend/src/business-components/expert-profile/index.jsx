import { useParams } from "react-router-dom";
import { useRead } from "../../app-store/api";
import { useAccount } from "../../hooks";
import { money, date } from "../../utils";
import { Result, Avatar, Badge, Button } from "../../shared-components";
import { Rating, Save } from "../expert-discovery";
import Reviews from "../reviews";
function Service({ item: x, profile }) {
  const { zone, user } = useAccount();
  const { data, isLoading } = useRead("availability/" + x._id);
  return (
    <article className="panel stack">
      <div className="row between">
        <Badge>{x.category}</Badge>
        <strong>
          {money(x.price)} · {x.duration} min
        </strong>
      </div>
      <h2>{x.title}</h2>
      <p>{x.description}</p>
      <div>
        <strong>Agenda</strong>
        <p>{x.agenda}</p>
      </div>
      {x.prerequisites && <p>Before the session · {x.prerequisites}</p>}
      <div className="row">
        {x.skills.map((s) => (
          <Badge tone="gray" key={s}>
            {s}
          </Badge>
        ))}
      </div>
      <p>
        {isLoading
          ? "Checking hours…"
          : data?.length
            ? "Available · " +
              [
                ...new Set(
                  data.map((t) =>
                    date(t, zone, { day: "numeric", month: "short" }),
                  ),
                ),
              ]
                .slice(0, 5)
                .join(", ")
            : "No slots available"}
      </p>
      {user && user._id === profile.user ? (
        <Button to="/services" tone="soft">
          Manage service
        </Button>
      ) : data?.length ? (
        <Button to={"/book/" + profile._id + "/" + x._id}>Book session</Button>
      ) : null}
    </article>
  );
}
export default function Profile() {
  const { id } = useParams(),
    query = useRead("mentors/" + id);
  return (
    <Result query={query}>
      {(x) => (
        <div className="stack">
          <article className="panel stack">
            <div className="row between">
              <div className="row">
                <Avatar person={x} size={86} />
                <div>
                  <h1>
                    {x.name} {x.demo && <Badge>Demo profile</Badge>}
                  </h1>
                  <p>
                    {x.designation} at {x.company} · {x.years} years in{" "}
                    {x.industry}
                  </p>
                  <Rating person={x} />
                </div>
              </div>
              <Save expert={x} />
            </div>
            <hr />
            <h3>About</h3>
            <p>{x.bio}</p>
            <strong>{x.specializations.join(" · ")}</strong>
            <div className="row">
              {x.skills.map((s) => (
                <Badge key={s}>{s}</Badge>
              ))}
            </div>
            <div className="row">
              {x.languages.join(" · ")}{" "}
              {x.linkedin && (
                <a className="link" href={x.linkedin}>
                  LinkedIn
                </a>
              )}{" "}
              {x.github && (
                <a className="link" href={x.github}>
                  GitHub
                </a>
              )}
            </div>
          </article>
          <h2>Available services</h2>
          <div className="cards">
            {x.services.map((item) => (
              <Service key={item._id} item={item} profile={x} />
            ))}
          </div>
          {!x.services.length && <p>No active services</p>}
          <Reviews id={id} />
        </div>
      )}
    </Result>
  );
}
