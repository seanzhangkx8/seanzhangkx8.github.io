import { useEffect, useRef } from "react";

type WorldCanvasProps = {
  awake: boolean;
  reducedMotion: boolean;
};

type Point = { x: number; y: number };

function lakePath(width: number, height: number, drift: Point) {
  const x = (value: number) => value * width + drift.x;
  const y = (value: number) => value * height + drift.y;
  const path = new Path2D();

  path.moveTo(x(0.55), y(0.025));
  path.bezierCurveTo(x(0.72), y(0.01), x(0.89), y(0.08), x(0.93), y(0.23));
  path.bezierCurveTo(x(0.965), y(0.36), x(0.85), y(0.48), x(0.875), y(0.63));
  path.bezierCurveTo(x(0.9), y(0.78), x(0.82), y(0.95), x(0.68), y(0.965));
  path.bezierCurveTo(x(0.56), y(0.98), x(0.53), y(0.84), x(0.43), y(0.885));
  path.bezierCurveTo(x(0.34), y(0.925), x(0.32), y(0.79), x(0.355), y(0.685));
  path.bezierCurveTo(x(0.385), y(0.59), x(0.255), y(0.55), x(0.285), y(0.44));
  path.bezierCurveTo(x(0.31), y(0.34), x(0.395), y(0.3), x(0.38), y(0.215));
  path.bezierCurveTo(x(0.365), y(0.135), x(0.44), y(0.05), x(0.55), y(0.025));
  path.closePath();
  return path;
}

function ridgePath(width: number, height: number, offset: number) {
  const path = new Path2D();
  path.moveTo(0, height * (0.2 + offset));
  path.lineTo(width * 0.1, height * (0.11 + offset));
  path.lineTo(width * 0.19, height * (0.18 + offset));
  path.lineTo(width * 0.28, height * (0.07 + offset));
  path.lineTo(width * 0.39, height * (0.15 + offset));
  path.lineTo(width * 0.49, height * (0.045 + offset));
  path.lineTo(width * 0.61, height * (0.14 + offset));
  path.lineTo(width * 0.72, height * (0.08 + offset));
  path.lineTo(width * 0.84, height * (0.17 + offset));
  path.lineTo(width, height * (0.09 + offset));
  path.lineTo(width, 0);
  path.lineTo(0, 0);
  path.closePath();
  return path;
}

function noise(index: number) {
  const value = Math.sin(index * 91.318 + 17.71) * 43758.5453;
  return value - Math.floor(value);
}

export default function WorldCanvas({ awake, reducedMotion }: WorldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 1;
    let height = 1;
    let frame = 0;
    let elapsed = 0;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.tx = event.clientX / Math.max(window.innerWidth, 1) - 0.5;
      pointer.ty = event.clientY / Math.max(window.innerHeight, 1) - 0.5;
    };

    const draw = (time: number) => {
      elapsed = time;
      pointer.x += (pointer.tx - pointer.x) * 0.035;
      pointer.y += (pointer.ty - pointer.y) * 0.035;
      const motion = reducedMotion ? 0 : 1;
      const drift = {
        x: pointer.x * 10 * motion,
        y: pointer.y * 7 * motion,
      };

      context.clearRect(0, 0, width, height);

      const ground = context.createLinearGradient(0, 0, width, height);
      ground.addColorStop(0, "#e4e2d2");
      ground.addColorStop(0.52, "#c9d1b7");
      ground.addColorStop(1, "#aebc98");
      context.fillStyle = ground;
      context.fillRect(0, 0, width, height);

      context.fillStyle = "#899b73";
      context.fill(ridgePath(width, height, 0));
      context.fillStyle = "rgba(104, 126, 86, .65)";
      context.fill(ridgePath(width, height, 0.055));

      for (let index = 0; index < 90; index += 1) {
        const px = noise(index) * width;
        const py = (0.18 + noise(index + 100) * 0.78) * height;
        const size = 1 + noise(index + 200) * 2.2;
        context.fillStyle = `rgba(50, 76, 56, ${0.08 + noise(index + 300) * 0.12})`;
        context.beginPath();
        context.arc(px, py, size, 0, Math.PI * 2);
        context.fill();
      }

      const lake = lakePath(width, height, drift);
      const water = context.createLinearGradient(width * 0.36, 0, width * 0.92, height);
      water.addColorStop(0, "#b8d8cf");
      water.addColorStop(0.48, "#8ebeb4");
      water.addColorStop(1, "#6c9f98");
      context.fillStyle = water;
      context.fill(lake);

      context.save();
      context.clip(lake);
      context.lineWidth = 1;
      for (let index = 0; index < 24; index += 1) {
        const y = height * (0.09 + index * 0.037);
        const wave = Math.sin(elapsed * 0.00018 + index * 0.7) * 5 * motion;
        context.strokeStyle = `rgba(239, 243, 225, ${0.08 + (index % 3) * 0.035})`;
        context.beginPath();
        context.moveTo(width * 0.24, y + wave);
        context.bezierCurveTo(width * 0.48, y - 8, width * 0.69, y + 9, width, y - 2);
        context.stroke();
      }

      context.strokeStyle = "rgba(221, 208, 156, .74)";
      context.lineWidth = Math.max(3, width * 0.0026);
      context.beginPath();
      context.moveTo(width * 0.54 + drift.x, height * 0.2 + drift.y);
      context.bezierCurveTo(width * 0.52, height * 0.38, width * 0.56, height * 0.59, width * 0.6, height * 0.82);
      context.stroke();
      context.restore();

      context.strokeStyle = "rgba(43, 68, 55, .5)";
      context.lineWidth = 2;
      context.stroke(lake);
      context.strokeStyle = "rgba(241, 233, 198, .62)";
      context.lineWidth = 7;
      context.stroke(lake);
      context.strokeStyle = "rgba(43, 68, 55, .52)";
      context.lineWidth = 1.2;
      context.stroke(lake);

      const islands = [
        [0.59, 0.53, 0.028],
        [0.71, 0.6, 0.019],
        [0.48, 0.62, 0.014],
      ] as const;
      islands.forEach(([x, y, radius], index) => {
        context.fillStyle = index === 0 ? "#7e956d" : "#93a77e";
        context.beginPath();
        context.ellipse(x * width + drift.x, y * height + drift.y, radius * width, radius * height * 0.6, -0.2, 0, Math.PI * 2);
        context.fill();
      });

      const mistX = (0.2 + Math.sin(elapsed * 0.00008) * 0.035 * motion) * width;
      const mist = context.createRadialGradient(mistX, height * 0.67, 0, mistX, height * 0.67, width * 0.32);
      mist.addColorStop(0, awake ? "rgba(241, 240, 229, .32)" : "rgba(241, 240, 229, .62)");
      mist.addColorStop(1, "rgba(241, 240, 229, 0)");
      context.fillStyle = mist;
      context.fillRect(0, 0, width, height);

      const vignette = context.createRadialGradient(width * 0.58, height * 0.5, width * 0.12, width * 0.58, height * 0.5, width * 0.82);
      vignette.addColorStop(0, "rgba(16, 37, 30, 0)");
      vignette.addColorStop(1, "rgba(16, 37, 30, .2)");
      context.fillStyle = vignette;
      context.fillRect(0, 0, width, height);
    };

    const animate = (time: number) => {
      draw(time);
      if (!reducedMotion) frame = window.requestAnimationFrame(animate);
    };

    const observer = new ResizeObserver(() => {
      resize();
      draw(elapsed);
    });
    observer.observe(host);
    if (!reducedMotion) window.addEventListener("pointermove", onPointerMove, { passive: true });
    resize();
    animate(0);

    return () => {
      observer.disconnect();
      if (!reducedMotion) window.removeEventListener("pointermove", onPointerMove);
      window.cancelAnimationFrame(frame);
    };
  }, [awake, reducedMotion]);

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" aria-hidden="true" />;
}
