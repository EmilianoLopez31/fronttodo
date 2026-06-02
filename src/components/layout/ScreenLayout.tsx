import type { ReactNode } from "react";

const ScreenLayout = ({ title, children }: { title: string; children: ReactNode }) => {
  return (
    <div style={{ maxWidth: 1024, margin: "0 auto", padding: 24 }}>
      <header style={{ marginBottom: 24 }}>
        <h1>{title}</h1>
      </header>
      <main>{children}</main>
    </div>
  );
};

export default ScreenLayout;
