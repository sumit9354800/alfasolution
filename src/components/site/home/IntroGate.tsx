import { IntroLoader } from "./IntroLoader";

/**
 * Homepage intro. The "already seen / reduced motion" check runs as a
 * beforeInteractive script in the root layout (src/app/layout.tsx);
 * <noscript> hides the overlay when JavaScript is off.
 */
export function IntroGate() {
  return (
    <>
      <noscript>
        <style>{"#intro-loader{display:none!important}"}</style>
      </noscript>
      <IntroLoader />
    </>
  );
}