export function HeroScene({ children }: { children: React.ReactNode }) {
  return (
    <section id="how-it-works" className="launch-stage" aria-labelledby="walkthrough-title">
      {children}
    </section>
  );
}
