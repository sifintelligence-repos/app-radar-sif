const BUBBLES: { x: string; y: string; size: number; delay: string; color: string }[] = [
  { x: "0px", y: "-6px", size: 86, delay: "0ms", color: "#8fd0f2" },
  { x: "118px", y: "-36px", size: 34, delay: "40ms", color: "#d7dce4" },
  { x: "-124px", y: "18px", size: 42, delay: "70ms", color: "#8fd0f2" },
  { x: "46px", y: "96px", size: 28, delay: "20ms", color: "#e6c56a" },
  { x: "-54px", y: "-108px", size: 24, delay: "90ms", color: "#e6c56a" },
  { x: "168px", y: "64px", size: 22, delay: "110ms", color: "#d7dce4" },
  { x: "-176px", y: "-72px", size: 30, delay: "50ms", color: "#8fd0f2" },
  { x: "8px", y: "132px", size: 18, delay: "130ms", color: "#d7dce4" },
  { x: "-90px", y: "110px", size: 20, delay: "80ms", color: "#8fd0f2" },
  { x: "96px", y: "-120px", size: 16, delay: "150ms", color: "#e6c56a" },
  { x: "-30px", y: "48px", size: 14, delay: "30ms", color: "#d7dce4" },
  { x: "64px", y: "-8px", size: 12, delay: "160ms", color: "#8fd0f2" },
  { x: "210px", y: "-18px", size: 18, delay: "100ms", color: "#8fd0f2" },
  { x: "-210px", y: "40px", size: 16, delay: "140ms", color: "#d7dce4" },
];

export function Entrance({ name }: { name?: string }) {
  return (
    <div className="intro no-print" role="presentation">
      {BUBBLES.map((bubble) => (
        <span
          key={`${bubble.x}-${bubble.y}`}
          className="intro-bubble"
          style={{
            width: bubble.size,
            height: bubble.size,
            animationDelay: bubble.delay,
            ["--x" as string]: bubble.x,
            ["--y" as string]: bubble.y,
            ["--c" as string]: bubble.color,
          }}
        />
      ))}
      <span className="intro-ring" />
      <div className="intro-name">
        <p className="font-serif text-5xl text-fg sm:text-7xl">SIF Radar</p>
        <p className="mt-4 text-sm tracking-wide text-muted">By Strategic intelligence firm (Sector 4)</p>
        {name ? <p className="mt-3 text-sm tracking-widest text-sky uppercase">{name}</p> : null}
      </div>
    </div>
  );
}
