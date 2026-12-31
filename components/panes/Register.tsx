import type { ReactNode } from "react";

/**
 * Cards in a register, the way TanoshiGo itself lays out a course: the heading of each
 * card is its tab, and every tab stands a step further along than the one before.
 */
export function Register({ children }: { children: ReactNode }) {
  return <div className="register">{children}</div>;
}

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  );
}
