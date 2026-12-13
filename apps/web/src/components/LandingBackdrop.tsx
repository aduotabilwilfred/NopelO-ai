import { LANDING_BACKDROP } from "./landingBackdropMarkup";

/**
 * The slow, faint background story behind the landing page: a regression line settles,
 * then a brain, a neural net, a ball rolling down a loss surface, three activation
 * curves drawing themselves, and the transformer. 41 seconds, looping, from the design canvas.
 * Place inside a `position: relative; isolation: isolate` container.
 */
export function LandingBackdrop() {
  return <div dangerouslySetInnerHTML={{ __html: LANDING_BACKDROP }} />;
}
