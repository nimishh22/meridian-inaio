export function Legal({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl pb-10 pt-10">
      <p className="t-label mb-5">Legal · Last updated {updated}</p>
      <h1 className="t-display text-[56px] md:text-[80px]">{title}</h1>
      <div className="legal mt-10 space-y-5 text-[16px] leading-relaxed text-ink-2">{children}</div>
      <style>{`.legal h2{font-family:var(--font-display);font-size:30px;color:var(--ink);margin-top:2.2rem}.legal ul{list-style:none;padding:0}.legal li{padding-left:1.2rem;position:relative;margin:.4rem 0}.legal li::before{content:"";position:absolute;left:0;top:.8em;width:.6rem;height:1px;background:var(--ink-3)}.legal a{text-decoration:underline}`}</style>
    </article>
  );
}
