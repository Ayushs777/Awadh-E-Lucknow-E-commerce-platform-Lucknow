export default function Loading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex flex-col items-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-stone-200 border-t-amber-800"></div>
        <p className="mt-4 text-sm font-semibold uppercase tracking-widest text-stone-500">Loading...</p>
      </div>
    </div>
  );
}
