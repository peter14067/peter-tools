import Link from "next/link";
import type { CSSProperties } from "react";

type Tool = {
  href: string;
  emoji: string;
  name: string;
  description: string;
  colorLight: string;
  colorDark: string;
};

const TOOLS: Tool[] = [
  {
    href: "/lottery",
    emoji: "🎯",
    name: "抽獎轉盤",
    description: "輸入參加者名單，轉動轉盤，公平隨機抽出幸運兒。",
    colorLight: "#2a78d6",
    colorDark: "#3987e5",
  },
  {
    href: "/pomodoro",
    emoji: "🍅",
    name: "番茄鐘",
    description: "自訂工作與休息時間，用番茄鐘節奏維持專注力。",
    colorLight: "#1baf7a",
    colorDark: "#199e70",
  },
  {
    href: "/fortune",
    emoji: "🧧",
    name: "好運抽籤",
    description: "誠心抽一支籤，看看今天的運勢、事業、感情與財運。",
    colorLight: "#eda100",
    colorDark: "#c98500",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-black">
      <style>{`
        .tool-card { --accent: var(--accent-light); }
        @media (prefers-color-scheme: dark) {
          .tool-card { --accent: var(--accent-dark); }
        }
      `}</style>

      <header className="sticky top-0 z-10 border-b border-zinc-200/80 bg-zinc-50/80 backdrop-blur dark:border-zinc-800/80 dark:bg-black/80">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <Link
            href="/"
            className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50"
          >
            🧰 Peter 的小工具箱
          </Link>
          <nav className="hidden gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-400 sm:flex">
            {TOOLS.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="transition-colors hover:text-zinc-950 dark:hover:text-zinc-50"
              >
                {tool.emoji} {tool.name}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-4xl px-6 pb-16 pt-20 text-center sm:pt-28">
          <span className="inline-flex items-center rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            Next.js · Tailwind CSS
          </span>
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-5xl">
            Peter 的小工具箱
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-zinc-600 dark:text-zinc-400">
            一個收集生活與工作中好用小工具的地方，簡單、有趣、隨手就能用。
          </p>
          <div className="mt-8">
            <a
              href="#tools"
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              瀏覽工具
              <span aria-hidden>↓</span>
            </a>
          </div>
        </section>

        <section id="tools" className="mx-auto max-w-4xl scroll-mt-20 px-6 pb-24">
          <div className="grid gap-5 sm:grid-cols-3">
            {TOOLS.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="tool-card group flex flex-col rounded-2xl border border-zinc-200 bg-white p-6 transition-all hover:-translate-y-1 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
                style={
                  {
                    "--accent-light": tool.colorLight,
                    "--accent-dark": tool.colorDark,
                  } as CSSProperties
                }
              >
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-xl text-2xl"
                  style={{
                    backgroundColor:
                      "color-mix(in srgb, var(--accent) 16%, transparent)",
                  }}
                >
                  {tool.emoji}
                </div>
                <h2 className="mt-4 text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                  {tool.name}
                </h2>
                <p className="mt-2 flex-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                  {tool.description}
                </p>
                <span
                  className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)] transition-transform group-hover:translate-x-1"
                >
                  前往使用 →
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-3 px-6 py-8 text-center text-sm text-zinc-500 dark:text-zinc-400 sm:flex-row sm:justify-between sm:text-left">
          <p>© {new Date().getFullYear()} Peter 的小工具箱</p>
          <div className="flex items-center gap-4">
            {TOOLS.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="transition-colors hover:text-zinc-950 dark:hover:text-zinc-50"
              >
                {tool.name}
              </Link>
            ))}
          </div>
          <p className="text-xs text-zinc-400 dark:text-zinc-600">
            Built with Next.js &amp; Tailwind CSS
          </p>
        </div>
      </footer>
    </div>
  );
}
