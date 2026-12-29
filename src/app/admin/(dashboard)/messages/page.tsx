import { Messages } from "@/components/admin/messages";

export const dynamic = "force-dynamic";

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  return <Messages initial={typeof id === "string" ? id : ""} />;
}
