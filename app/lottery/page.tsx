"use client";

import Link from "next/link";
import { useRef, useState } from "react";

const SIZE = 320;
const CENTER = SIZE / 2;
const RADIUS = SIZE / 2 - 6;
const SPIN_MS = 4200;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(angleRad), y: cy + r * Math.sin(angleRad) };
}

function wedgePath(startAngle: number, endAngle: number) {
  const start = polarToCartesian(CENTER, CENTER, RADIUS, startAngle);
  const end = polarToCartesian(CENTER, CENTER, RADIUS, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${CENTER} ${CENTER} L ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
}

const DEFAULT_NAMES = ["小明", "小華", "小美", "阿強"];

export default function LotteryPage() {
  const [namesText, setNamesText] = useState(DEFAULT_NAMES.join("\n"));
  const [entries, setEntries] = useState<string[]>(DEFAULT_NAMES);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const applyNames = () => {
    const parsed = Array.from(
      new Set(
        namesText
          .split(/[\n,、]/)
          .map((s) => s.trim())
          .filter(Boolean)
      )
    );
    setEntries(parsed);
    setWinner(null);
  };

  const removeEntry = (name: string) => {
    setEntries((prev) => prev.filter((e) => e !== name));
    setNamesText((prev) =>
      prev
        .split(/[\n,、]/)
        .map((s) => s.trim())
        .filter((s) => s && s !== name)
        .join("\n")
    );
  };

  const spin = () => {
    if (spinning || entries.length < 2) return;

    setWinner(null);
    setSpinning(true);

    const targetIndex = Math.floor(Math.random() * entries.length);
    const each = 360 / entries.length;
    const targetCenter = targetIndex * each + each / 2;
    const desiredMod = (360 - targetCenter + 360) % 360;

    const base = rotation - (rotation % 360);
    let next = base + 5 * 360 + desiredMod;
    if (next <= rotation) next += 360;
    setRotation(next);

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setWinner(entries[targetIndex]);
      setSpinning(false);
    }, SPIN_MS);
  };

  const each = entries.length > 0 ? 360 / entries.length : 360;

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-12 dark:bg-black">
      <style>{`
        .lottery-wheel {
          --seg-0: #2a78d6; --seg-1: #eb6834; --seg-2: #1baf7a; --seg-3: #eda100;
          --seg-4: #e87ba4; --seg-5: #008300; --seg-6: #4a3aa7; --seg-7: #e34948;
        }
        @media (prefers-color-scheme: dark) {
          .lottery-wheel {
            --seg-0: #3987e5; --seg-1: #d95926; --seg-2: #199e70; --seg-3: #c98500;
            --seg-4: #d55181; --seg-5: #008300; --seg-6: #9085e9; --seg-7: #e66767;
          }
        }
      `}</style>

      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="text-sm font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          ← 回工具首頁
        </Link>

        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          🎯 抽獎轉盤
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          輸入名單、按下開始抽獎，轉盤停下時指到誰就是得獎者。
        </p>

        <div className="mt-8 grid gap-8 sm:grid-cols-[320px_1fr]">
          {/* Wheel */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative" style={{ width: SIZE, height: SIZE }}>
              {/* pointer */}
              <div
                className="absolute left-1/2 top-[-2px] z-10 h-0 w-0 -translate-x-1/2"
                style={{
                  borderLeft: "12px solid transparent",
                  borderRight: "12px solid transparent",
                  borderTop: "20px solid var(--foreground)",
                }}
              />
              {entries.length > 0 ? (
                <svg
                  className="lottery-wheel"
                  width={SIZE}
                  height={SIZE}
                  viewBox={`0 0 ${SIZE} ${SIZE}`}
                  style={{
                    transform: `rotate(${rotation}deg)`,
                    transition: spinning
                      ? `transform ${SPIN_MS}ms cubic-bezier(0.15,0.65,0.15,1)`
                      : "none",
                  }}
                >
                  <circle
                    cx={CENTER}
                    cy={CENTER}
                    r={RADIUS + 2}
                    fill="none"
                    stroke="var(--foreground)"
                    strokeOpacity={0.15}
                    strokeWidth={2}
                  />
                  {entries.map((name, i) => {
                    const start = i * each;
                    const end = (i + 1) * each;
                    const mid = start + each / 2;
                    const labelPos = polarToCartesian(
                      CENTER,
                      CENTER,
                      RADIUS * 0.62,
                      mid
                    );
                    return (
                      <g key={`${name}-${i}`}>
                        <path
                          d={wedgePath(start, end)}
                          fill={`var(--seg-${i % 8})`}
                          stroke="var(--background)"
                          strokeWidth={2}
                        />
                        <text
                          x={labelPos.x}
                          y={labelPos.y}
                          transform={`rotate(${mid}, ${labelPos.x}, ${labelPos.y})`}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fontSize={13}
                          fontWeight={600}
                          fill="#ffffff"
                          stroke="rgba(0,0,0,0.35)"
                          strokeWidth={3}
                          paintOrder="stroke"
                        >
                          {name.length > 6 ? `${name.slice(0, 6)}…` : name}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-full border border-dashed border-zinc-300 text-sm text-zinc-400 dark:border-zinc-700">
                  請先輸入名單
                </div>
              )}
            </div>

            <button
              onClick={spin}
              disabled={spinning || entries.length < 2}
              className="w-full rounded-lg bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 dark:disabled:bg-zinc-700 dark:disabled:text-zinc-400"
            >
              {spinning ? "轉盤轉動中…" : "開始抽獎"}
            </button>

            <div className="h-14 w-full rounded-lg border border-zinc-200 bg-white px-4 py-2 text-center dark:border-zinc-800 dark:bg-zinc-900">
              {winner ? (
                <>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    🎉 得獎者
                  </p>
                  <p className="truncate text-lg font-bold text-zinc-950 dark:text-zinc-50">
                    {winner}
                  </p>
                </>
              ) : (
                <p className="flex h-full items-center justify-center text-sm text-zinc-400">
                  {entries.length < 2 ? "至少需要 2 位參加者" : "尚未抽獎"}
                </p>
              )}
            </div>
            {winner && (
              <button
                onClick={() => removeEntry(winner)}
                className="text-xs font-medium text-zinc-500 underline underline-offset-2 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                將「{winner}」從名單移除
              </button>
            )}
          </div>

          {/* Name list management */}
          <div className="flex flex-col gap-3">
            <label
              htmlFor="names"
              className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              名單（每行一位，或用逗號分隔）
            </label>
            <textarea
              id="names"
              value={namesText}
              onChange={(e) => setNamesText(e.target.value)}
              rows={6}
              className="w-full resize-y rounded-lg border border-zinc-300 bg-white p-3 text-sm text-zinc-900 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              placeholder={"小明\n小華\n小美"}
            />
            <button
              onClick={applyNames}
              className="self-start rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              更新名單
            </button>

            <div className="mt-2">
              <p className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                目前參加者（{entries.length}）
              </p>
              <ul className="flex flex-wrap gap-2">
                {entries.map((name, i) => (
                  <li
                    key={`${name}-${i}`}
                    className="flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white py-1 pl-3 pr-1.5 text-sm text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                  >
                    <span
                      className="inline-block h-2 w-2 shrink-0 rounded-full"
                      style={{
                        backgroundColor: [
                          "#2a78d6",
                          "#eb6834",
                          "#1baf7a",
                          "#eda100",
                          "#e87ba4",
                          "#008300",
                          "#4a3aa7",
                          "#e34948",
                        ][i % 8],
                      }}
                    />
                    {name}
                    <button
                      onClick={() => removeEntry(name)}
                      aria-label={`移除 ${name}`}
                      className="ml-1 rounded-full px-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
