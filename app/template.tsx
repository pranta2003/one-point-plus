import React from "react";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <div data-route-transition="true" className="opp-page-enter">
      {children}
    </div>
  );
}
