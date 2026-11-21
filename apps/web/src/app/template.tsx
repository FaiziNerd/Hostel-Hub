import { ViewTransition } from "react";

/**
 * Page transitions. A template (unlike the layout) remounts on every
 * navigation, so the old page exits and the new one enters: a short fade and
 * rise, defined in globals.css (.page-in / .page-out). The header is anchored
 * separately so it stays still. Browsers without the View Transitions API
 * simply swap pages as before.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      {children}
    </ViewTransition>
  );
}
