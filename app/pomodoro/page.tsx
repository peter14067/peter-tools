"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Mode = "work" | "short" | "long";

const MODE_LABEL: Record<Mode, string> = {
  work: "專注工作",
  short: "短休息",
  long: "長休息",
};

const RADIUS = 120;
const STROKE = 14;
const CIRC = 2 * Math.PI * RADIUS;

function formatTime(totalSeconds: number) {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60)
    .toString()
    .padStart(2, "0");
  const sec = (s % 60).toString().padStart(2, "0");
  return `${m}:${sec}`;
}

type Settings = { work: number; short: number; long: number; cycles: number };

export default function PomodoroPage() {
  const [settings, setSettings] = useState<Settings>({
    work: 25,
    short: 5,
    long: 15,
    cycles: 4,
  });
  const [mode, setMode] = useState<Mode>("work");
  const [secondsLeft, setSecondsLeft] = useState(settings.work * 60);
  const [running, setRunning] = useState(false);
  const [completedWork, setCompletedWork] = useState(0);

  const endTimeRef = useRef<number | null>(null);
  const modeRef = useRef(mode);
  const completedWorkRef = useRef(completedWork);
  const settingsRef = useRef(settings);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);
  useEffect(() => {
    completedWorkRef.current = completedWork;
  }, [completedWork]);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  const beep = () => {
    try {
      type AudioCtor = typeof AudioContext;
      const Ctx: AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: AudioCtor })
          .webkitAudioContext;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch {
      // audio not available; fail silently
    }
  };

  const advancePhase = () => {
    const current = modeRef.current;
    let next: Mode;
    let nextCompleted = completedWorkRef.current;

    if (current === "work") {
      nextCompleted = completedWorkRef.current + 1;
      next =
        nextCompleted % settingsRef.current.cycles === 0 ? "long" : "short";
    } else {
      next = "work";
    }

    setCompletedWork(nextCompleted);
    setMode(next);
    const dur = settingsRef.current[next] * 60;
    setSecondsLeft(dur);
    endTimeRef.current = Date.now() + dur * 1000;

    beep();
    if (
      typeof Notification !== "undefined" &&
      Notification.permission === "granted"
    ) {
      new Notification(`${MODE_LABEL[next]}開始`, {
        body:
          next === "work" ? "休息結束，回來專注吧！" : "辛苦了，休息一下吧。",
      });
    }
  };

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      if (endTimeRef.current == null) return;
      const remain = Math.max(
        0,
        Math.round((endTimeRef.current - Date.now()) / 1000)
      );
      setSecondsLeft(remain);
      if (remain <= 0) {
        advancePhase();
      }
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  useEffect(() => {
    document.title = running
      ? `${formatTime(secondsLeft)} · ${MODE_LABEL[mode]} — 番茄鐘`
      : "Peter 的小工具箱";
    return () => {
      document.title = "Peter 的小工具箱";
    };
  }, [running, secondsLeft, mode]);

  const start = () => {
    if (secondsLeft <= 0) return;
    if (
      typeof Notification !== "undefined" &&
      Notification.permission === "default"
    ) {
      Notification.requestPermission();
    }
    endTimeRef.current = Date.now() + secondsLeft * 1000;
    setRunning(true);
  };

  const pause = () => setRunning(false);

  const reset = () => {
    setRunning(false);
    setMode("work");
    setCompletedWork(0);
    setSecondsLeft(settingsRef.current.work * 60);
    endTimeRef.current = null;
  };

  const skip = () => {
    setRunning(false);
    advancePhase();
  };

  const updateSetting = (key: keyof Settings, value: number) => {
    if (Number.isNaN(value) || value < 1) return;
    setSettings((prev) => ({ ...prev, [key]: value }));
    if (!running && key === mode) {
      setSecondsLeft(value * 60);
    }
  };

  const duration = settings[mode] * 60;
  const fraction = duration > 0 ? secondsLeft / duration : 0;
  const dashOffset = CIRC * (1 - Math.min(1, Math.max(0, fraction)));
  const cycles = settings.cycles;
  const dotsFilled = completedWork % cycles;

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-12 dark:bg-black">
      <style>{`
        .pomodoro {
          --mode-work: #2a78d6; --mode-short: #1baf7a; --mode-long: #4a3aa7;
        }
        @media (prefers-color-scheme: dark) {
          .pomodoro { --mode-work: #3987e5; --mode-short: #199e70; --mode-long: #9085e9; }
        }
      `}</style>

      <div className="pomodoro mx-auto max-w-md">
        <Link
          href="/"
          className="text-sm font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          ← 回工具首頁
        </Link>

        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          🍅 番茄鐘
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          專注工作、定時休息，幫助你維持節奏。
        </p>

        <div className="mt-8 flex flex-col items-center gap-6">
          <div className="relative" style={{ width: 280, height: 280 }}>
            <svg
              width={280}
              height={280}
              viewBox="0 0 280 280"
              className="-rotate-90"
            >
              <circle
                cx={140}
                cy={140}
                r={RADIUS}
                fill="none"
                stroke="var(--foreground)"
                strokeOpacity={0.12}
                strokeWidth={STROKE}
              />
              <circle
                cx={140}
                cy={140}
                r={RADIUS}
                fill="none"
                stroke={`var(--mode-${mode})`}
                strokeWidth={STROKE}
                strokeLinecap="round"
                strokeDasharray={CIRC}
                strokeDashoffset={dashOffset}
                style={{ transition: "stroke-dashoffset 0.25s linear" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
              <span
                className="text-sm font-medium"
                style={{ color: `var(--mode-${mode})` }}
              >
                {MODE_LABEL[mode]}
              </span>
              <span className="text-5xl font-bold tabular-nums text-zinc-950 dark:text-zinc-50">
                {formatTime(secondsLeft)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {Array.from({ length: cycles }).map((_, i) => (
              <span
                key={i}
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor:
                    i < dotsFilled ? "var(--mode-work)" : "var(--foreground)",
                  opacity: i < dotsFilled ? 1 : 0.15,
                }}
              />
            ))}
          </div>

          <div className="flex w-full gap-2">
            <button
              onClick={running ? pause : start}
              className="flex-1 rounded-lg bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              {running ? "暫停" : secondsLeft <= 0 ? "開始" : "繼續"}
            </button>
            <button
              onClick={skip}
              className="rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              跳過
            </button>
            <button
              onClick={reset}
              className="rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              重置
            </button>
          </div>

          <div className="w-full rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <p className="mb-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              時間設定（分鐘）
            </p>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <label className="flex flex-col gap-1 text-zinc-600 dark:text-zinc-400">
                工作
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={settings.work}
                  onChange={(e) =>
                    updateSetting("work", parseInt(e.target.value, 10))
                  }
                  className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-zinc-900 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </label>
              <label className="flex flex-col gap-1 text-zinc-600 dark:text-zinc-400">
                短休息
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={settings.short}
                  onChange={(e) =>
                    updateSetting("short", parseInt(e.target.value, 10))
                  }
                  className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-zinc-900 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </label>
              <label className="flex flex-col gap-1 text-zinc-600 dark:text-zinc-400">
                長休息
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={settings.long}
                  onChange={(e) =>
                    updateSetting("long", parseInt(e.target.value, 10))
                  }
                  className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-zinc-900 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </label>
              <label className="flex flex-col gap-1 text-zinc-600 dark:text-zinc-400">
                幾輪後長休息
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={settings.cycles}
                  onChange={(e) =>
                    updateSetting("cycles", parseInt(e.target.value, 10))
                  }
                  className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-zinc-900 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
