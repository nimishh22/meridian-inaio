import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TOPICS, TOPIC_BY_ID } from "@/content/syllabus";
import { LessonView } from "@/components/pages/lesson";

export function generateStaticParams() {
  return TOPICS.map((t) => ({ topic: t.id }));
}

export async function generateMetadata({ params }: PageProps<"/field/[topic]">): Promise<Metadata> {
  const { topic } = await params;
  const t = TOPIC_BY_ID[topic];
  return t ? { title: `${t.code} ${t.title}`, description: t.blurb, alternates: { canonical: `/field/${t.id}` } } : { title: "Station" };
}

export default async function Page({ params }: PageProps<"/field/[topic]">) {
  const { topic } = await params;
  if (!TOPIC_BY_ID[topic]) notFound();
  return <LessonView id={topic} />;
}
