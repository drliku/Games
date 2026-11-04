/** Full-screen animated ocean backdrop. Purely decorative and CSS-driven. */
export function Ocean() {
  return (
    <div className="ocean" aria-hidden="true">
      <div className="ocean-glow" />
      <div className="ocean-waves w1" />
      <div className="ocean-waves w2" />
      <div className="ocean-caustic c1" />
      <div className="ocean-caustic c2" />
      <div className="ocean-caustic c3" />
      <div className="ocean-vignette" />
    </div>
  );
}
