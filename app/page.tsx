import Link from "next/link";
import { Card } from "@/components/ui";

const steps = [
  { title: "Tell us about you", text: "Your studies and your dream career." },
  { title: "Add your skills", text: "What you know today, rated by you." },
  { title: "Take a short quiz", text: "We check each skill for real." },
  { title: "See your gaps", text: "What the career needs that you lack." },
  { title: "Get your roadmap", text: "A step-by-step plan made for you." },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <section className="text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Know your gaps. Get your path.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
          EduPath AI compares your skills with your target career, then builds a
          personal learning roadmap you can track.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link
            href="/onboarding/profile"
            className="rounded-full bg-foreground px-6 py-3 font-medium text-background focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            Start free
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-zinc-300 px-6 py-3 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-zinc-700"
          >
            Log in
          </Link>
        </div>
      </section>

      <section className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {steps.map((step, index) => (
          <Card key={step.title}>
            <p className="text-sm font-semibold text-zinc-400">
              Step {index + 1}
            </p>
            <h2 className="mt-1 font-semibold">{step.title}</h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              {step.text}
            </p>
          </Card>
        ))}
      </section>

      <section className="mt-16">
        <Card>
          <h2 className="font-semibold">AI you can trust</h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Roadmaps come from Amazon Bedrock, called only from secure server
            code. Your files sit in private Amazon S3 storage. Nothing is public.
          </p>
        </Card>
      </section>
    </div>
  );
}
