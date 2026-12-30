import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useRead } from "../../app-store/api";
import { useAction } from "../../hooks";
import { Button, Field, TimeZone, Result } from "../../shared-components";
import { DAYS } from "../../enumerations";
export const initialCalendar = {
  zone: "Asia/Kolkata",
  notice: 60,
  advance: 30,
  weekly: [1, 2, 3, 4, 5].map((day) => ({ day, start: "17:00", end: "20:00" })),
  exceptions: [],
};
const range = { start: "09:00", end: "12:00" };
function Ranges({ values, onChange }) {
  return (
    <div className="stack tight">
      {values.map((v, i) => (
        <div className="row" key={i}>
          {["start", "end"].map((field) => (
            <input
              style={{ width: 132 }}
              aria-label={field}
              key={field}
              required
              type="time"
              step={900}
              value={v[field]}
              onChange={(e) =>
                onChange(
                  values.map((x, j) =>
                    i === j ? { ...x, [field]: e.target.value } : x,
                  ),
                )
              }
            />
          ))}
          <button
            type="button"
            aria-label="Remove range"
            onClick={() => onChange(values.filter((_, j) => j !== i))}
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
      <button
        type="button"
        className="link"
        style={{ alignSelf: "start" }}
        onClick={() => onChange([...values, { ...range }])}
      >
        <Plus size={15} />{" "}
        {values.length ? "Add range" : "Unavailable · add range"}
      </button>
    </div>
  );
}
export function CalendarEditor({ value: a, onChange }) {
  const patch = (fields) => onChange({ ...a, ...fields });
  const override = (i, change) =>
    patch({
      exceptions: a.exceptions.map((x, j) =>
        i === j ? { ...x, ...change } : x,
      ),
    });
  return (
    <div className="stack">
      <TimeZone
        value={a.zone}
        onChange={(e) => patch({ zone: e.target.value })}
      />
      <div className="grid">
        <Field
          label="Minimum notice (minutes)"
          required
          min="0"
          max="10080"
          type="number"
          value={a.notice}
          onChange={(e) => patch({ notice: +e.target.value })}
        />
        <Field
          label="Book ahead (days)"
          required
          min="1"
          max="90"
          type="number"
          value={a.advance}
          onChange={(e) => patch({ advance: +e.target.value })}
        />
      </div>
      <h3>Weekly hours</h3>
      <p>Use 15-minute increments. Remove all time ranges to block a day.</p>
      {DAYS.map((d, i) => (
        <div key={d} className="row between">
          <strong>{d}</strong>
          <Ranges
            values={a.weekly.filter((x) => x.day === i + 1)}
            onChange={(rows) =>
              patch({
                weekly: [
                  ...a.weekly.filter((x) => x.day !== i + 1),
                  ...rows.map((x) => ({ ...x, day: i + 1 })),
                ],
              })
            }
          />
        </div>
      ))}
      <hr />
      <h3>Holidays & date overrides</h3>
      {a.exceptions.map((x, i) => (
        <div className="panel stack" key={i}>
          <Field
            label="Override date"
            type="date"
            required
            value={x.date}
            onChange={(e) => override(i, { date: e.target.value })}
          />
          <Ranges
            values={x.ranges}
            onChange={(ranges) => override(i, { ranges })}
          />
          <Button
            tone="danger"
            onClick={() =>
              patch({ exceptions: a.exceptions.filter((_, j) => j !== i) })
            }
          >
            Remove override
          </Button>
        </div>
      ))}
      <Button
        tone="outline"
        onClick={() =>
          patch({ exceptions: [...a.exceptions, { date: "", ranges: [] }] })
        }
      >
        Add date override
      </Button>
    </div>
  );
}
export default function Availability() {
  const query = useRead("availability"),
    [edited, set] = useState(null);
  const { run, busy } = useAction();
  const value = edited || query.data || initialCalendar;
  return (
    <div className="narrow stack">
      <h1>Manage availability</h1>
      <Result query={query}>
        <form
          className="panel stack"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await run("availability", value, "PUT", "Hours saved"))
              set(null);
          }}
        >
          <CalendarEditor value={value} onChange={set} />
          <Button type="submit" disabled={busy}>
            Save availability
          </Button>
        </form>
      </Result>
    </div>
  );
}
