"use client";

import { useState } from "react";
import type { Question } from "@/content/types";
import { REFERENCES } from "@/content/references";
import { TOPIC_BY_ID } from "@/content/syllabus";
import { Label, PageHead, Panel } from "../ui";

/** Internal provenance view for content maintenance. Not part of the normal question-solving UI. */
/** Data comes from the (admin-gated) server page, so the full bank never ships in a client chunk. */
export function AuditView({ questions: QUESTIONS }: { questions: Question[] }) {
  const [q, setQ] = useState("");
  const rows = QUESTIONS.filter((x) => !q || (x.id + x.topic + x.subtopic + x.provenance.origin + x.verification).toLowerCase().includes(q.toLowerCase()));
  const byOrigin = QUESTIONS.reduce<Record<string, number>>((a, x) => ((a[x.provenance.origin] = (a[x.provenance.origin] ?? 0) + 1), a), {});
  const byVer = QUESTIONS.reduce<Record<string, number>>((a, x) => ((a[x.verification] = (a[x.verification] ?? 0) + 1), a), {});
  return (
    <div>
      <PageHead index="AU" kicker="Content audit · Provenance" title={<>Content audit.</>}>
        Every question carries an internal provenance record. This page exists for auditing and maintenance; learners do not see sources while solving.
      </PageHead>
      <div className="grid gap-6 md:grid-cols-3">
        <Panel className="p-5">
          <Label>Origin</Label>
          {Object.entries(byOrigin).map(([k, v]) => (
            <p key={k} className="t-num mt-2 text-[14px]">{k}: {v}</p>
          ))}
          <p className="mt-3 text-[13px] text-ink-3">No authentic past-paper items are reproduced: the public 2026 paper carries no reuse licence, so it is linked instead.</p>
        </Panel>
        <Panel className="p-5">
          <Label>Verification</Label>
          {Object.entries(byVer).map(([k, v]) => (
            <p key={k} className="t-num mt-2 text-[14px]">{k}: {v}</p>
          ))}
          <p className="mt-3 text-[13px] text-ink-3">&quot;computed&quot;: numeric answer; many are independently recomputed in the unit test suite. &quot;self-checked&quot;: conceptual item reviewed against its explanation.</p>
        </Panel>
        <Panel className="p-5">
          <Label>Linked official resources</Label>
          {REFERENCES.map((r) => (
            <p key={r.id} className="mt-2 text-[13.5px]">
              <a href={r.url} target="_blank" rel="noreferrer" className="underline">{r.title}</a>
              <span className="t-label block">{r.licence}</span>
            </p>
          ))}
        </Panel>
      </div>
      <Panel className="mt-6 p-5">
        <input className="field-input mb-4 max-w-sm" placeholder="Filter by id, topic, status" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter" />
        <div className="scroll-x" data-lenis-prevent>
          <table className="w-full min-w-[900px] border-collapse text-[12.5px]">
            <thead>
              <tr className="t-label text-left">
                {["id", "station", "subtopic", "type", "diff", "origin", "verification", "author", "created", "notes"].map((h) => (
                  <th key={h} className="border-b border-line-2 px-2 py-2 font-normal">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((x) => (
                <tr key={x.id} className="border-b border-line align-top">
                  <td className="t-num px-2 py-1.5">{x.id}</td>
                  <td className="px-2 py-1.5">{TOPIC_BY_ID[x.topic].code}</td>
                  <td className="px-2 py-1.5 text-ink-2">{x.subtopic}</td>
                  <td className="px-2 py-1.5">{x.type}</td>
                  <td className="px-2 py-1.5">{x.difficulty}</td>
                  <td className="px-2 py-1.5">{x.provenance.origin}</td>
                  <td className="px-2 py-1.5">{x.verification}</td>
                  <td className="px-2 py-1.5 text-ink-3">{x.provenance.author}</td>
                  <td className="px-2 py-1.5">{x.provenance.created}</td>
                  <td className="px-2 py-1.5 text-ink-3">{x.provenance.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
