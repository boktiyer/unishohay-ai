export default function ToolsLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pb-20 pt-12 sm:px-6">
      <div className="mx-auto h-10 w-64 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-white/10" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-80 animate-pulse rounded-3xl bg-slate-200/60 dark:bg-white/10" />
        <div className="h-80 animate-pulse rounded-3xl bg-slate-200/60 dark:bg-white/10" />
      </div>
    </div>
  );
}
