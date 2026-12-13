import { Search, Sparkles, ShieldCheck } from "lucide-react";
import PipelineFrame from "./PipelineFrame.jsx";
import { Arrow, StageCaption, VectorCells, ease, makeClusters, makeVector, seg } from "./primitives.jsx";

const STAGES = [
  { label: "Ask", duration: 3000 },
  { label: "Understand", duration: 2600 },
  { label: "Compare", duration: 3600 },
  { label: "Assess", duration: 3200 },
  { label: "Generate", duration: 3000 },
  { label: "Guide", duration: 5200 },
];

const QUESTION = "How can I improve fish health in my pond?";
const ANSWER =
  "Start with regular checks of dissolved oxygen, temperature and water clarity. Review feeding habits and fish behaviour together, then make gradual changes that protect stock health and support sustainable aquafarm growth.";

const { points } = makeClusters(11);
const QUERY = { x: 70, y: 32 };
const nearest = [...points]
  .map((p) => ({ ...p, d: Math.hypot(p.x - QUERY.x, p.y - QUERY.y) }))
  .sort((a, b) => a.d - b.d)
  .slice(0, 3);

const RETRIEVED = [
  { score: 0.92, page: "p. 7", text: "Check dissolved oxygen, water temperature and clarity when fish behaviour changes…" },
  { score: 0.88, page: "p. 4", text: "Observe feeding response and swimming patterns as part of routine stock checks…" },
  { score: 0.81, page: "p. 9", text: "Make gradual water-quality changes and record the results for follow-up…" },
];

function AskScene({ t }) {
  const chars = Math.floor(seg(t, 0.1, 0.8) * QUESTION.length);
  return (
    <div className="flex h-full items-center justify-center px-5">
      <div className="w-full max-w-lg">
        <div className="flex items-center gap-3 rounded-2xl border border-cream/15 bg-ink px-4 py-4">
          <Search className="size-5 shrink-0 text-mint" aria-hidden="true" />
          <p className={`min-h-6 flex-1 text-sm text-cream sm:text-base ${t < 0.85 ? "caret" : ""}`}>{QUESTION.slice(0, chars)}</p>
          <span
            className="rounded-lg bg-mint px-3 py-1.5 text-xs font-semibold text-ink transition-transform"
            style={{ transform: `scale(${t > 0.85 ? 0.92 : 1})` }}
          >
            Ask
          </span>
        </div>
        <p className="mt-3 text-center font-mono text-[10px] tracking-wider text-cream/40 uppercase">
          Reviewing water, fish and farm observations
        </p>
      </div>
    </div>
  );
}

function EmbedQueryScene({ t }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 px-5 sm:flex-row">
      <p className="max-w-[220px] rounded-xl border border-cream/10 bg-ink px-4 py-3 text-sm text-cream/80">{QUESTION}</p>
      <Arrow className="rotate-90 sm:rotate-0" />
      <div className="rounded-xl border border-mint/30 bg-mint/5 p-4">
        <VectorCells values={makeVector(99, 16)} revealed={seg(t, 0.15, 0.85)} />
        <p className="mt-2 font-mono text-[10px] text-mint">query_vector · 1536d</p>
      </div>
    </div>
  );
}

function SearchScene({ t }) {
  const radius = ease(seg(t, 0.1, 0.6)) * 16;
  const lines = seg(t, 0.5, 0.9);
  return (
    <div className="absolute inset-0 px-4 pt-14 pb-4">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="grid-lines size-full rounded-xl" aria-hidden="true">
        {points.map((p, i) => {
          const hit = nearest.some((n) => n.x === p.x && n.y === p.y);
          return (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={hit && lines > 0 ? 1.9 : 1.2}
              fill={hit && lines > 0 ? "#5ff2b0" : "#f3f1ea"}
              opacity={hit && lines > 0 ? 1 : 0.28}
            />
          );
        })}
        <ellipse cx={QUERY.x} cy={QUERY.y} rx={radius} ry={radius * 1.2} fill="rgba(95,242,176,0.08)" stroke="#5ff2b0" strokeWidth="0.3" strokeDasharray="1 1" />
        {nearest.map((n, i) => (
          <line
            key={i}
            x1={QUERY.x}
            y1={QUERY.y}
            x2={QUERY.x + (n.x - QUERY.x) * lines}
            y2={QUERY.y + (n.y - QUERY.y) * lines}
            stroke="#5ff2b0"
            strokeWidth="0.35"
          />
        ))}
        <circle cx={QUERY.x} cy={QUERY.y} r="2.2" fill="#f2b54a" stroke="#07110e" strokeWidth="0.4" />
      </svg>
      <span
        className="absolute rounded-full bg-amber px-2.5 py-1 font-mono text-[10px] text-ink"
        style={{ left: `${QUERY.x}%`, top: `calc(${QUERY.y * 0.75}% + 3.5rem)`, transform: "translate(-50%, -160%)" }}
      >
        your question
      </span>
      <p className="absolute right-5 bottom-6 font-mono text-[10px] text-mint" style={{ opacity: lines }}>
        cosine similarity · top-k = 3
      </p>
    </div>
  );
}

function RetrieveScene({ t }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2.5 px-5 pt-10">
      {RETRIEVED.map((r, i) => {
        const p = ease(seg(t, i * 0.2, i * 0.2 + 0.35));
        return (
          <div
            key={r.page}
            className="flex w-full max-w-lg items-start gap-3 rounded-xl border border-cream/10 bg-ink px-4 py-3"
            style={{ opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}
          >
            <span className="rounded-md bg-mint/15 px-2 py-1 font-mono text-[11px] text-mint tabular-nums">{r.score.toFixed(2)}</span>
            <p className="flex-1 text-xs leading-relaxed text-cream/75 sm:text-sm">{r.text}</p>
            <span className="font-mono text-[10px] whitespace-nowrap text-cream/40">{r.page}</span>
          </div>
        );
      })}
    </div>
  );
}

function GenerateScene({ t }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-5 pt-8 sm:flex-row sm:gap-5">
      <div className="space-y-2">
        <p className="rounded-lg border border-cream/10 bg-ink px-3 py-2 font-mono text-[10px] text-cream/60">question</p>
        <p className="rounded-lg border border-mint/30 bg-mint/5 px-3 py-2 font-mono text-[10px] text-mint">3 retrieved chunks</p>
        <p className="rounded-lg border border-cream/10 bg-ink px-3 py-2 font-mono text-[10px] text-cream/60">“answer only from sources”</p>
      </div>
      <Arrow className="rotate-90 sm:rotate-0" />
      <div className="relative grid size-24 place-items-center rounded-3xl bg-mint text-ink">
        <span className="pulse-ring absolute inset-0 rounded-3xl bg-mint" aria-hidden="true" />
        <Sparkles className="relative size-9" style={{ transform: `rotate(${t * 180}deg)` }} aria-hidden="true" />
      </div>
      <div className="flex gap-1" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, i) => (
          <span
            key={i}
            className="h-2 w-5 rounded-full bg-mint"
            style={{ opacity: seg(t, 0.3 + i * 0.1, 0.4 + i * 0.1) }}
          />
        ))}
      </div>
    </div>
  );
}

function AnswerScene({ t }) {
  const chars = Math.floor(seg(t, 0.05, 0.75) * ANSWER.length);
  return (
    <div className="flex h-full items-center justify-center px-5 pt-10">
      <div className="w-full max-w-lg rounded-2xl bg-cream p-5 text-ink">
        <p className="text-xs font-semibold text-ink/50">{QUESTION}</p>
        <p className={`mt-3 min-h-24 text-sm leading-relaxed sm:text-[15px] ${t < 0.75 ? "caret" : ""}`}>{ANSWER.slice(0, chars)}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2" style={{ opacity: seg(t, 0.75, 0.9) }}>
          {RETRIEVED.map((r) => (
            <span key={r.page} className="rounded-full border border-ink/15 bg-white px-2.5 py-1 font-mono text-[10px]">
              [{r.page}]
            </span>
          ))}
          <span className="ml-auto flex items-center gap-1 font-mono text-[10px] text-emerald">
            <ShieldCheck className="size-3.5" aria-hidden="true" /> grounded in 3 sources
          </span>
        </div>
      </div>
    </div>
  );
}

const SCENES = [
  { C: AskScene, eyebrow: "01 · Ask", title: "Ask about your aquafarm" },
  { C: EmbedQueryScene, eyebrow: "02 · Understand", title: "The AI model understands your question" },
  { C: SearchScene, eyebrow: "03 · Compare", title: "Compare fish and water signals" },
  { C: RetrieveScene, eyebrow: "04 · Assess", title: "Assess the strongest farm indicators" },
  { C: GenerateScene, eyebrow: "05 · Generate", title: "Our model turns signals into guidance" },
  { C: AnswerScene, eyebrow: "06 · Guide", title: "A clear next step for healthier fish" },
];

export default function AnswerAnimation() {
  return (
    <PipelineFrame
      title="KBTech / question → farm guidance"
      stages={STAGES}
      label="Animated walkthrough: a farm question is understood, fish and water signals are compared, and KBTech's AI model creates practical guidance."
    >
      {(stage, t) => {
        const { C, eyebrow, title } = SCENES[stage];
        return (
          <div key={stage} className="fade-in absolute inset-0">
            <StageCaption eyebrow={eyebrow} title={title} />
            <C t={t} />
          </div>
        );
      }}
    </PipelineFrame>
  );
}
