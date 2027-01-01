"use client";

import { usePathname } from "next/navigation";
import { Stepper } from "@/components/stepper";

const steps = ["Profile", "Career", "Skills", "Assessment"];
const paths = ["profile", "career", "skills", "assessment"];

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const current = Math.max(
    0,
    paths.findIndex((part) => pathname.includes(part))
  );

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <Stepper steps={steps} current={current} />
      {children}
    </div>
  );
}
