import { UploadCloud, Database } from "lucide-react";
import PipelineFrame from "./PipelineFrame.jsx";
import { Arrow, DocPage, FileCard, StageCaption, VectorCells, clamp, ease, makeVector, seg } from "./primitives.jsx";

const STAGES = [
  { label: "Observe", duration: 3000 },
  { label: "Water", duration: 2600 },
  { label: "Fish health", duration: 3600 },
  { label: "Analyse", duration: 3400 },
  { label: "AI guidance", duration: 4200 },
];

const EXTRACTED =
  "The second law of thermodynamics states that the total entropy of an isolated system can never decrease over time. Heat flows spontaneously from hotter to colder bodies, which is why no engine can convert heat entirely into work.";

const CHUNKS = [
  { text: "The second law of thermodynamics states that the total entropy…", color: "#5ff2b0" },
  { text: "…entropy of an isolated system can never decrease over time.", color: "#f2b54a" },
  { text: "Heat flows spontaneously from hotter to colder bodies…", color: "#8fb8ff" },
  { text: "…which is why no engine can convert heat entirely into work.", color: "#f59ec0" },
];

function Upload({ t }) {
  const drop = ease(seg(t, 0, 0.35));
  const progress = seg(t, 0.35, 0.95);
  return (
    <div className="flex h-full flex-col items-center justify-center px-6">
      <div className="relative flex w-full max-w-md flex-col items-center rounded-3xl border-2 border-dashed border-mint/40 bg-mint/[0.03] px-6 py-10">
        <UploadCloud className="size-9 text-mint" aria-hidden="true" />
        <p className="mt-3 text-sm text-cream/60">Add pond observations to start</p>
        <FileCard
          name="pond-observations.csv"
          meta={`2.4 MB · ${Math.round(progress * 100)}% uploaded`}
          className="mt-6 w-full max-w-xs"
          style={{ transform: `translateY(${(1 - drop) * -90}px)`, opacity: drop }}
        />
        <div className="mt-4 h-1 w-full max-w-xs overflow-hidden rounded-full bg-cream/10">
          <div className="h-full rounded-full bg-mint" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>
    </div>
  );
}

function Display({ t }) {
  return (
    <div className="flex h-full items-center justify-center gap-6 px-6 pt-10">
      <div className="w-40 sm:w-52" style={{ transform: `scale(${0.9 + ease(t) * 0.1})` }}>
        <DocPage t={t} />
      </div>
      <div className="hidden w-48 space-y-3 sm:block">
        {["12 pages", "4,812 words", "English · Bengali", "Scanned: no"].map((s, i) => (
          <p
            key={s}
            className="rounded-lg border border-cream/10 bg-ink-3 px-3 py-2 font-mono text-[11px] text-cream/70"
            style={{ opacity: seg(t, 0.2 + i * 0.12, 0.4 + i * 0.12) }}
          >
            {s}
          </p>
        ))}
      </div>
    </div>
  );
}

function Extract({ t }) {
  const chars = Math.floor(seg(t, 0.1, 0.95) * EXTRACTED.length);
  return (
    <div className="flex h-full items-center justify-center gap-4 px-5 pt-10 sm:gap-6">
      <div className="w-28 shrink-0 sm:w-44">
        <DocPage scan={(t * 2) % 1 > 0.5 ? 2 - ((t * 2) % 1) * 2 : ((t * 2) % 1) * 2} />
      </div>
      <Arrow className="hidden sm:block" />
      <div className="h-56 w-full max-w-xs overflow-hidden rounded-xl border border-cream/10 bg-ink p-4 font-mono text-[11px] leading-relaxed text-mint-soft sm:text-xs">
        <p className="mb-2 text-[10px] tracking-widest text-cream/40 uppercase">extracted.txt</p>
        <p className={t < 0.98 ? "caret" : ""}>{EXTRACTED.slice(0, chars)}</p>
      </div>
    </div>
  );
}

function Chunk({ t }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2.5 px-5 pt-10">
      {CHUNKS.map((c, i) => {
        const p = ease(seg(t, i * 0.18, i * 0.18 + 0.3));
        return (
          <div key={i} className="flex w-full max-w-lg items-center gap-3" style={{ opacity: p, transform: `translateX(${(1 - p) * -30}px)` }}>
            <span className="w-14 shrink-0 font-mono text-[10px] text-cream/40">chunk_{i + 1}</span>
            <p
              className="flex-1 rounded-lg border-l-4 bg-ink-3 px-3 py-2.5 text-xs text-cream/80 sm:text-sm"
              style={{ borderColor: c.color }}
            >
              {c.text}
            </p>
          </div>
        );
      })}
      <p className="mt-2 font-mono text-[10px] tracking-wider text-cream/40 uppercase" style={{ opacity: seg(t, 0.75, 0.9) }}>
        512 tokens · 64 token overlap
      </p>
    </div>
  );
}

function Embed({ t }) {
  const stored = Math.round(seg(t, 0.55, 0.95) * 128);
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 px-5 pt-10 sm:flex-row sm:gap-6">
      <div className="space-y-2.5">
        {CHUNKS.map((c, i) => {
          const p = seg(t, i * 0.1, i * 0.1 + 0.35);
          return (
            <div key={i} className="flex items-center gap-2 sm:gap-3">
              <span className="size-2.5 shrink-0 rounded-full" style={{ background: c.color }} />
              <VectorCells values={makeVector(i + 3, 12)} revealed={p} size="sm" />
              <span className="hidden font-mono text-[10px] text-cream/40 md:inline" style={{ opacity: p }}>
                [{makeVector(i + 3, 3).join(", ")}, …]
              </span>
            </div>
          );
        })}
      </div>
      <Arrow className="hidden sm:block" />
      <div
        className="flex items-center gap-3 rounded-2xl border border-mint/30 bg-mint/5 px-5 py-4"
        style={{ opacity: clamp(seg(t, 0.4, 0.6)) }}
      >
        <span className="relative grid size-11 place-items-center rounded-xl bg-mint text-ink">
          <Database className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-semibold text-cream">AI model insight</p>
          <p className="font-mono text-[11px] text-mint tabular-nums">{stored} / 128 signals assessed</p>
        </div>
      </div>
    </div>
  );
}

const SCENES = [
  { C: Upload, eyebrow: "01 · Observe", title: "Pond observations enter the model" },
  { C: Display, eyebrow: "02 · Water", title: "Review the conditions around fish" },
  { C: Extract, eyebrow: "03 · Fish health", title: "Important signals are highlighted" },
  { C: Chunk, eyebrow: "04 · Analyse", title: "Connect feeding, water and stock" },
  { C: Embed, eyebrow: "05 · AI guidance", title: "The model finds useful patterns" },
];

export default function HeroAnimation() {
  return (
    <div className="hero-animation mx-auto w-full min-w-0 max-w-2xl xl:ml-auto xl:max-w-none">
      <PipelineFrame
      title="Kanan Biotech / aquafarm signals"
      stages={STAGES}
      label="Animated walkthrough: farm observations are gathered, fish and water signals are analysed, and Kanan Biotech's AI model provides practical guidance."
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
    </div>
  );
}
