"use client";

import type { SkillInput } from "@/lib/validation/schemas";
import { Badge, Button, Input, Select } from "@/components/ui";

const COMMON_TECHNICAL = [
  "JavaScript",
  "Python",
  "SQL",
  "Git",
  "Data Analysis",
  "Problem Solving",
];
const COMMON_SOFT = ["Communication", "Teamwork", "Time Management"];

export function SkillPicker({
  skills,
  onChange,
}: {
  skills: SkillInput[];
  onChange: (next: SkillInput[]) => void;
}) {
  function add(name: string, category: "technical" | "soft") {
    if (skills.some((s) => s.name.toLowerCase() === name.toLowerCase())) return;
    onChange([...skills, { name, category, selfLevel: 2 }]);
  }

  function setLevel(name: string, selfLevel: SkillInput["selfLevel"]) {
    onChange(
      skills.map((s) =>
        s.name === name ? { ...s, selfLevel } : s
      )
    );
  }

  function remove(name: string) {
    onChange(skills.filter((s) => s.name !== name));
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Pick your skills, then set your level from 0 (none) to 5 (strong).
      </p>

      <div className="flex flex-wrap gap-2">
        {[...COMMON_TECHNICAL, ...COMMON_SOFT].map((name) => {
          const picked = skills.some(
            (s) => s.name.toLowerCase() === name.toLowerCase()
          );
          return (
            <button
              key={name}
              type="button"
              onClick={() =>
                picked
                  ? remove(name)
                  : add(
                      name,
                      COMMON_SOFT.includes(name) ? "soft" : "technical"
                    )
              }
              className={`rounded-full border px-3 py-1 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 ${
                picked
                  ? "border-foreground bg-foreground text-background"
                  : "border-zinc-300 dark:border-zinc-700"
              }`}
            >
              {name}
            </button>
          );
        })}
      </div>

      <ul className="space-y-2">
        {skills.map((skill) => (
          <li
            key={skill.name}
            className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 p-3 dark:border-zinc-800"
          >
            <span className="font-medium">{skill.name}</span>
            <Badge>{skill.category}</Badge>
            <Select
              aria-label={`Level for ${skill.name}`}
              value={skill.selfLevel}
              onChange={(event) =>
                setLevel(
                  skill.name,
                  Number(event.target.value) as SkillInput["selfLevel"]
                )
              }
            >
              {[0, 1, 2, 3, 4, 5].map((level) => (
                <option key={level} value={level}>
                  Level {level}
                </option>
              ))}
            </Select>
            <Button onClick={() => remove(skill.name)}>Remove</Button>
          </li>
        ))}
      </ul>

      <AddCustom onAdd={add} />
    </div>
  );
}

function AddCustom({
  onAdd,
}: {
  onAdd: (name: string, category: "technical" | "soft") => void;
}) {
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const name = String(data.get("name") ?? "").trim();
        const category = String(data.get("category") ?? "technical") as
          | "technical"
          | "soft";
        if (name) onAdd(name, category);
        form.reset();
      }}
    >
      <label className="text-sm font-medium">
        Custom skill
        <Input
          name="name"
          maxLength={80}
          required
          className="mt-1 block font-normal"
        />
      </label>
      <label className="text-sm font-medium">
        Type
        <Select name="category" className="mt-1 block font-normal">
          <option value="technical">technical</option>
          <option value="soft">soft</option>
        </Select>
      </label>
      <Button type="submit">Add skill</Button>
    </form>
  );
}
