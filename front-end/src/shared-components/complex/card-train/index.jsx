import React, { useEffect, useRef, useState } from "react";
import styles from "./style.module.css";

const SPEED = 38;

export default function CardTrain({ id, children, filtered, empty, reverse = false }) {
  const viewport = useRef(null);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const moving = !filtered && !reduced && children.length > 4;

  useEffect(() => {
    if (!moving) {
      setHover(false);
      setFocused(false);
      setTouching(false);
      return;
    }
    const copy = viewport.current.lastElementChild;
    copy.querySelectorAll("a").forEach((link) => link.tabIndex = -1);
  }, [moving, children]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    function update() {
      setReduced(media.matches);
    }
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!moving || hover || focused || touching) return;
    const row = viewport.current;
    let frame;
    let lastTime = performance.now();
    let position = row.scrollLeft;

    function advance(time) {
      const width = row.firstElementChild.offsetWidth;
      if (width > row.clientWidth) {
        if (Math.abs(row.scrollLeft - position) > 1) position = row.scrollLeft;
        position += (reverse ? -1 : 1) * SPEED * Math.min(time - lastTime, 50) / 1000;
        position = (position + width) % width;
        row.scrollLeft = position;
      }
      lastTime = time;
      frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [moving, hover, focused, touching, reverse, children.length]);

  if (!moving) {
    if (!children.length) return <p id={id} role="status">{empty}</p>;
    return <div id={id} className={styles.grid}>{children}</div>;
  }

  return (
    <div
      id={id}
      className={styles.viewport}
      ref={viewport}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onTouchStart={() => setTouching(true)}
      onTouchEnd={() => setTouching(false)}
      onTouchCancel={() => setTouching(false)}
    >
      <div className={styles.group}>{children}</div>
      <div className={styles.group} aria-hidden="true">{children}</div>
    </div>
  );
}
