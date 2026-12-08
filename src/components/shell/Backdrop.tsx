import s from "./Backdrop.module.css";

type Props =
  | { variant: "cinematic" }
  | { variant: "veil"; veil?: number };

/** Fixed full-screen background shared by every page: a calm, static warm-white to pale-orange
 *  gradient. Both variants render the same gradient; `veil` only softens the warm tint a little
 *  so dense secondary pages stay quiet. No images, no particles, no motion. */
export function Backdrop(props: Props) {
  const soft = props.variant === "veil" ? Math.min(Math.max(props.veil ?? 0.55, 0), 1) : 0;
  return (
    <div className={s.root} aria-hidden="true">
      <div className={s.gradient} />
      <div className={s.tint} style={{ opacity: 1 - soft * 0.4 }} />
    </div>
  );
}
