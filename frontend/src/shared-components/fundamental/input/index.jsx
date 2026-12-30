import { ZONES } from "../../../constants";
export function Field({
  label,
  as: Control = "input",
  options,
  children,
  error,
  ...props
}) {
  return (
    <label className="field">
      {label}
      {options ? (
        <select {...props}>
          {options.map((item) => (
            <option key={item.value ?? item} value={item.value ?? item}>
              {item.label ?? item}
            </option>
          ))}
        </select>
      ) : (
        children || <Control {...props} />
      )}
      {error && <small role="alert">{error.message}</small>}
    </label>
  );
}
export function TimeZone(props) {
  return <Field label="Time zone" options={ZONES} {...props} />;
}
