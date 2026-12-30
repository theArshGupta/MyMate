import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRead } from "../../app-store/api";
import { useAccount, useAction } from "../../hooks";
import { Button, Avatar, Field, Badge } from "../../shared-components";
import { tags } from "../../utils";
import { blank, serialize, ServiceFields } from "../service-management";
import { CalendarEditor, initialCalendar } from "../availability-management";
import { DAYS } from "../../enumerations";
const steps = [
  "Professional information",
  "Expertise",
  "Your service categories",
  "First service",
  "Availability",
  "Review & publish",
];
async function photo(file) {
  if (
    !file ||
    file.size > 5000000 ||
    !["image/png", "image/jpeg", "image/webp"].includes(file.type)
  )
    throw Error("Choose a PNG or JPEG under 5 MB");
  const img = await createImageBitmap(file);
  const c = document.createElement("canvas");
  c.width = c.height = 280;
  const size = Math.min(img.width, img.height);
  c.getContext("2d").drawImage(
    img,
    (img.width - size) / 2,
    (img.height - size) / 2,
    size,
    size,
    0,
    0,
    280,
    280,
  );
  img.close();
  return c.toDataURL("image/jpeg", 0.85);
}
export default function MentorForm({ edit = false }) {
  const { user, mentor } = useAccount(),
    { data: categories = [] } = useRead("mentors/categories");
  const [step, next] = useState(0),
    [service, change] = useState(blank),
    [schedule, calendar] = useState(initialCalendar);
  const [v, set] = useState(() => ({
    ...mentor,
    name: mentor?.name || user.name,
    languages: mentor?.languages.join(", ") || "English",
    years: mentor?.years ?? 1,
    skills: mentor?.skills.join(", ") || "",
    specializations: mentor?.specializations.join(", ") || "",
    categories: mentor?.categories || [],
  }));
  const { run, busy, toast } = useAction(),
    nav = useNavigate();
  const profile = {
    ...v,
    years: +v.years,
    skills: tags(v.skills),
    specializations: tags(v.specializations),
    languages: tags(v.languages),
  };
  const input = (key, label, type = "text") => (
    <Field
      label={label}
      type={type}
      min={0}
      max={80}
      value={v[key] || ""}
      required={type !== "url"}
      onChange={(e) => set({ ...v, [key]: e.target.value })}
    />
  );
  async function submit(e) {
    e.preventDefault();
    if ((edit || step === 2) && !v.categories.length)
      return toast("Choose at least one category", true);
    if (!edit && step < 5) {
      if (step === 2 && !v.categories.includes(service.category))
        change({ ...service, category: v.categories[0] });
      next(step + 1);
      return;
    }
    const result = edit
      ? await run("mentors/me", profile, "PUT", "Profile saved")
      : await run(
          "mentors",
          { profile, service: serialize(service), schedule },
          "POST",
          "Profile published",
        );
    if (result) nav("/workspace");
  }
  return (
    <div className="narrow stack">
      <div className="row between">
        <h1>{edit ? "My mentor profile" : "Become a mentor"}</h1>
        {edit ? (
          <Button
            tone="outline"
            onClick={() =>
              run(
                "mentors/me",
                { published: !mentor.published },
                "PATCH",
                "Visibility updated",
              )
            }
          >
            {mentor.published ? "Unpublish" : "Republish"}
          </Button>
        ) : (
          <Badge>Step {step + 1} of 6</Badge>
        )}
      </div>
      {!edit && (
        <progress
          style={{ width: "100%", accentColor: "var(--accent)" }}
          max={6}
          value={step + 1}
        />
      )}
      <form className="panel stack" onSubmit={submit}>
        {!edit && <h2>{steps[step]}</h2>}
        {(edit || step === 0) && (
          <>
            <div className="row">
              <Avatar person={v} />
              <Field
                label="Profile photo"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={async (e) => {
                  try {
                    const src = await photo(e.target.files[0]);
                    set((old) => ({ ...old, photo: src }));
                  } catch {
                    toast("Choose a valid image under 5 MB", true);
                  }
                }}
              />
            </div>
            <div className="grid">
              {input("name", "Full name")}
              {input("company", "Current company")}
              {input("designation", "Designation")}
              {input("industry", "Industry")}
              {input("years", "Years of experience", "number")}
              {input("languages", "Languages · comma separated")}
              {input("linkedin", "LinkedIn URL", "url")}
              {input("github", "GitHub URL (optional)", "url")}
            </div>
            <Field
              label="Professional biography"
              as="textarea"
              required
              value={v.bio || ""}
              onChange={(e) => set({ ...v, bio: e.target.value })}
            />
          </>
        )}
        {(edit || step === 1) && (
          <>
            {input("skills", "Skills · comma separated")}
            {input("specializations", "Specializations · comma separated")}
            <div className="row">
              {[
                "Java",
                "React",
                "DSA",
                "Marketing",
                "Finance",
                "HR",
                "Product management",
                "System design",
              ].map((x) => (
                <button
                  type="button"
                  key={x}
                  className="badge"
                  onClick={() =>
                    set({
                      ...v,
                      skills: [...new Set([...tags(v.skills), x])].join(", "),
                    })
                  }
                >
                  + {x}
                </button>
              ))}
            </div>
          </>
        )}
        {(edit || step === 2) && (
          <div className="grid">
            {categories.map((x) => (
              <label className="row" key={x}>
                <input
                  type="checkbox"
                  checked={v.categories.includes(x)}
                  onChange={(e) =>
                    set({
                      ...v,
                      categories: e.target.checked
                        ? [...v.categories, x]
                        : v.categories.filter((y) => x !== y),
                    })
                  }
                />
                {x}
              </label>
            ))}
          </div>
        )}
        {step === 3 && (
          <ServiceFields
            value={service}
            onChange={change}
            categories={v.categories}
          />
        )}
        {step === 4 && <CalendarEditor value={schedule} onChange={calendar} />}
        {step === 5 && (
          <>
            <div className="row">
              <Avatar person={v} />
              <div>
                <h2>{v.name}</h2>
                <p>
                  {v.designation} at {v.company} · {v.years} years
                </p>
              </div>
            </div>
            <p>{v.bio}</p>
            <p>
              {v.skills} · {v.specializations}
            </p>
            <hr />
            <h3>
              {service.title} · ₹{service.price} / {service.duration} min
            </h3>
            <p>{service.description}</p>
            <strong>{schedule.zone}</strong>
            <p>
              {schedule.weekly
                .map((r) => DAYS[r.day - 1] + " " + r.start + "–" + r.end)
                .join(" · ") || "No weekly hours"}
            </p>
          </>
        )}
        <div className="row between">
          {!edit && step > 0 && (
            <Button tone="outline" onClick={() => next(step - 1)}>
              Back
            </Button>
          )}
          <Button type="submit" disabled={busy}>
            {edit
              ? "Save profile"
              : step === 5
                ? "Publish profile"
                : "Continue"}
          </Button>
        </div>
      </form>
    </div>
  );
}
