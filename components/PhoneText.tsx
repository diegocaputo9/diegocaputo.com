import type { ReactNode } from "react";

// A shorter wording for phones: `short` shows below md, `children` from md up.
// Without `short` (or with `off`) it renders the full text everywhere.
export function PhoneText({ short, off, children }: { short?: ReactNode; off?: boolean; children: ReactNode }) {
  if (!short || off) return <>{children}</>;
  return (
    <>
      <span className="md:hidden">{short}</span>
      <span className="max-md:hidden">{children}</span>
    </>
  );
}
