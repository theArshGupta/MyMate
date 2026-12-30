export const send = (res, data, status = 200) =>
  res.status(status).json({ success: true, message: "OK", data });
export const action = (fn, status) => async (req, res) =>
  send(res, await fn(req), status);
