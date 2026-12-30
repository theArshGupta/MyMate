import { useState } from "react";
import { useRead } from "../../app-store/api";
import { useAction } from "../../hooks";
import { money, tags } from "../../utils";
import {
  Button,
  Field,
  Badge,
  Result,
  Modal,
  Pager,
} from "../../shared-components";
export const blank = {
  title: "",
  description: "",
  category: "",
  skills: "",
  duration: 60,
  price: 1000,
  currency: "INR",
  prerequisites: "",
  agenda: "",
  active: true,
};
export const serialize = (v) => ({
  ...v,
  price: Math.round(v.price * 100),
  duration: +v.duration,
  skills: tags(v.skills),
});
export function ServiceFields({ value, onChange, categories }) {
  const props = (k) => ({
    value: value[k] ?? "",
    onChange: (e) => onChange({ ...value, [k]: e.target.value }),
    required: k !== "prerequisites",
  });
  return (
    <div className="stack">
      <Field label="Service title" {...props("title")} />
      <Field
        label="Category"
        options={[{ label: "Select a category", value: "" }, ...categories]}
        {...props("category")}
      />
      <Field label="Description" as="textarea" {...props("description")} />
      <Field label="Skills · comma separated" {...props("skills")} />
      <div className="grid">
        <Field
          type="number"
          min="15"
          max="480"
          step="15"
          label="Duration (minutes)"
          {...props("duration")}
        />
        <Field
          type="number"
          min="1"
          max="100000"
          step="0.01"
          label="Price (INR)"
          {...props("price")}
        />
      </div>
      <Field label="Prerequisites (optional)" {...props("prerequisites")} />
      <Field label="Session agenda" as="textarea" {...props("agenda")} />
    </div>
  );
}
export default function Services() {
  const [value, set] = useState(null),
    [page, go] = useState(1);
  const query = useRead("services?page=" + page),
    { data: categories = [] } = useRead("mentors/categories");
  const { run, busy } = useAction();
  const [error, show] = useState("");
  return (
    <div className="stack">
      <div className="row between">
        <h1>My services</h1>
        <Button
          onClick={() => {
            show("");
            set(blank);
          }}
        >
          Add service
        </Button>
      </div>
      <Result query={query}>
        {(data) => (
          <>
            {data.items.map((x) => (
              <article key={x._id} className="panel stack">
                <div className="row between">
                  <h3>{x.title}</h3>
                  <Badge>{x.active ? "Active" : "Inactive"}</Badge>
                </div>
                <p>{x.description}</p>
                <div className="row between">
                  <strong>
                    {money(x.price)} · {x.duration} min
                  </strong>
                  <div className="row">
                    <Button
                      tone="outline"
                      onClick={() => {
                        show("");
                        set({
                          ...x,
                          price: x.price / 100,
                          skills: x.skills.join(", "),
                        });
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      tone="soft"
                      onClick={() =>
                        run(
                          "services/" + x._id,
                          { active: !x.active },
                          "PATCH",
                          "Service updated",
                        )
                      }
                    >
                      {x.active ? "Deactivate" : "Activate"}
                    </Button>
                  </div>
                </div>
              </article>
            ))}
            <Pager data={data} go={go} />
          </>
        )}
      </Result>
      {value && (
        <Modal
          title={value._id ? "Edit service" : "New service"}
          close={() => set(null)}
        >
          <form
            className="stack"
            onSubmit={async (e) => {
              e.preventDefault();
              const id = value._id;
              if (
                await run(
                  id ? "services/" + id : "services",
                  serialize(value),
                  id ? "PATCH" : "POST",
                  "Service saved",
                )
              )
                set(null);
              else
                show("Check the required fields and enter at least one skill.");
            }}
          >
            <ServiceFields
              value={value}
              onChange={set}
              categories={categories}
            />
            {error && <small role="alert">{error}</small>}
            <Button type="submit" disabled={busy}>
              Save service
            </Button>
          </form>
        </Modal>
      )}
    </div>
  );
}
