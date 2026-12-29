"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import { Folio } from "./folio";

const times = [4.45, 9, 12.4, 15.22, 17.54, 20.45, 22.97, 25.1];
const labels = [
  "The front door",
  "The great room",
  "The kitchen",
  "The study",
  "Ardmere",
  "Analysis",
  "Interior",
  "Environmental response",
];
const cap = (x: number, l = 0, h = 1) => Math.min(h, Math.max(l, x));
const ease = (x: number) => cap(x) ** 2 * (3 - 2 * cap(x));
const chapter = (x: number) =>
  times.reduce(
    (best, n, i) => (Math.abs(x - n) < Math.abs(x - times[best]) ? i : best),
    0,
  );
type Controller = {
  go: (x: number) => void;
  skip: (n: number) => void;
  toggle: () => void;
  restart: () => void;
};
export default function Tour({
  initial,
  back,
  book,
}: {
  initial: number;
  back: () => void;
  book: () => void;
}) {
  const film = useRef<HTMLVideoElement>(null),
    ref = useRef<HTMLCanvasElement>(null),
    stage = useRef<HTMLDivElement>(null),
    sheet = useRef<HTMLDivElement>(null),
    control = useRef<Controller | null>(null);
  const [current, select] = useState(Math.max(0, initial)),
    [running, play] = useState(initial < 0),
    [ready, show] = useState(false),
    [flat, fallback] = useState(false);
  useEffect(() => {
    const video = film.current!,
      el = ref.current!,
      root = stage.current!,
      paper = sheet.current!,
      hero = document.querySelector<HTMLElement>(".scene")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let house:
      Awaited<ReturnType<typeof import("./house").buildHouse>> | undefined;
    let movie = false,
      mutedPlayFailed = false,
      dead = false,
      frame = 0,
      last = 0,
      started = false,
      auto = initial < 0 && !reduced,
      time = times[Math.max(0, initial)],
      aim = time,
      turn = 0,
      pitch = 0,
      drag = false,
      downX = 0,
      downY = 0,
      turn0 = 0,
      tilt0 = 0,
      touch = false,
      downTime = 0;
    if (auto) time = aim = 0;
    const setAuto = (v: boolean) => {
      auto = v;
      play(v);
    };
    const queue = () => {
      if (!frame && started) {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      }
    };
    function go(n: number) {
      setAuto(false);
      aim = cap(n, times[0], 25.1);
      if (reduced) time = aim;
      turn = pitch = 0;
      queue();
    }
    function skip(dir: number) {
      const at = auto ? time : aim;
      const next =
        dir > 0
          ? times.find((t) => t > at + 0.08)
          : times
              .slice()
              .reverse()
              .find((t) => t < at - 0.08);
      go(next ?? (dir > 0 ? 25.1 : times[0]));
    }
    function toggle() {
      if (time < 3.35) return;
      if (time >= 25.09) {
        restart();
        return;
      }
      aim = time;
      turn = pitch = 0;
      setAuto(!auto);
      queue();
    }
    function restart() {
      turn = pitch = 0;
      aim = time = initial < 0 && !reduced ? 0 : times[0];
      setAuto(!reduced);
      queue();
    }
    function paint(moving: boolean) {
      if (movie) {
        const target = cap(time - 1.9, 0, 15.17),
          playing = auto && time >= 1.9 && time < 17.06 && !mutedPlayFailed;
        if (!playing && !video.paused) video.pause();
        if (
          (!playing || video.paused) &&
          Math.abs(video.currentTime - target) > 0.012 &&
          (!video.seeking || !moving)
        )
          video.currentTime = target;
        if (playing && video.paused)
          video.play().catch(() => {
            if (!dead && auto) mutedPlayFailed = true;
          });
        video.style.objectPosition =
          50 - turn * 0.42 + "% " + (50 + pitch * 0.65) + "%";
      }
      const step = chapter(time),
        fade = ease((time - 1.94) / 0.49);
      select(step);
      root.style.opacity = String(fade);
      if (initial < 0 && (time < 2.6 || hero.style.visibility !== "hidden")) {
        const u = cap(time / 2.54),
          scale = 1 / (1 - 0.851 * u ** 1.48);
        hero.style.transformOrigin = "59.3% 53.8%";
        hero.style.transform =
          "translate(-50%) translate(" +
          -9.3 * ease(u) +
          "%," +
          -3.8 * ease(u) +
          "%) scale(" +
          scale +
          ")";
        hero.style.transition = "none";
        hero.style.visibility = fade >= 1 ? "hidden" : "visible";
      }
      if (time > 1.9 && time < 17.08) {
        if (house) house.draw(time, turn, pitch, moving);
        else if (!movie) {
          const src = ["tour0", "tour0", "tour1", "tour2", "tour2"][
            Math.min(step, 4)
          ];
          el.style.backgroundImage = "url(./media/" + src + ".webp)";
          el.style.backgroundPosition = 50 - turn * 0.5 + "% center";
        }
      }
      const ratio = el.clientWidth / el.clientHeight;
      const end = ease((time - 16.43) / 0.47);
      const offset = cap((time - 17.66) / (25.1 - 17.66));
      const scroll = (paper.scrollHeight - root.clientHeight) * offset;
      paper.style.transform =
        "translate3d(0," +
        -scroll +
        "px,0) scale(" +
        (1 - (1 - end) * (ratio < 1 ? 0.44 : 0.28)) +
        ")";
      paper.style.opacity = String(end);
      if (paper.inert !== time < 24) paper.inert = time < 24;
      root.style.setProperty("--veil", String(1 - end));
      root.style.setProperty(
        "--title",
        String(
          [
            ease((time - 3.36) / 0.5) * (1 - ease((time - 5.59) / 0.38)),
            ease((time - 8.32) / 0.42) * (1 - ease((time - 9.3) / 0.28)),
            ease((time - 11.78) / 0.38) * (1 - ease((time - 12.7) / 0.33)),
            ease((time - 14.68) / 0.32) * (1 - ease((time - 15.52) / 0.3)),
          ][step] || 0,
        ),
      );
      root.style.setProperty("--chrome", String(ease((time - 3.15) / 0.45)));
      root.style.setProperty("--track", (time / 25.1) * 100 + "%");
      root.classList.toggle("reading", time > 18.57);
      root.classList.toggle("finished", time >= 24.38);
    }
    function loop(now: number) {
      frame = 0;
      const dt = cap((now - last) / 1000, 0, 0.5);
      last = now;
      if (auto) {
        // Use the decoded frame as the clock on software-only browsers.
        // This also keeps the caption holds aligned if playback stalls.
        const linked =
          movie &&
          time >= 1.9 &&
          time < 17.03 &&
          !video.paused &&
          !mutedPlayFailed;
        aim = time = Math.min(
          25.1,
          linked ? 1.9 + video.currentTime : time + dt,
        );
        if (time >= 25.1) setAuto(false);
      } else if (Math.abs(aim - time) < 0.009) time = aim;
      else
        time +=
          Math.sign(aim - time) *
          Math.min(
            Math.abs(aim - time) * (1 - Math.exp(-dt * 11)),
            dt * (2.3 + Math.abs(aim - time) * 0.65),
          );
      const moving = auto || aim !== time;
      paint(moving);
      if (moving) frame = requestAnimationFrame(loop);
    }
    function key(e: KeyboardEvent) {
      if (!started) return;
      if (["ArrowDown", "ArrowRight", "PageDown"].includes(e.key)) {
        skip(1);
        e.preventDefault();
      }
      if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) {
        skip(-1);
        e.preventDefault();
      }
      if (e.key === "Home") go(times[0]);
      if (e.key === "End") go(25.1);
      if (e.code === "Space" && !(e.target instanceof HTMLButtonElement)) {
        toggle();
        e.preventDefault();
      }
    }
    function wheel(e: WheelEvent) {
      if (!started || time < 3.42 || Math.abs(e.deltaY) < 1) return;
      e.preventDefault();
      const dy = e.deltaY * (e.deltaMode === 1 ? 20 : 1);
      if (reduced) {
        skip(Math.sign(dy));
        return;
      }
      go(aim + cap(dy * 0.005, -1.35, 1.35));
    }
    function down(e: PointerEvent) {
      if (!started || time < 3.42 || (e.target as Element).closest("button"))
        return;
      drag = true;
      downX = e.clientX;
      downY = e.clientY;
      turn0 = turn;
      tilt0 = pitch;
      downTime = time;
      touch = e.pointerType !== "mouse" || time > 16.4;
      root.setPointerCapture(e.pointerId);
      aim = time;
      setAuto(false);
    }
    function move(e: PointerEvent) {
      if (!drag) return;
      const x = e.clientX - downX,
        y = e.clientY - downY;
      if (touch && (Math.abs(y) > Math.abs(x) || time > 16.4)) {
        go(downTime - (y * 4) / root.clientHeight);
        return;
      }
      turn = cap(turn0 + (x * 116) / root.clientWidth, -90, 90);
      pitch = cap(tilt0 - (y * 80) / root.clientHeight, -38, 38);
      queue();
    }
    const up = () => {
      drag = false;
    };
    async function init() {
      try {
        if (
          !el.getContext("webgl2", {
            alpha: false,
            antialias: true,
            powerPreference: "high-performance",
          })
        )
          throw Error("WebGL unavailable");
        const { buildHouse } = await import("./house");
        if (dead) return;
        house = await buildHouse(el);
        if (dead) {
          house.dispose();
          return;
        }
        house.draw(Math.max(time, 2), 0, 0, false);
      } catch {
        if (dead) return;
        house?.dispose();
        house = undefined;
        fallback(true);
        movie = await new Promise<boolean>((resolve) => {
          const finish = (ok: boolean) => {
            clearTimeout(limit);
            video.onloadeddata = video.onerror = null;
            resolve(ok);
          };
          const limit = setTimeout(() => finish(false), 16000);
          video.onloadeddata = () => finish(true);
          video.onerror = () => finish(false);
          video.src = "./media/journey.mp4";
          video.load();
        });
        if (movie) video.style.display = "block";
      }
      if (dead) return;
      started = true;
      show(true);
      control.current = { go, skip, toggle, restart };
      paint(false);
      queue();
    }
    root.addEventListener("wheel", wheel, { passive: false });
    root.addEventListener("pointerdown", down);
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerup", up);
    root.addEventListener("pointercancel", up);
    window.addEventListener("keydown", key);
    window.addEventListener("resize", queue);
    void init();
    return () => {
      dead = true;
      video.pause();
      video.removeAttribute("src");
      video.load();
      cancelAnimationFrame(frame);
      house?.dispose();
      control.current = null;
      window.removeEventListener("keydown", key);
      window.removeEventListener("resize", queue);
      root.removeEventListener("wheel", wheel);
      root.removeEventListener("pointerdown", down);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerup", up);
      root.removeEventListener("pointercancel", up);
      for (const p of [
        "transform",
        "transform-origin",
        "visibility",
        "transition",
      ])
        hero.style.removeProperty(p);
    };
  }, [initial]);
  return (
    <>
      {!ready && (
        <button className="prepare glass" onClick={back}>
          Preparing walkthrough… <X size={16} />
        </button>
      )}
      <div ref={stage} className="tour flight">
        <canvas ref={ref} aria-label="Ardmere villa walkthrough" />
        <video
          aria-hidden
          ref={film}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
        />
        <div ref={sheet} className="drawingBoard" inert={current !== 7}>
          <Folio book={book} again={() => control.current?.restart()} />
        </div>
        <div className="tourTop">
          <button className="glass" onClick={back}>
            <X size={16} />
            Back to the lake
          </button>
          <button className="pill" onClick={book}>
            Book a viewing
          </button>
        </div>
        <div className="tourBottom">
          <div className="roomName">
            <div className="eyebrow">
              Ardmere &nbsp; / &nbsp; 0{current + 1}
            </div>
            <h2>{labels[current]}</h2>
            <div className="hint">
              {flat ? "Guided tour" : "Drag to look around"} · Scroll or swipe
              to move
            </div>
          </div>
          <div className="controls">
            <button
              className="circle"
              aria-label="Previous stop"
              onClick={() => control.current?.skip(-1)}
              disabled={current === 0}
            >
              <ChevronLeft />
            </button>
            <button
              className="circle"
              aria-label={running ? "Pause tour" : "Play tour"}
              onClick={() => control.current?.toggle()}
            >
              {running ? <Pause size={17} /> : <Play size={17} />}
            </button>
            <button
              className="circle"
              aria-label="Next stop"
              onClick={() => control.current?.skip(1)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
        <div className="progress" aria-label="Tour chapters">
          {labels.map((name, i) => (
            <button
              key={name}
              aria-label={"Go to " + name}
              aria-current={i === current ? "step" : undefined}
              title={name}
              onClick={() => control.current?.go(times[i])}
            />
          ))}
        </div>
      </div>
    </>
  );
}
