"use client";
import { useRef, useState } from "react";
import type { Source } from "@/lib/types";
import { LIMITS, checkFile, clean, makeSource } from "@/lib/sources";
import { Button } from "@/components/kit/ui";

type Props = {
  topic: string; setTopic: (t: string) => void;
  sources: Source[]; setSources: (s: Source[]) => void;
  hyp: string; setHyp: (h: string) => void;
  errors: string[]; disabled: boolean;
};
const field = "min-h-11 w-full rounded-md border border-border bg-background px-3 py-2 text-sm";

export function BriefPanel({ topic, setTopic, sources, setSources, hyp, setHyp, errors, disabled }: Props) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [addErr, setAddErr] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const add = (t: string, body: string, list: Source[]) => {
    const body2 = clean(body).trim();
    if (body2.length < 40) return { err: `"${t || "Note"}" needs at least 40 characters.`, list };
    if (list.length >= LIMITS.maxSources) return { err: `At most ${LIMITS.maxSources} sources.`, list };
    return { err: null, list: [...list, makeSource(list, t, body2.slice(0, LIMITS.maxSourceChars))] };
  };
  const addPasted = () => {
    const r = add(title, text, sources);
    setAddErr(r.err ? [r.err] : []);
    if (!r.err) { setSources(r.list); setTitle(""); setText(""); }
  };
  const onFiles = async (files: FileList | null) => {
    if (!files) return;
    let list = sources; const errs: string[] = [];
    for (const f of Array.from(files)) {
      const bad = checkFile(f.name, f.size);
      if (bad) { errs.push(bad); continue; }
      try {
        const r = add(f.name.replace(/\.[^.]+$/, ""), await f.text(), list);
        if (r.err) errs.push(r.err); else list = r.list;
      } catch { errs.push(`Could not read "${f.name}".`); }
    }
    setSources(list); setAddErr(errs);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <section aria-labelledby="brief-h" className="space-y-4 rounded-lg border border-border bg-card p-4">
      <h2 id="brief-h" className="text-xl font-semibold">1. Your brief</h2>
      <div>
        <label htmlFor="topic" className="text-sm font-medium">Research topic or question</label>
        <textarea id="topic" value={topic} onChange={(e) => setTopic(e.target.value.replace(/\s*\n\s*/g, " "))} maxLength={LIMITS.topicMax} disabled={disabled} rows={Math.min(7, Math.max(2, Math.ceil(topic.length / 30)))}
          placeholder="e.g. Should we enter the UK market in 2027?" className={`${field} mt-1 resize-none`} aria-describedby="topic-help" />
        <p id="topic-help" className="mt-1 text-xs text-muted-foreground">{topic.trim().length}/{LIMITS.topicMax} characters</p>
      </div>

      <div>
        <h3 className="text-sm font-medium">Sources ({sources.length}/{LIMITS.maxSources})</h3>
        <p className="text-xs text-muted-foreground">The team only uses what you add here. No web search, no crawling.</p>
        {sources.length === 0 ? (
          <p className="mt-2 rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground">No sources yet. Paste a note below, upload .txt / .md / .csv files, or load the sample.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {sources.map((s) => (
              <li key={s.id} className="rounded-lg border border-border">
                <div className="flex items-center justify-between gap-2 px-3 py-1">
                  <details className="min-w-0 flex-1">
                    <summary className="min-h-11 cursor-pointer py-2 text-sm"><span className="font-medium">[{s.id}]</span> <span className="break-words">{s.title}</span> <span className="text-xs text-muted-foreground">· {s.text.length.toLocaleString("en-US")} chars</span></summary>
                    <p className="max-h-40 overflow-auto whitespace-pre-wrap break-words pb-2 text-xs text-muted-foreground" tabIndex={0} aria-label={`Preview of ${s.title}`}>{s.text.slice(0, 1500)}{s.text.length > 1500 ? "…" : ""}</p>
                  </details>
                  <Button variant="ghost" disabled={disabled} className="min-h-11 shrink-0" aria-label={`Remove source ${s.id}: ${s.title}`} onClick={() => setSources(sources.filter((x) => x.id !== s.id))}>Remove</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-3 space-y-2 rounded-lg bg-muted/50 p-3">
          <label htmlFor="src-title" className="text-xs font-medium">Source title</label>
          <input id="src-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} disabled={disabled} className={field} placeholder="e.g. Customer interview notes" />
          <label htmlFor="src-text" className="text-xs font-medium">Source text</label>
          <textarea id="src-text" value={text} onChange={(e) => setText(e.target.value)} rows={4} disabled={disabled} className={field} placeholder="Paste notes, an article or a report excerpt (at least 40 characters)" />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={addPasted} disabled={disabled} className="min-h-11">Add pasted source</Button>
            <Button variant="outline" onClick={() => fileRef.current?.click()} disabled={disabled} className="min-h-11">Upload files</Button>
            <input ref={fileRef} type="file" multiple accept=".txt,.md,.markdown,.csv,text/plain,text/markdown,text/csv" className="sr-only" tabIndex={-1} aria-label="Upload source files" onChange={(e) => onFiles(e.target.files)} />
          </div>
          {addErr.length > 0 && <ul role="alert" className="text-xs font-medium text-red-700 dark:text-red-300">{addErr.map((e) => <li key={e}>{e}</li>)}</ul>}
          <p className="text-xs text-muted-foreground">Files are read in your browser and never uploaded.</p>
        </div>
      </div>

      <div>
        <label htmlFor="hyp" className="text-sm font-medium">Claims to test (optional, one per line, max {LIMITS.maxHypotheses})</label>
        <textarea id="hyp" value={hyp} onChange={(e) => setHyp(e.target.value)} rows={3} disabled={disabled} className={`${field} mt-1`} placeholder="e.g. Our market will double by 2028" aria-describedby="hyp-help" />
        <p id="hyp-help" className="mt-1 text-xs text-muted-foreground">Client beliefs or assumptions. The Writer lists them and the Critic checks whether your sources back them up.</p>
      </div>
      {errors.length > 0 && <ul role="alert" className="list-disc space-y-1 pl-5 text-sm font-medium text-red-700 dark:text-red-300">{errors.map((e) => <li key={e}>{e}</li>)}</ul>}
    </section>
  );
}
