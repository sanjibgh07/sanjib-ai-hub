import Link from "next/link";
import { notFound } from "next/navigation";
import { ToolPlayer } from "@/components/tool-player";
import { requireUser } from "@/lib/auth";
import { balanceOf, profilesOf } from "@/lib/store";
import { TOOLS, getTool } from "@/lib/tools/defs";
import type { ToolInput } from "@/lib/tools/schema";

type Props = { params: Promise<{ key: string }> };

export async function generateMetadata({ params }: Props) {
  const { key } = await params;
  const tool = getTool(key);
  return { title: tool ? tool.name : "Tool" };
}

export default async function ToolPage({ params }: Props) {
  const { key } = await params;
  const tool = getTool(key);
  if (!tool) notFound();

  const user = await requireUser();
  const balance = balanceOf(user.id);
  const profiles = profilesOf(user.id);
  const active = profiles.find((profile) => profile.isDefault) ?? profiles[0];

  const initialValues: ToolInput = active
    ? {
        name: active.name,
        dob: active.dateOfBirth,
        tob: active.timeOfBirth.slice(0, 5),
        place: active.place.name,
        gender: active.gender === "female" || active.gender === "male" ? active.gender : "unspecified",
      }
    : {};

  const related = TOOLS.filter((item) => item.category === tool.category && item.key !== tool.key).slice(0, 4);

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip">{tool.category}</span>
          <span className={`chip ${tool.cost === 0 ? "" : "chip-gold"}`}>{tool.cost === 0 ? "Free" : `${tool.cost} credits`}</span>
        </div>
        <h1 className="serif text-3xl leading-tight">{tool.name}</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--ink-soft)]">{tool.description}</p>
      </header>

      <ToolPlayer tool={tool} balance={balance} signedIn initialValues={initialValues} />

      {related.length ? (
        <section className="border-t border-[var(--line)] pt-5">
          <p className="eyebrow mb-3">Also in {tool.category}</p>
          <div className="flex flex-wrap gap-2">
            {related.map((item) => (
              <Link key={item.key} href={`/app/tools/${item.key}`} className="chip hover:border-[var(--gold)]">
                {item.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
