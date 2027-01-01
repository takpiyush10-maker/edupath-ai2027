export function Stepper({
  steps,
  current,
}: {
  steps: string[];
  current: number;
}) {
  return (
    <ol className="mb-8 flex flex-wrap gap-2" aria-label="Progress">
      {steps.map((step, index) => {
        const state =
          index < current ? "done" : index === current ? "now" : "todo";
        return (
          <li
            key={step}
            aria-current={state === "now" ? "step" : undefined}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              state === "now"
                ? "bg-foreground text-background"
                : state === "done"
                  ? "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                  : "border border-zinc-300 text-zinc-500 dark:border-zinc-700"
            }`}
          >
            {index + 1}. {step}
          </li>
        );
      })}
    </ol>
  );
}
