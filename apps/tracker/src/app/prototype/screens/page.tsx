import { Suspense } from "react";
import { Prototype } from "./_prototype/prototype";

// PROTOTYPE: throwaway screens for the job application tracker; lives only on prototype/tracker-screens.
export default function PrototypeScreensPage() {
  return (
    <Suspense>
      <Prototype />
    </Suspense>
  );
}
