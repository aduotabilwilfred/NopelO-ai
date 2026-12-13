/** A grey block that shimmers. The shimmer stops when reduced motion is on (see .skel in globals.css). */
export function Skel({ w = "100%", h = 16, r = 10, style }: { w?: number | string; h?: number; r?: number; style?: React.CSSProperties }) {
  return <span aria-hidden="true" className="skel" style={{ display: "block", width: w, height: h, borderRadius: r, ...style }} />;
}
