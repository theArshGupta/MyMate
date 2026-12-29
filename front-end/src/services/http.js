export async function request(path, body) {
  const options =
    body === undefined
      ? {}
      : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        };
  const response = await fetch("/api/" + path, options);
  if (response.status === 502 && body === undefined) {
    throw new Error("Waiting for the backend on port 8080. Retrying automatically…");
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}
