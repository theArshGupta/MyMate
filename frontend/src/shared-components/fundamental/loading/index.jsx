import { Button } from "../button";
export function Loading() {
  return (
    <div className="cards" role="status" aria-label="Loading">
      {Array.from({ length: 6 }, (_, i) => (
        <div className="skeleton" key={i} />
      ))}
    </div>
  );
}
export function Result({ query, children, empty = "Nothing here yet" }) {
  if (query.isError)
    return (
      <div className="empty">
        <p>{query.error.data?.message || "Unable to load data"}</p>
        <Button onClick={query.refetch}>Try again</Button>
      </div>
    );
  if (query.isLoading || query.isUninitialized) return <Loading />;
  if (query.data?.items?.length === 0)
    return <div className="empty">{empty}</div>;
  return typeof children === "function" ? children(query.data) : children;
}
export function Pager({ data, go }) {
  return data?.total > data.limit ? (
    <div className="row center">
      <Button
        tone="outline"
        disabled={data.page <= 1}
        onClick={() => go(data.page - 1)}
      >
        Previous
      </Button>{" "}
      {data.page} of {Math.ceil(data.total / data.limit)}{" "}
      <Button
        tone="outline"
        disabled={data.page * data.limit >= data.total}
        onClick={() => go(data.page + 1)}
      >
        Next
      </Button>
    </div>
  ) : null;
}
