export default function SiteLoading() {
  return (
    <div className="bg-cream px-5 py-10" aria-busy="true" aria-live="polite">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="h-[380px] animate-pulse rounded-2xl bg-border/50" />
        <div className="h-40 animate-pulse rounded-xl bg-border/40" />
        <div className="h-56 animate-pulse rounded-xl bg-border/40" />
      </div>
      <span className="sr-only">Loading page</span>
    </div>
  );
}
