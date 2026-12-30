import { useState } from "react";
import { Star } from "lucide-react";
import { useRead } from "../../app-store/api";
import { useAccount, useAction } from "../../hooks";
import { Field, Button, Pager, Result } from "../../shared-components";
export function ReviewForm({ booking }) {
  const { run, busy } = useAction();
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        run(
          "reviews",
          {
            booking,
            rating: Number(data.get("rating")),
            feedback: data.get("feedback"),
          },
          "POST",
          "Review published",
        );
      }}
    >
      <Field
        label="Rate your session"
        name="rating"
        options={[5, 4, 3, 2, 1]}
      />
      <Field
        label="Public feedback"
        name="feedback"
        required
        maxLength={2000}
        as="textarea"
      />
      <Button type="submit" disabled={busy}>
        Submit review
      </Button>
    </form>
  );
}
export default function Reviews({ id }) {
  const { mentor } = useAccount(),
    [page, go] = useState(1);
  const query = useRead(
    "reviews?mentor=" + (id || mentor?._id) + "&page=" + page + "&limit=6",
  );
  return (
    <div className="stack">
      <h2>{id ? "Learner reviews" : "My reviews"}</h2>
      <Result query={query} empty="No reviews yet">
        {(data) => (
          <>
            {data.items.map((x) => (
              <div className="panel stack tight" key={x._id}>
                <div className="row between">
                  <strong>
                    {x.name} {x.demo ? "· Demo" : ""}
                  </strong>
                  <span>
                    <Star size={16} color="#f5ae20" fill="#f5ae20" /> {x.rating}{" "}
                    / 5
                  </span>
                </div>
                <p>{x.feedback}</p>
                <small>{new Date(x.createdAt).toLocaleDateString()}</small>
              </div>
            ))}
            <Pager data={data} go={go} />
          </>
        )}
      </Result>
    </div>
  );
}
