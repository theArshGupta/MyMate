import ledger from "../data/ledger-entry.repository.js";
export function record(b, kind, mode, s) {
  const factor = kind === "REFUND" ? -1 : 1;
  return ledger.create(
    {
      mentor: b.mentor,
      booking: b._id,
      kind,
      mode,
      gross: b.price * factor,
      commission: b.commission * factor,
      net: (b.price - b.commission) * factor,
    },
    s,
  );
}
