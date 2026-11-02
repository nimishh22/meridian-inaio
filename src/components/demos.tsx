"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import type { DemoId } from "@/content/types";
import { rng } from "@/lib/engine/util";
import { cx, Tex } from "./ui";

/**
 * Lesson instruments. Each is a small, honest simulation of the concept: every number shown is
 * computed from the controls, nothing is pre-baked.
 */
export function Demo({ id }: { id: DemoId }) {
  const C = { quadratic: Quadratic, bayes: Bayes, confusion: Confusion, roc: Roc, knn: Knn, kmeans: KMeans, regression: Regression, base: BaseConv, series: Series, pagerank: PageRank, gradient: Gradient, matrix: MatrixT }[id];
  return (
    <div className="panel my-6 p-4 md:p-6" data-cursor="Instrument">
      <C />
    </div>
  );
}

function Slider({ label, value, min, max, step, onChange, fmt }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; fmt?: (v: number) => string }) {
  return (
    <label className="block">
      <span className="flex justify-between">
        <span className="t-label">{label}</span>
        <span className="t-num text-[12px] text-ink">{fmt ? fmt(value) : value}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 w-full accent-[var(--amber)]" />
    </label>
  );
}

const Axis = ({ w, h }: { w: number; h: number }) => (
  <g stroke="var(--line-2)">
    <line x1={0} y1={h / 2} x2={w} y2={h / 2} />
    <line x1={w / 2} y1={0} x2={w / 2} y2={h} />
  </g>
);

/* ----------------------------------------------------------------------------------- quadratic */
function Quadratic() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-2);
  const [c, setC] = useState(-3);
  const W = 400,
    H = 260,
    S = 20;
  const pts = Array.from({ length: 161 }, (_, i) => {
    const x = -10 + i / 8;
    const y = a * x * x + b * x + c;
    return `${W / 2 + x * S},${H / 2 - y * S}`;
  }).join(" ");
  const D = b * b - 4 * a * c;
  const roots = a === 0 ? [] : D < 0 ? [] : D === 0 ? [-b / (2 * a)] : [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)];
  const vx = a === 0 ? 0 : -b / (2 * a);
  const vy = a * vx * vx + b * vx + c;
  return (
    <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full border border-line bg-bg">
        <Axis w={W} h={H} />
        <polyline points={pts} fill="none" stroke="var(--ink)" strokeWidth="1.5" />
        {roots.map((r) => (
          <circle key={r} cx={W / 2 + r * S} cy={H / 2} r="4" fill="var(--teal)" />
        ))}
        {a !== 0 && <rect x={W / 2 + vx * S - 4} y={H / 2 - vy * S - 4} width="8" height="8" fill="none" stroke="var(--amber)" />}
      </svg>
      <div className="space-y-4">
        <Slider label="a" value={a} min={-3} max={3} step={0.5} onChange={setA} />
        <Slider label="b" value={b} min={-6} max={6} step={0.5} onChange={setB} />
        <Slider label="c" value={c} min={-6} max={6} step={0.5} onChange={setC} />
        <div className="space-y-1 text-[14px] text-ink-2">
          <p>
            <Tex>{`$\\Delta = b^2 - 4ac = ${D.toFixed(2)}$`}</Tex>
          </p>
          <p>Roots: {roots.length ? roots.map((r) => r.toFixed(2)).join(", ") : "none (real)"}</p>
          {a !== 0 && <p>Vertex: ({vx.toFixed(2)}, {vy.toFixed(2)})</p>}
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------------------- bayes */
function Bayes() {
  const [prev, setPrev] = useState(0.05);
  const [sens, setSens] = useState(0.9);
  const [fpr, setFpr] = useState(0.1);
  const N = 400;
  const sick = Math.round(prev * N);
  const tp = Math.round(sick * sens);
  const fp = Math.round((N - sick) * fpr);
  const post = tp + fp ? tp / (tp + fp) : 0;
  const exact = (prev * sens) / (prev * sens + (1 - prev) * fpr);
  const cells = Array.from({ length: N }, (_, i) => (i < tp ? "tp" : i < sick ? "fn" : i < sick + fp ? "fp" : "tn"));
  return (
    <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
      <div className="grid grid-cols-[repeat(25,minmax(0,1fr))] gap-[2px]" aria-label="Population of 400">
        {cells.map((c, i) => (
          <span key={i} className={cx("aspect-square", c === "tp" ? "bg-teal" : c === "fn" ? "bg-teal-dim" : c === "fp" ? "bg-rust" : "bg-line")} />
        ))}
      </div>
      <div className="space-y-4">
        <Slider label="Prevalence" value={prev} min={0.01} max={0.5} step={0.01} onChange={setPrev} fmt={(v) => `${Math.round(v * 100)}%`} />
        <Slider label="Sensitivity" value={sens} min={0.5} max={1} step={0.01} onChange={setSens} fmt={(v) => `${Math.round(v * 100)}%`} />
        <Slider label="False positive rate" value={fpr} min={0} max={0.3} step={0.01} onChange={setFpr} fmt={(v) => `${Math.round(v * 100)}%`} />
        <div className="space-y-1 text-[13.5px] text-ink-2">
          <p>
            <span className="mr-2 inline-block h-2 w-2 bg-teal" />
            True positives {tp} <span className="ml-3 mr-2 inline-block h-2 w-2 bg-rust" />
            False positives {fp}
          </p>
          <p className="t-num text-[22px] text-ink">P(sick | +) = {(exact * 100).toFixed(1)}%</p>
          <p className="t-label">From the 400 squares: {(post * 100).toFixed(1)}%</p>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------------------- confusion + roc share data */
function useScores() {
  return useMemo(() => {
    const r = rng(11);
    const g = () => (r() + r() + r()) / 3;
    const pos = Array.from({ length: 30 }, () => Math.min(0.99, 0.25 + g() * 0.75));
    const neg = Array.from({ length: 30 }, () => Math.max(0.01, g() * 0.75));
    return { pos, neg };
  }, []);
}
function counts(pos: number[], neg: number[], t: number) {
  const TP = pos.filter((s) => s >= t).length;
  const FN = pos.length - TP;
  const FP = neg.filter((s) => s >= t).length;
  const TN = neg.length - FP;
  return { TP, FN, FP, TN };
}

function Confusion() {
  const { pos, neg } = useScores();
  const [t, setT] = useState(0.5);
  const { TP, FN, FP, TN } = counts(pos, neg, t);
  const P = TP + FP ? TP / (TP + FP) : 0;
  const R = TP / (TP + FN);
  const F1 = P + R ? (2 * P * R) / (P + R) : 0;
  return (
    <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
      <div>
        <svg viewBox="0 0 400 120" className="w-full border border-line bg-bg">
          {pos.map((s, i) => (
            <circle key={"p" + i} cx={s * 400} cy={35 + (i % 5) * 6} r="4" fill={s >= t ? "var(--teal)" : "none"} stroke="var(--teal)" />
          ))}
          {neg.map((s, i) => (
            <circle key={"n" + i} cx={s * 400} cy={80 + (i % 5) * 6} r="4" fill={s >= t ? "var(--rust)" : "none"} stroke="var(--ink-3)" />
          ))}
          <line x1={t * 400} x2={t * 400} y1="0" y2="120" stroke="var(--amber)" />
          <text x="6" y="14" fontSize="10" fontFamily="var(--font-mono)" fill="var(--ink-3)">
            POSITIVES (TOP) · NEGATIVES (BOTTOM) · SCORE →
          </text>
        </svg>
        <Slider label="Threshold" value={t} min={0} max={1} step={0.01} onChange={setT} />
      </div>
      <div>
        <table className="w-full border-collapse text-center text-[14px]">
          <tbody>
            <tr>
              <td />
              <td className="t-label p-1">Pred +</td>
              <td className="t-label p-1">Pred −</td>
            </tr>
            <tr>
              <td className="t-label p-1 text-left">Actual +</td>
              <td className="t-num border border-line p-2 text-teal">{TP}</td>
              <td className="t-num border border-line p-2">{FN}</td>
            </tr>
            <tr>
              <td className="t-label p-1 text-left">Actual −</td>
              <td className="t-num border border-line p-2 text-rust">{FP}</td>
              <td className="t-num border border-line p-2">{TN}</td>
            </tr>
          </tbody>
        </table>
        <div className="t-num mt-4 grid grid-cols-2 gap-2 text-[13px]">
          <span>Accuracy {((TP + TN) / 60).toFixed(2)}</span>
          <span>Precision {P.toFixed(2)}</span>
          <span>Recall {R.toFixed(2)}</span>
          <span>F1 {F1.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}

function Roc() {
  const { pos, neg } = useScores();
  const [t, setT] = useState(0.5);
  const curve = useMemo(() => {
    const ts = [1.01, ...[...pos, ...neg].sort((a, b) => b - a), 0];
    return ts.map((x) => {
      const c = counts(pos, neg, x);
      return { fpr: c.FP / neg.length, tpr: c.TP / pos.length };
    });
  }, [pos, neg]);
  const auc = useMemo(() => {
    let w = 0;
    pos.forEach((p) => neg.forEach((n) => (w += p > n ? 1 : p === n ? 0.5 : 0)));
    return w / (pos.length * neg.length);
  }, [pos, neg]);
  const c = counts(pos, neg, t);
  const op = { x: c.FP / neg.length, y: c.TP / pos.length };
  const S = 240;
  return (
    <div className="grid gap-6 md:grid-cols-[auto_1fr]">
      <svg viewBox={`-30 -10 ${S + 40} ${S + 40}`} className="w-full max-w-[300px] border border-line bg-bg">
        <rect x="0" y="0" width={S} height={S} fill="none" stroke="var(--line-2)" />
        <line x1="0" y1={S} x2={S} y2="0" stroke="var(--line-2)" strokeDasharray="4 4" />
        <polyline points={curve.map((p) => `${p.fpr * S},${S - p.tpr * S}`).join(" ")} fill="none" stroke="var(--teal)" strokeWidth="2" />
        <motion.circle cx={op.x * S} cy={S - op.y * S} r="6" fill="none" stroke="var(--amber)" strokeWidth="2" animate={{ cx: op.x * S, cy: S - op.y * S }} />
        <text x={S / 2} y={S + 22} textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="var(--ink-3)">
          FPR
        </text>
        <text x="-18" y={S / 2} fontSize="10" fontFamily="var(--font-mono)" fill="var(--ink-3)" transform={`rotate(-90 -18 ${S / 2})`}>
          TPR
        </text>
      </svg>
      <div className="space-y-4">
        <Slider label="Threshold" value={t} min={0} max={1} step={0.01} onChange={setT} />
        <p className="t-num text-[14px]">
          TPR {op.y.toFixed(2)} · FPR {op.x.toFixed(2)}
        </p>
        <p className="t-num text-[22px]">AUC {auc.toFixed(3)}</p>
        <p className="text-[14px] text-ink-3">The threshold moves the operating point along the curve. The curve itself, and the AUC, do not change.</p>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------------------- knn */
const KNN_DATA = (() => {
  const r = rng(5);
  return Array.from({ length: 36 }, (_, i) => {
    const cls = i % 2;
    const cx0 = cls ? 0.68 : 0.32;
    return { x: Math.min(0.97, Math.max(0.03, cx0 + (r() - 0.5) * 0.55)), y: Math.min(0.97, Math.max(0.03, 0.5 + (r() - 0.5) * 0.8)), c: cls };
  });
})();

function Knn() {
  const [q, setQ] = useState({ x: 0.5, y: 0.5 });
  const [k, setK] = useState(3);
  const ranked = [...KNN_DATA].map((p) => ({ ...p, d: Math.hypot(p.x - q.x, p.y - q.y) })).sort((a, b) => a.d - b.d);
  const nn = ranked.slice(0, k);
  const votes = nn.filter((p) => p.c === 1).length;
  const pred = votes * 2 > k ? 1 : votes * 2 < k ? 0 : -1;
  const S = 300;
  return (
    <div className="grid gap-6 md:grid-cols-[auto_1fr]">
      <svg
        viewBox={`0 0 ${S} ${S}`}
        className="w-full max-w-[340px] cursor-crosshair border border-line bg-bg"
        onClick={(e) => {
          const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          setQ({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
        }}
        role="img"
        aria-label="Click to place the query point"
      >
        {nn.map((p, i) => (
          <line key={i} x1={q.x * S} y1={q.y * S} x2={p.x * S} y2={p.y * S} stroke="var(--ink-3)" strokeDasharray="2 3" />
        ))}
        {KNN_DATA.map((p, i) => (p.c ? <rect key={i} x={p.x * S - 4} y={p.y * S - 4} width="8" height="8" fill="var(--amber)" /> : <circle key={i} cx={p.x * S} cy={p.y * S} r="4.5" fill="var(--teal)" />))}
        <circle cx={q.x * S} cy={q.y * S} r={nn[nn.length - 1].d * S} fill="none" stroke="var(--line-2)" />
        <path d={`M${q.x * S - 8} ${q.y * S}h16M${q.x * S} ${q.y * S - 8}v16`} stroke="var(--ink)" strokeWidth="1.5" />
      </svg>
      <div className="space-y-4">
        <Slider label="k" value={k} min={1} max={15} step={1} onChange={setK} />
        <p className="text-[14px] text-ink-2">
          Votes: <span className="text-teal">circle {k - votes}</span> · <span className="text-amber">square {votes}</span>
        </p>
        <p className="t-num text-[22px]">Prediction: {pred === 1 ? "square" : pred === 0 ? "circle" : "tie"}</p>
        <p className="text-[14px] text-ink-3">Click anywhere on the plot to move the query. Try an even k near the border to see ties.</p>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------------------- kmeans */
function KMeans() {
  const pts = useMemo(() => {
    const r = rng(9);
    const centres = [
      [0.25, 0.3],
      [0.72, 0.28],
      [0.5, 0.75],
    ];
    return Array.from({ length: 60 }, (_, i) => {
      const c = centres[i % 3];
      return { x: c[0] + (r() - 0.5) * 0.3, y: c[1] + (r() - 0.5) * 0.3 };
    });
  }, []);
  const [seed, setSeed] = useState(1);
  const init = useMemo(() => {
    const r = rng(seed * 97);
    return Array.from({ length: 3 }, () => pts[Math.floor(r() * pts.length)]);
  }, [seed, pts]);
  const [cents, setCents] = useState(init);
  const [phase, setPhase] = useState<"assign" | "update">("assign");
  const [iter, setIter] = useState(0);
  const assign = pts.map((p) => cents.map((c) => Math.hypot(p.x - c.x, p.y - c.y)).reduce((bi, d, i, arr) => (d < arr[bi] ? i : bi), 0));
  const J = pts.reduce((a, p, i) => a + (p.x - cents[assign[i]].x) ** 2 + (p.y - cents[assign[i]].y) ** 2, 0);
  const step = () => {
    if (phase === "assign") setPhase("update");
    else {
      setCents(cents.map((c, k) => {
        const mine = pts.filter((_, i) => assign[i] === k);
        return mine.length ? { x: mine.reduce((a, p) => a + p.x, 0) / mine.length, y: mine.reduce((a, p) => a + p.y, 0) / mine.length } : c;
      }));
      setPhase("assign");
      setIter((n) => n + 1);
    }
  };
  const colors = ["var(--teal)", "var(--amber)", "var(--ink-2)"];
  const S = 300;
  return (
    <div className="grid gap-6 md:grid-cols-[auto_1fr]">
      <svg viewBox={`0 0 ${S} ${S}`} className="w-full max-w-[340px] border border-line bg-bg">
        {pts.map((p, i) => (
          <circle key={i} cx={p.x * S} cy={p.y * S} r="4" fill={phase === "update" || iter > 0 ? colors[assign[i]] : "var(--ink-4)"} />
        ))}
        {cents.map((c, k) => (
          <motion.g key={k} animate={{ x: c.x * S, y: c.y * S }} transition={{ type: "spring", stiffness: 120, damping: 16 }}>
            <path d="M-9 0h18M0 -9v18" stroke={colors[k]} strokeWidth="2.5" />
          </motion.g>
        ))}
      </svg>
      <div className="space-y-4">
        <p className="t-num text-[14px]">
          Iteration {iter} · next step: {phase === "assign" ? "assign points" : "move centroids"}
        </p>
        <p className="t-num text-[22px]">J = {J.toFixed(3)}</p>
        <div className="flex gap-2">
          <button className="btn btn-sm btn-primary" onClick={step}>
            Step
          </button>
          <button
            className="btn btn-sm"
            onClick={() => {
              const n = seed + 1;
              setSeed(n);
              const r = rng(n * 97);
              setCents(Array.from({ length: 3 }, () => pts[Math.floor(r() * pts.length)]));
              setIter(0);
              setPhase("assign");
            }}
          >
            Re-seed
          </button>
        </div>
        <p className="text-[14px] text-ink-3">J never increases. Some seeds settle into a worse arrangement: that is a local optimum.</p>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------------------- regression */
const REG = [
  [1, 2.2],
  [2, 2.9],
  [3, 4.1],
  [4, 4.4],
  [5, 5.8],
  [6, 6.1],
  [7, 7.4],
];
function Regression() {
  const [m, setM] = useState(0.6);
  const [b, setB] = useState(2);
  const [outlier, setOutlier] = useState(false);
  const data = outlier ? [...REG, [8, 1.5]] : REG;
  const errs = data.map(([x, y]) => m * x + b - y);
  const mae = errs.reduce((a, e) => a + Math.abs(e), 0) / errs.length;
  const rmse = Math.sqrt(errs.reduce((a, e) => a + e * e, 0) / errs.length);
  const fit = () => {
    const n = data.length;
    const mx = data.reduce((a, d) => a + d[0], 0) / n;
    const my = data.reduce((a, d) => a + d[1], 0) / n;
    const mm = data.reduce((a, d) => a + (d[0] - mx) * (d[1] - my), 0) / data.reduce((a, d) => a + (d[0] - mx) ** 2, 0);
    setM(Number(mm.toFixed(3)));
    setB(Number((my - mm * mx).toFixed(3)));
  };
  const X = (x: number) => 20 + x * 40;
  const Y = (y: number) => 230 - y * 26;
  return (
    <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
      <svg viewBox="0 0 380 250" className="w-full border border-line bg-bg">
        <line x1={X(0)} y1={Y(m * 0 + b)} x2={X(8.7)} y2={Y(m * 8.7 + b)} stroke="var(--amber)" strokeWidth="1.5" />
        {data.map(([x, y], i) => (
          <g key={i}>
            <line x1={X(x)} y1={Y(y)} x2={X(x)} y2={Y(m * x + b)} stroke="var(--rust)" strokeDasharray="2 2" />
            <circle cx={X(x)} cy={Y(y)} r="4.5" fill={i === 7 ? "var(--rust)" : "var(--teal)"} />
          </g>
        ))}
      </svg>
      <div className="space-y-4">
        <Slider label="slope m" value={m} min={-0.5} max={1.5} step={0.01} onChange={setM} />
        <Slider label="intercept b" value={b} min={-2} max={5} step={0.05} onChange={setB} />
        <p className="t-num text-[14px]">
          MAE {mae.toFixed(3)} · RMSE {rmse.toFixed(3)}
        </p>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-sm btn-primary" onClick={fit}>
            Fit least squares
          </button>
          <button className="btn btn-sm" onClick={() => setOutlier((v) => !v)}>
            {outlier ? "Remove" : "Add"} outlier
          </button>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------------------- base */
function BaseConv() {
  const [n, setN] = useState(200);
  const bases = [2, 5, 8, 10, 16];
  return (
    <div className="space-y-4">
      <label className="block max-w-xs">
        <span className="t-label">Decimal value</span>
        <input type="number" min={0} max={1000000} className="field-input t-num mt-2" value={n} onChange={(e) => setN(Math.max(0, Math.min(1_000_000, Math.floor(Number(e.target.value) || 0))))} />
      </label>
      <div className="grid gap-2 sm:grid-cols-5">
        {bases.map((b) => (
          <div key={b} className="border border-line p-3">
            <p className="t-label">Base {b}</p>
            <p className="t-num mt-1 break-all text-[18px]">{n.toString(b).toUpperCase()}</p>
          </div>
        ))}
      </div>
      <p className="text-[14px] text-ink-3">Bits needed: {n ? Math.floor(Math.log2(n)) + 1 : 1}. Each hex digit holds exactly 4 bits.</p>
    </div>
  );
}

/* ----------------------------------------------------------------------------------- series */
function Series() {
  const [r, setR] = useState(0.5);
  const a = 1;
  const sums = Array.from({ length: 16 }, (_, n) => (r === 1 ? a * (n + 1) : (a * (1 - r ** (n + 1))) / (1 - r)));
  const lim = Math.abs(r) < 1 ? a / (1 - r) : null;
  const maxV = Math.max(...sums.map(Math.abs), lim ?? 0, 1);
  return (
    <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
      <svg viewBox="0 0 320 180" className="w-full border border-line bg-bg">
        {lim !== null && <line x1="0" x2="320" y1={170 - (lim / maxV) * 150} y2={170 - (lim / maxV) * 150} stroke="var(--amber)" strokeDasharray="4 4" />}
        {sums.map((s, i) => (
          <rect key={i} x={6 + i * 19.5} width="13" y={Math.min(170, 170 - (s / maxV) * 150)} height={Math.abs((s / maxV) * 150)} fill="var(--teal)" opacity={0.4 + (i / 16) * 0.6} />
        ))}
      </svg>
      <div className="space-y-4">
        <Slider label="ratio r" value={r} min={-1.2} max={1.2} step={0.05} onChange={setR} />
        <p className="t-num text-[14px]">S₁₆ = {sums[15].toFixed(4)}</p>
        <p className="t-num text-[18px]">{lim !== null ? `Limit a/(1−r) = ${lim.toFixed(4)}` : "Diverges (|r| ≥ 1)"}</p>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------------------- pagerank */
const PR_NODES = [
  { id: "A", x: 70, y: 60 },
  { id: "B", x: 230, y: 60 },
  { id: "C", x: 230, y: 190 },
  { id: "D", x: 70, y: 190 },
];
const PR_LINKS: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 2],
  [2, 0],
  [3, 2],
];
function PageRank() {
  const [d, setD] = useState(0.85);
  const [iters, setIters] = useState(0);
  const pr = useMemo(() => {
    const N = 4;
    let v = Array(N).fill(1 / N);
    const out = PR_NODES.map((_, i) => PR_LINKS.filter((l) => l[0] === i).length);
    for (let t = 0; t < iters; t++) {
      const nv = Array(N).fill((1 - d) / N);
      PR_LINKS.forEach(([f, to]) => (nv[to] += (d * v[f]) / out[f]));
      v = nv;
    }
    return v;
  }, [d, iters]);
  return (
    <div className="grid gap-6 md:grid-cols-[auto_1fr]">
      <svg viewBox="0 0 300 250" className="w-full max-w-[320px] border border-line bg-bg">
        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0 10 5 0 10z" fill="var(--ink-3)" />
          </marker>
        </defs>
        {PR_LINKS.map(([f, t], i) => (
          <line key={i} x1={PR_NODES[f].x} y1={PR_NODES[f].y} x2={PR_NODES[t].x} y2={PR_NODES[t].y} stroke="var(--ink-3)" markerEnd="url(#arr)" />
        ))}
        {PR_NODES.map((n, i) => (
          <g key={n.id}>
            <motion.circle cx={n.x} cy={n.y} animate={{ r: 10 + pr[i] * 50 }} fill="var(--bg-2)" stroke="var(--teal)" strokeWidth="1.5" />
            <text x={n.x} y={n.y + 4} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="12" fill="var(--ink)">
              {n.id}
            </text>
          </g>
        ))}
      </svg>
      <div className="space-y-4">
        <Slider label="damping d" value={d} min={0.5} max={1} step={0.01} onChange={setD} />
        <div className="t-num grid grid-cols-4 gap-2 text-[13px]">
          {PR_NODES.map((n, i) => (
            <span key={n.id}>
              {n.id} {pr[i].toFixed(3)}
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <button className="btn btn-sm btn-primary" onClick={() => setIters((n) => n + 1)}>
            Iterate ({iters})
          </button>
          <button className="btn btn-sm" onClick={() => setIters(0)}>
            Reset
          </button>
        </div>
        <p className="text-[14px] text-ink-3">D links out but nothing links to D, so it keeps only the teleport share (1 − d)/N.</p>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------------------- gradient descent */
function Gradient() {
  const [lr, setLr] = useState(0.15);
  const [steps, setSteps] = useState(0);
  const f = (x: number) => (x - 1) ** 2 + 0.5;
  const df = (x: number) => 2 * (x - 1);
  const path = useMemo(() => {
    const out = [-3];
    for (let i = 0; i < steps; i++) out.push(out[out.length - 1] - lr * df(out[out.length - 1]));
    return out;
  }, [lr, steps]);
  const X = (x: number) => 160 + x * 40;
  const Y = (y: number) => 200 - y * 10;
  const curve = Array.from({ length: 121 }, (_, i) => -4 + i / 15).map((x) => `${X(x)},${Y(f(x))}`).join(" ");
  const last = path[path.length - 1];
  return (
    <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
      <svg viewBox="0 0 330 210" className="w-full border border-line bg-bg">
        <polyline points={curve} fill="none" stroke="var(--ink-3)" />
        <polyline points={path.map((x) => `${X(x)},${Y(f(x))}`).join(" ")} fill="none" stroke="var(--amber)" strokeDasharray="3 3" />
        {path.map((x, i) => (
          <circle key={i} cx={X(x)} cy={Y(f(x))} r={i === path.length - 1 ? 5 : 3} fill={i === path.length - 1 ? "var(--amber)" : "var(--ink-3)"} />
        ))}
      </svg>
      <div className="space-y-4">
        <Slider label="learning rate" value={lr} min={0.02} max={1.05} step={0.01} onChange={(v) => { setLr(v); setSteps(0); }} />
        <p className="t-num text-[14px]">
          x = {Math.abs(last) > 1e6 ? "diverged" : last.toFixed(4)} · loss = {Math.abs(last) > 1e6 ? "∞" : f(last).toFixed(4)}
        </p>
        <div className="flex gap-2">
          <button className="btn btn-sm btn-primary" onClick={() => setSteps((n) => Math.min(40, n + 1))}>
            Step ({steps})
          </button>
          <button className="btn btn-sm" onClick={() => setSteps(0)}>
            Reset
          </button>
        </div>
        <p className="text-[14px] text-ink-3">Above a learning rate of 1 this loss bounces outward and diverges.</p>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------------------- matrix transform */
function MatrixT() {
  const [m, setM] = useState([1, 0.5, 0, 1]);
  const [a, b, c, d] = m;
  const det = a * d - b * c;
  const S = 50;
  const T = (x: number, y: number) => `${150 + (a * x + b * y) * S},${150 - (c * x + d * y) * S}`;
  const set = (i: number, v: number) => setM(m.map((x, k) => (k === i ? v : x)));
  return (
    <div className="grid gap-6 md:grid-cols-[auto_1fr]">
      <svg viewBox="0 0 300 300" className="w-full max-w-[320px] border border-line bg-bg">
        <Axis w={300} h={300} />
        <polygon points={`150,150 ${150 + S},150 ${150 + S},${150 - S} 150,${150 - S}`} fill="none" stroke="var(--line-2)" strokeDasharray="3 3" />
        <polygon points={`${T(0, 0)} ${T(1, 0)} ${T(1, 1)} ${T(0, 1)}`} fill="var(--teal)" fillOpacity="0.18" stroke="var(--teal)" strokeWidth="1.5" />
      </svg>
      <div className="space-y-4">
        <div className="grid max-w-[200px] grid-cols-2 gap-2">
          {m.map((v, i) => (
            <input key={i} type="number" step={0.5} value={v} onChange={(e) => set(i, Number(e.target.value))} className="field-input t-num text-center" aria-label={`Matrix entry ${i + 1}`} />
          ))}
        </div>
        <p className="t-num text-[16px]">Area scale (ad − bc) = {det.toFixed(2)}</p>
        <p className="text-[14px] text-ink-3">{det === 0 ? "Collapsed to a line: this matrix has no inverse." : "Non-zero area: an inverse exists and undoes the transformation."}</p>
      </div>
    </div>
  );
}
