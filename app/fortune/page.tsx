"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";

function subscribeDarkMode(callback: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}
function getDarkModeSnapshot() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}
function getDarkModeServerSnapshot() {
  return false;
}

type Aspects = {
  career: string;
  love: string;
  money: string;
  health: string;
};

type Rank = {
  name: string;
  weight: number;
  colorLight: string;
  colorDark: string;
  tagline: string;
  aspects: Aspects;
};

const RANKS: Rank[] = [
  {
    name: "大吉",
    weight: 8,
    colorLight: "#0ca30c",
    colorDark: "#0ca30c",
    tagline: "運勢極佳，諸事順遂，勇敢向前！",
    aspects: {
      career: "努力將獲得肯定，適合主動出擊、把握機會。",
      love: "感情甜蜜升溫，單身者有機會遇到心動對象。",
      money: "財運亨通，正財偏財皆有斬獲。",
      health: "精神飽滿，身心狀態極佳。",
    },
  },
  {
    name: "中吉",
    weight: 14,
    colorLight: "#1baf7a",
    colorDark: "#199e70",
    tagline: "運勢不錯，穩中帶喜。",
    aspects: {
      career: "按部就班就能有好成果，不必躁進。",
      love: "感情穩定發展，多溝通更加分。",
      money: "收入穩定，適合規劃儲蓄與理財。",
      health: "狀況良好，維持規律作息即可。",
    },
  },
  {
    name: "小吉",
    weight: 20,
    colorLight: "#4f9d5b",
    colorDark: "#66b571",
    tagline: "小有好運，保持平常心。",
    aspects: {
      career: "會有小驚喜，注意細節決定成敗。",
      love: "平淡中見溫馨，主動關心對方更好。",
      money: "財運普通，量入為出較安心。",
      health: "留意休息，避免過度勳勞。",
    },
  },
  {
    name: "吉",
    weight: 26,
    colorLight: "#c9971f",
    colorDark: "#d9ab3d",
    tagline: "運勢平順，宜守不宜攻。",
    aspects: {
      career: "維持現狀為佳，避免貿然改變。",
      love: "感情平穩，耐心經營關係。",
      money: "財務平平，不宜投機躁進。",
      health: "無大礙，注意飲食均衡。",
    },
  },
  {
    name: "凶",
    weight: 20,
    colorLight: "#eb6834",
    colorDark: "#d95926",
    tagline: "諸事不順，凡事多加小心。",
    aspects: {
      career: "容易遇到阻礙，決策前務必三思。",
      love: "溝通易生誤會，多點耐心與體諒。",
      money: "財運欠佳，避免大額支出或借貸。",
      health: "注意身體警訊，宜多休息。",
    },
  },
  {
    name: "大凶",
    weight: 12,
    colorLight: "#d03b3b",
    colorDark: "#e66767",
    tagline: "運勢低迷，宜謹言慎行、靜待時機。",
    aspects: {
      career: "諸事不宜躁進，避免衝突與貿然決定。",
      love: "感情易生波折，先照顧好自己。",
      money: "破財機率高，避免簽約或投資。",
      health: "健康亮紅燈，務必多加留意。",
    },
  },
];

const STEPS = 18;
const STEP_BASE_DELAY = 60;
const STEP_EXTRA_DELAY = 220;

function pickWeightedIndex(ranks: Rank[]) {
  const total = ranks.reduce((sum, r) => sum + r.weight, 0);
  let r = Math.random() * total;
  for (let i = 0; i < ranks.length; i++) {
    r -= ranks[i].weight;
    if (r <= 0) return i;
  }
  return ranks.length - 1;
}

export default function FortunePage() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [revealing, setRevealing] = useState(false);
  const [result, setResult] = useState<Rank | null>(null);
  const isDark = useSyncExternalStore(
    subscribeDarkMode,
    getDarkModeSnapshot,
    getDarkModeServerSnapshot
  );
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach(clearTimeout);
    };
  }, []);

  const colorFor = (rank: Rank) => (isDark ? rank.colorDark : rank.colorLight);

  const draw = () => {
    if (revealing) return;
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];

    const targetIndex = pickWeightedIndex(RANKS);
    setResult(null);
    setRevealing(true);

    let cumulative = 0;
    for (let i = 0; i < STEPS; i++) {
      const t = i / (STEPS - 1);
      const delay = STEP_BASE_DELAY + t * t * STEP_EXTRA_DELAY;
      cumulative += delay;
      const stepIndex =
        ((targetIndex - (STEPS - 1 - i)) % RANKS.length + RANKS.length) %
        RANKS.length;
      const isLast = i === STEPS - 1;

      const id = setTimeout(() => {
        setActiveIndex(stepIndex);
        if (isLast) {
          setResult(RANKS[targetIndex]);
          setRevealing(false);
        }
      }, cumulative);
      timeoutsRef.current.push(id);
    }
  };

  const reset = () => {
    setResult(null);
    setActiveIndex(null);
  };

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-12 dark:bg-black">
      <style>{`
        .fortune-chip[data-active="true"] {
          transform: scale(1.12);
          box-shadow: 0 6px 16px -4px var(--chip-color);
        }
      `}</style>

      <div className="mx-auto max-w-2xl">
        <Link
          href="/"
          className="text-sm font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          ← 回工具首頁
        </Link>

        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          🧧 好運抽籤
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          誠心抽一支籤，看看今天的運勢如何。
        </p>

        <div className="mt-8 flex flex-col items-center gap-6">
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {RANKS.map((rank, i) => {
              const isActive = activeIndex === i;
              const isFinal = !revealing && result?.name === rank.name;
              const dim = !isActive && !isFinal;
              const color = colorFor(rank);
              return (
                <div
                  key={rank.name}
                  data-active={isActive || isFinal}
                  className="fortune-chip flex h-16 w-16 items-center justify-center rounded-xl border text-sm font-bold transition-all duration-150 sm:h-20 sm:w-20"
                  style={
                    {
                      "--chip-color": color,
                      borderColor: dim ? "var(--foreground)" : color,
                      color: dim ? "var(--foreground)" : color,
                      opacity: dim ? 0.35 : 1,
                      backgroundColor: dim ? "transparent" : `${color}1a`,
                    } as CSSProperties
                  }
                >
                  {rank.name}
                </div>
              );
            })}
          </div>

          <button
            onClick={draw}
            disabled={revealing}
            className="rounded-full bg-zinc-950 px-8 py-3 text-base font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {revealing ? "抽籤中…" : result ? "再抽一次" : "🎋 開始抽籤"}
          </button>

          {result && !revealing && (
            <div className="w-full rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-center justify-between">
                <span
                  className="text-3xl font-extrabold"
                  style={{ color: colorFor(result) }}
                >
                  {result.name}
                </span>
                <span className="text-sm text-zinc-500 dark:text-zinc-400">
                  今日運勢
                </span>
              </div>
              <p className="mt-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                {result.tagline}
              </p>

              <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-950">
                  <dt className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    💼 事業
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-800 dark:text-zinc-200">
                    {result.aspects.career}
                  </dd>
                </div>
                <div className="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-950">
                  <dt className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    💕 感情
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-800 dark:text-zinc-200">
                    {result.aspects.love}
                  </dd>
                </div>
                <div className="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-950">
                  <dt className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    💰 財運
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-800 dark:text-zinc-200">
                    {result.aspects.money}
                  </dd>
                </div>
                <div className="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-950">
                  <dt className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    🩺 健康
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-800 dark:text-zinc-200">
                    {result.aspects.health}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          {result && !revealing && (
            <button
              onClick={reset}
              className="text-xs font-medium text-zinc-500 underline underline-offset-2 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              清除結果
            </button>
          )}

          <p className="text-center text-xs text-zinc-400">
            僅供參考娛樂，好運掌握在自己手中 ✨
          </p>
        </div>
      </div>
    </div>
  );
}
