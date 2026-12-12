import { useEffect, useRef } from "react";

interface NeuralCanvasProps {
  nodeCount?: number;
  opacityClass?: string;
}

export function NeuralCanvas({ nodeCount = 38, opacityClass = "opacity-85" }: NeuralCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -9999, y: -9999 };
    const nodes: Array<{ x: number; y: number; vx: number; vy: number; r: number; color: string }> = [];
    const pulses: Array<{ a: number; b: number; t: number; speed: number }> = [];
    let width = 0;
    let height = 0;
    let frameId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const init = () => {
      nodes.length = 0;
      for (let i = 0; i < nodeCount; i++) {
        nodes.push({
          x: (Math.sin(i * 19.3) * 0.45 + 0.5) * width,
          y: (Math.cos(i * 11.7) * 0.45 + 0.5) * height,
          vx: ((i % 2 === 0 ? 1 : -1) * (0.1 + (i % 5) * 0.025)),
          vy: ((i % 3 === 0 ? -1 : 1) * (0.09 + (i % 4) * 0.025)),
          r: 1.6 + (i % 3) * 0.5,
          color: i % 3 === 0 ? "137, 120, 255" : "66, 221, 242",
        });
      }
      pulses.length = 0;
      for (let i = 0; i < 6; i++) {
        pulses.push({ a: i * 5, b: (i * 5 + 3) % nodeCount, t: (i * 0.16) % 1, speed: 0.0038 + (i % 3) * 0.0012 });
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (!reduced) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < 10 || a.x > width - 10) a.vx *= -1;
          if (a.y < 10 || a.y > height - 10) a.vy *= -1;
        }
        const distP = Math.hypot(a.x - pointer.x, a.y - pointer.y);
        const nearPointer = distP < 160 ? 1 - distP / 160 : 0;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 185) {
            ctx.strokeStyle = `rgba(${a.color}, ${(1 - dist / 185) * (0.14 + nearPointer * 0.22)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        ctx.fillStyle = `rgba(${a.color}, ${0.4 + nearPointer * 0.45})`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r + nearPointer * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduced) {
        pulses.forEach((pulse) => {
          pulse.t = pulse.t >= 1 ? 0 : pulse.t + pulse.speed;
          const nA = nodes[pulse.a];
          const nB = nodes[pulse.b];
          ctx.fillStyle = "rgba(183, 237, 255, 0.85)";
          ctx.beginPath();
          ctx.arc(nA.x + (nB.x - nA.x) * pulse.t, nA.y + (nB.y - nA.y) * pulse.t, 2, 0, Math.PI * 2);
          ctx.fill();
        });
        frameId = requestAnimationFrame(draw);
      }
    };

    const handleResize = () => {
      resize();
      init();
      if (reduced) draw();
    };
    const handlePointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };

    resize();
    init();
    draw();
    window.addEventListener("resize", handleResize);
    window.addEventListener("pointermove", handlePointer);
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointer);
    };
  }, [nodeCount]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${opacityClass}`} />;
}
