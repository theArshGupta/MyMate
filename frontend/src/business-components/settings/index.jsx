import { useAccount, useAction } from "../../hooks";
import { TimeZone, Field, Button } from "../../shared-components";
import { useRead } from "../../app-store/api";
export default function Settings() {
  const { user } = useAccount(),
    { run, busy } = useAction(),
    { data } = useRead("config");
  return (
    <div className="narrow stack">
      <h1>Settings</h1>
      <form
        className="stack panel"
        onSubmit={(e) => {
          e.preventDefault();
          run(
            "users/me",
            Object.fromEntries(new FormData(e.currentTarget)),
            "PATCH",
            "Settings saved",
          );
        }}
      >
        <Field
          required
          label="Full name"
          name="name"
          defaultValue={user.name}
        />
        <Field label="Email" disabled value={user.email} />
        <TimeZone name="zone" defaultValue={user.zone} />
        <Button disabled={busy} type="submit">
          Save changes
        </Button>
      </form>
      {data && (
        <div className="panel stack tight">
          <h3>Demo configuration</h3>
          <p>
            Checkout ·{" "}
            {data.mode === "simulation"
              ? "Simulation only"
              : data.razorpay
                ? "Razorpay test credentials configured"
                : "Missing Razorpay test credentials"}
          </p>
          <p>
            Google Calendar ·{" "}
            {data.google ? "Credentials configured" : "Not configured"}
          </p>
          <p>
            SMTP · {data.smtp ? "Credentials configured" : "Not configured"}
          </p>
          <small>
            Configuration does not verify delivery. Recording is under
            development. Payouts are simulated.
          </small>
        </div>
      )}
    </div>
  );
}
