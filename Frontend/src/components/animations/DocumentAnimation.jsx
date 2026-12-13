import { Cpu } from "lucide-react";
import PipelineFrame from "./PipelineFrame.jsx";
import { Arrow, DocPage, FileCard, StageCaption, VectorCells, ease, makeClusters, makeVector, seg } from "./primitives.jsx";

const STAGES = [
  { label: "Water", duration: 2400 },
  { label: "Fish", duration: 3000 },
  { label: "Observe", duration: 3200 },
  { label: "Analyse", duration: 3400 },
  { label: "AI model", duration: 3600 },
  { label: "Farm insight", duration: 4600 },
];

const { centers, points } = makeClusters(11);

const RIBBON =
  "Healthy fish depend on balanced water quality, careful feeding and regular observation. KBTech combines aquascience knowledge with AI-assisted guidance for better aquafarm decisions.";

function DocumentScene({ t }) {
  const p = ease(seg(t, 0, 0.5));
  return (
    <div className="flex h-full items-center justify-center px-6">
      <div className="space-y-3" style={{ opacity: p, transform: `scale(${0.9 + p * 0.1})` }}>
        <FileCard tone="light" ext="DOCX" accent="#8fb8ff" name="pond-health-guide.docx" meta="Field guide · 18 pages" />
        <FileCard
          tone="light"
          ext="PDF"
          accent="#f2b54a"
          name="water-quality-checklist.pdf"
          meta="Farm reference · 12 pages"
          style={{ opacity: seg(t, 0.35, 0.6) }}
        />
        <FileCard
          tone="light"
          ext="TXT"
          accent="#dcefe4"
          name="farm-observations.txt"
          meta="Field notes · 3 KB"
          style={{ opacity: seg(t, 0.5, 0.75) }}
        />
      </div>
    </div>
  );
}

function ConvertScene({ t }) {
  const p = seg(t, 0.15, 0.85);
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-6 sm:flex-row">
      <FileCard tone="light" ext="DOCX" accent="#8fb8ff" name="pond-health-guide.docx" meta="Source" style={{ opacity: 1 - p * 0.5 }} />
      <div className="flex flex-col items-center gap-2">
        <Arrow tone="light" className="rotate-90 sm:rotate-0" />
        <span className="font-mono text-[10px] text-ink/50 tabular-nums">{Math.round(p * 100)}%</span>
      </div>
      <FileCard
        tone="light"
        ext="PDF"
        accent="#5ff2b0"
        name="pond-health-guide.pdf"
        meta="Ready to search · 18 pages"
        style={{ opacity: seg(t, 0.5, 0.9), transform: `translateX(${(1 - ease(seg(t, 0.5, 0.9))) * 20}px)` }}
      />
    </div>
  );
}

function ParseScene({ t }) {
  const groups = [[0, 1, 2, 3], [5, 6, 7, 8, 9], [11, 12, 13]];
  const active = Math.min(2, Math.floor(t * 3));
  const labels = ["Water quality", "Stock health", "Feeding guidance"];
  return (
    <div className="flex h-full items-center justify-center gap-6 px-6 pt-10">
      <div className="w-36 sm:w-48">
        <DocPage tone="light" highlight={groups[active]} />
      </div>
      <ul className="space-y-2">
        {labels.map((l, i) => (
          <li
            key={l}
            className={`rounded-lg border px-3 py-2 font-mono text-[11px] transition-colors ${
              i === active ? "border-emerald bg-emerald text-cream" : i < active ? "border-ink/15 text-ink/70" : "border-ink/10 text-ink/30"
            }`}
          >
            {i <= active ? "✓ " : "· "}
            {l}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ChunkScene({ t }) {
  const words = RIBBON.split(" ");
  const windows = [
    [0, 10, "#5ff2b0"],
    [7, 18, "#f2b54a"],
    [15, words.length, "#8fb8ff"],
  ];
  const visible = Math.min(3, Math.floor(seg(t, 0.1, 0.85) * 3) + 1);
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-5 pt-10">
      <p className="max-w-xl text-center text-sm leading-relaxed text-ink/40 sm:text-base">
        {words.map((w, i) => {
          const owners = windows.slice(0, visible).filter(([s, e]) => i >= s && i < e);
          const color = owners.length ? owners[owners.length - 1][2] : null;
          return (
            <span
              key={i}
              className="mx-[1px] inline-block rounded px-0.5 transition-colors duration-300"
              style={{
                background: color ? `${color}55` : "transparent",
                color: color ? "#07110e" : undefined,
                boxShadow: owners.length > 1 ? "inset 0 -2px 0 #07110e" : "none",
              }}
            >
              {w}
            </span>
          );
        })}
      </p>
      <div className="flex flex-wrap justify-center gap-2 font-mono text-[10px] text-ink/60 uppercase">
        {windows.slice(0, visible).map(([, , c], i) => (
          <span key={i} className="pop-in flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-2.5 py-1">
            <span className="size-2 rounded-full" style={{ background: c }} /> chunk {i + 1}
          </span>
        ))}
        <span className="flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-2.5 py-1">
          <span className="h-0.5 w-3 bg-ink" /> overlap
        </span>
      </div>
    </div>
  );
}

function EmbedScene({ t }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-5 pt-10 md:flex-row md:gap-5">
      <div className="space-y-2">
        {["#5ff2b0", "#f2b54a", "#8fb8ff"].map((c, i) => (
          <p
            key={c}
            className="w-44 truncate rounded-lg border-l-4 bg-white px-3 py-2 text-xs text-ink/70"
            style={{ borderColor: c, opacity: seg(t, i * 0.1, i * 0.1 + 0.2) }}
          >
            {RIBBON.split(" ").slice(i * 8, i * 8 + 6).join(" ")}…
          </p>
        ))}
      </div>
      <Arrow tone="light" className="hidden md:block" />
      <div className="relative grid size-20 shrink-0 place-items-center rounded-2xl bg-ink text-mint">
        <span className="pulse-ring absolute inset-0 rounded-2xl border border-mint" aria-hidden="true" />
        <Cpu className="size-8" aria-hidden="true" />
        <span className="absolute -bottom-6 font-mono text-[10px] whitespace-nowrap text-ink/50">embedding model</span>
      </div>
      <Arrow tone="light" className="hidden md:block" />
      <div className="mt-4 space-y-2 rounded-xl bg-ink p-3 md:mt-0">
        {[0, 1, 2].map((i) => (
          <VectorCells key={i} values={makeVector(20 + i, 14)} revealed={seg(t, 0.35 + i * 0.12, 0.7 + i * 0.1)} size="sm" />
        ))}
        <p className="pt-1 font-mono text-[10px] text-cream/40">1536 dimensions each</p>
      </div>
    </div>
  );
}

function SpaceScene({ t }) {
  const shown = Math.floor(seg(t, 0, 0.75) * points.length);
  return (
    <div className="absolute inset-0 px-4 pt-14 pb-4">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="grid-lines-dark size-full rounded-xl" aria-hidden="true">
        {points.slice(0, shown).map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="1.4" fill={p.color} stroke="#07110e" strokeWidth="0.3" className="pop-in" />
        ))}
      </svg>
      {centers.map((c, i) => (
        <span
          key={c.label}
          className="absolute rounded-full bg-ink px-2.5 py-1 font-mono text-[10px] whitespace-nowrap text-cream transition-opacity duration-500"
          style={{
            left: `calc(${c.x}% )`,
            top: `calc(${c.y * 0.8 + 14}% )`,
            transform: "translate(-50%, -50%)",
            opacity: seg(t, 0.6 + i * 0.08, 0.75 + i * 0.08),
          }}
        >
          {c.label}
        </span>
      ))}
    </div>
  );
}

const SCENES = [
  { C: DocumentScene, eyebrow: "01 · Documents", title: "Bring your aquaculture knowledge together" },
  { C: ConvertScene, eyebrow: "02 · Prepare", title: "Documents are made ready to search" },
  { C: ParseScene, eyebrow: "03 · Understand", title: "Useful farm topics are identified" },
  { C: ChunkScene, eyebrow: "04 · Organise", title: "Related guidance keeps its context" },
  { C: EmbedScene, eyebrow: "05 · Index", title: "Knowledge is indexed for the AI" },
  { C: SpaceScene, eyebrow: "06 · Find", title: "Find relevant guidance when you ask" },
];

export default function DocumentAnimation() {
  return (
    <PipelineFrame
      theme="light"
      title="KBTech / aquascience → AI insight"
      stages={STAGES}
      label="Animated walkthrough: KBTech observes water and fish conditions, analyses aquaculture signals and turns them into practical AI-assisted farm guidance."
    >
      {(stage, t) => {
        const { C, eyebrow, title } = SCENES[stage];
        return (
          <div key={stage} className="fade-in absolute inset-0">
            <StageCaption eyebrow={eyebrow} title={title} tone="light" />
            <C t={t} />
          </div>
        );
      }}
    </PipelineFrame>
  );
}
