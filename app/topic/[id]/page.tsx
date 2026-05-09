import { notFound } from "next/navigation";
import { findTopic } from "../../../lib/storage";
import TopicDetailClient from "../../../components/topic-detail-client";

export const dynamic = "force-dynamic";

export default async function TopicPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const topic = await findTopic(id);
  if (!topic) notFound();
  return <TopicDetailClient topic={topic} />;
}
