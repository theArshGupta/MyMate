export function Avatar({ person, size = 58 }) {
  const src = person?.photo || person?.avatar;
  const style = { width: size, height: size, fontSize: size * 0.34 };
  return src ? (
    <img className="avatar" alt="" src={src} style={style} />
  ) : (
    <span className="avatar" style={style}>
      {person?.name
        ?.split(" ")
        .slice(0, 2)
        .map((v) => v[0])
        .join("")}
    </span>
  );
}
