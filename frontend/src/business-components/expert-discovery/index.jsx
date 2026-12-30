import { useState } from "react";
import {
  Link,
  useNavigate,
  useSearchParams,
  useLocation,
} from "react-router-dom";
import {
  Bookmark,
  Star,
  CalendarClock,
  ArrowUpRight,
  SlidersHorizontal,
  BriefcaseBusiness,
  Code2,
  Users,
  LayoutGrid,
  FileText,
  Compass,
  ArrowDownUp,
} from "lucide-react";
import { useRead } from "../../app-store/api";
import { useAccount, useAction } from "../../hooks";
import { money, date, params } from "../../utils";
import { SORTS } from "../../enumerations";
import {
  Avatar,
  Button,
  Field,
  Badge,
  Pager,
  Result,
  Modal,
} from "../../shared-components";
import s from "./style.module.css";
const topics = [
  ["All experts", LayoutGrid],
  ["Mock interview", BriefcaseBusiness],
  ["Technical lesson", Code2],
  ["Career guidance", Compass],
  ["Résumé review", FileText],
  ["One-to-one mentorship", Users],
];
export function Save({ expert }) {
  const { user } = useAccount(),
    { run, busy } = useAction(),
    nav = useNavigate(),
    loc = useLocation();
  return (
    <button
      className={s.save}
      disabled={busy}
      aria-pressed={!!expert.saved}
      aria-label={expert.saved ? "Remove saved expert" : "Save expert"}
      onClick={() =>
        user
          ? run(
              "saved-experts/" + expert._id,
              null,
              expert.saved ? "DELETE" : "PUT",
              expert.saved ? "Removed from saved experts" : "Expert saved",
            )
          : nav("/login", { state: { from: loc.pathname + loc.search } })
      }
    >
      <Bookmark size={19} fill={expert.saved ? "currentColor" : "none"} />
    </button>
  );
}
export function Rating({ person: x }) {
  return (
    <span className={s.rating}>
      <Star size={15} fill="#ffb21a" stroke="#ffb21a" />
      {x.rating ? x.rating.toFixed(1) : "New"}{" "}
      <small>({x.reviewCount} reviews)</small>
    </span>
  );
}
export function ExpertCard({ expert: x }) {
  const { zone } = useAccount();
  const path = "/experts/" + x._id;
  return (
    <article className={s.card}>
      <div className={s.intro}>
        <Link to={path}>
          <Avatar person={x} size={62} />
        </Link>
        <div>
          <Link className={s.name} to={path}>
            {x.name}
          </Link>
          <p>{x.designation}</p>
          <strong>{x.company}</strong>
        </div>
        <Save expert={x} />
      </div>
      <div className={s.meta}>
        <Rating person={x} />
        <span>{x.years} yrs exp.</span>
        {x.demo && <Badge tone="gray">Demo</Badge>}
      </div>
      <div>
        <strong>{x.specializations.join(" · ")}</strong>
        <div className={s.skills}>
          {x.skills.map((t) => (
            <Badge key={t}>{t}</Badge>
          ))}
        </div>
      </div>
      <div className={s.categories}>
        {[...new Set(x.services.map((o) => o.category))].join(" • ") ||
          "No active services"}
      </div>
      <div className={s.slot}>
        <CalendarClock size={16} />
        {x.next ? "Next · " + date(x.next, zone) : "No open slots"}
      </div>
      <div className={s.foot}>
        <div>
          <small>Starting from</small>
          <h2>{x.price ? money(x.price) : "—"}</h2>
        </div>
        <Button to={path}>
          View profile <ArrowUpRight />
        </Button>
      </div>
    </article>
  );
}
function Filters({ values, apply, close }) {
  const { data: categories = [] } = useRead("mentors/categories");
  return (
    <Modal title="Filter experts" close={close}>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          apply(Object.fromEntries(new FormData(e.currentTarget)));
          close();
        }}
      >
        <div className="grid">
          {[
            ["company", "Company"],
            ["skill", "Skill"],
            ["industry", "Industry"],
            ["years", "Minimum years"],
            ["min", "Min price (₹)"],
            ["max", "Max price (₹)"],
          ].map(([key, label], i) => (
            <Field
              key={key}
              name={key}
              type={i > 2 ? "number" : "text"}
              min="0"
              label={label}
              defaultValue={values[key] || ""}
            />
          ))}
          <Field
            label="Rating"
            name="rating"
            defaultValue={values.rating}
            options={[
              { value: "", label: "Any rating" },
              ...[3, 4, 4.5, 5].map((n) => ({
                value: n,
                label: n + " stars & up",
              })),
            ]}
          />
          <Field
            label="Availability"
            name="available"
            defaultValue={values.available}
            options={[
              { value: "", label: "Any time" },
              ...[1, 3, 7, 14].map((n) => ({
                value: n,
                label: "Within " + n + " days",
              })),
            ]}
          />
        </div>
        <Field
          label="Service category"
          name="category"
          defaultValue={values.category}
          options={[{ value: "", label: "All categories" }, ...categories]}
        />
        <Button type="submit">Apply filters</Button>
      </form>
    </Modal>
  );
}
export default function Discovery({ saved = false }) {
  const [search, set] = useSearchParams(),
    [open, show] = useState(false);
  const f = Object.fromEntries(search);
  const query = useRead(
    "mentors?" +
      params({
        ...f,
        saved,
        limit: 9,
        min: f.min && Number(f.min) * 100,
        max: f.max && Number(f.max) * 100,
      }),
  );
  const update = (values) => set(params({ ...f, page: 1, ...values }));
  const filters = Object.entries(f).filter(
    ([key]) => !["page", "sort"].includes(key),
  );
  return (
    <div className={s.page}>
      <div className="row between">
        <div>
          <h1>{saved ? "Saved experts" : "Explore experts"}</h1>
          <p>
            {saved
              ? "Return to the people you’ve bookmarked."
              : "Find the right mentor for your next career move."}
          </p>
        </div>
        <Button tone="outline" onClick={() => show(true)}>
          <SlidersHorizontal /> Filters {filters.length || ""}
        </Button>
      </div>
      <div className={s.topics}>
        {topics.map(([label, Icon], i) => (
          <button
            key={label}
            aria-pressed={i === 0 ? !f.category : f.category === label}
            onClick={() => update({ category: i ? label : "" })}
          >
            <Icon size={17} />
            {label}
          </button>
        ))}
      </div>
      {filters.length > 0 && (
        <div className="row">
          {filters.map(([k, v]) => (
            <button
              key={k}
              className="badge"
              onClick={() => update({ [k]: "" })}
            >
              {k} · {v} ×
            </button>
          ))}
          <button className="link" onClick={() => set({})}>
            Clear all
          </button>
        </div>
      )}
      <div className="row between">
        <strong>{query.data?.total ?? "…"} experts</strong>
        <label className={s.sort}>
          <ArrowDownUp size={15} />
          <select
            aria-label="Sort experts"
            value={f.sort || "rating"}
            onChange={(e) => update({ sort: e.target.value })}
          >
            {Object.entries(SORTS).map(([key, v]) => (
              <option key={key} value={key}>
                {v}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Result
        query={query}
        empty={
          saved
            ? "Use the bookmark on a profile to save it here."
            : "No matches. Try a different skill or clear your filters."
        }
      >
        {(data) => (
          <>
            <div className="cards">
              {data.items.map((x) => (
                <ExpertCard expert={x} key={x._id} />
              ))}
            </div>
            <Pager
              data={data}
              go={(page) => {
                update({ page });
                window.scrollTo(0, 0);
              }}
            />
          </>
        )}
      </Result>
      {open && <Filters values={f} apply={update} close={() => show(false)} />}
    </div>
  );
}
