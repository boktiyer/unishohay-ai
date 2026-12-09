export default function ChatLoading() {
  return (
    <div className="mx-auto flex h-[calc(100dvh-4rem)] max-w-3xl flex-col justify-between px-4 py-10">
      <div className="flex flex-col items-center gap-4">
        <div className="h-28 w-40 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-white/10" />
        <div className="h-7 w-56 animate-pulse rounded-xl bg-slate-200/70 dark:bg-white/10" />
        <div className="mt-4 grid w-full gap-3 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-2xl bg-slate-200/60 dark:bg-white/10" />
          ))}
        </div>
      </div>
      <div className="h-14 w-full animate-pulse rounded-2xl bg-slate-200/70 dark:bg-white/10" />
    </div>
  );
}
