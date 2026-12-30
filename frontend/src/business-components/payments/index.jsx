import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useRead } from "../../app-store/api";
import { useAction } from "../../hooks";
import { money, label } from "../../utils";
import { Button, Result, Badge, Pager } from "../../shared-components";
import { checkout } from "../../services/checkout";
export function Pay({ booking: b }) {
  const { data } = useRead("config");
  const { run, toast } = useAction(),
    nav = useNavigate();
  const [paying, set] = useState(false),
    [now, tick] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, Math.floor((Date.parse(b.expires) - now) / 1000));
  async function pay() {
    set(true);
    try {
      const path = "payments/" + b._id;
      const order = await run(path + "/order");
      if (!order) return;
      const result =
        order.mode === "simulation"
          ? await run(path + "/simulate")
          : await run(path + "/verify", await checkout(order));
      if (result) {
        toast(
          result.status === "CONFIRMED"
            ? "Session confirmed"
            : result.status === "EXPIRED"
              ? "Slot expired. Check refund status."
              : "Awaiting capture. Check My Bookings.",
        );
        nav("/bookings?id=" + b._id);
      }
    } catch (e) {
      toast(e.message, true);
    } finally {
      set(false);
    }
  }
  if (!left) return <p>Reservation expired. Choose another slot.</p>;
  return (
    <div className="stack tight">
      <p>
        Reserved for {Math.floor(left / 60)}:
        {String(left % 60).padStart(2, "0")}
      </p>
      {data?.mode === "razorpay" && !data.razorpay ? (
        <p role="alert">Configure Razorpay test credentials in backend/.env.</p>
      ) : (
        <Button disabled={!data || paying} onClick={pay}>
          {paying
            ? "Processing…"
            : data?.mode === "simulation"
              ? "Simulate payment · " + money(b.price)
              : "Pay with Razorpay · Test mode"}
        </Button>
      )}
    </div>
  );
}
export default function Payments() {
  const [page, go] = useState(1),
    query = useRead("payments?page=" + page);
  return (
    <div className="stack">
      <h1>Payment history</h1>
      <Result query={query} empty="Your checkout history will appear here.">
        {(data) => (
          <>
            {data.items.map((x) => (
              <div className="panel row between" key={x._id}>
                <div>
                  <strong>
                    {money(x.amount)} ·{" "}
                    {x.mode === "simulation" ? "Simulated" : "Razorpay test"}
                  </strong>
                  <p>
                    {new Date(x.createdAt).toLocaleDateString()} · {x.booking}
                  </p>
                </div>
                <Badge>{label(x.status)}</Badge>
                <Button tone="outline" to={"/bookings?id=" + x.booking}>
                  View booking
                </Button>
              </div>
            ))}
            <Pager data={data} go={go} />
          </>
        )}
      </Result>
    </div>
  );
}
