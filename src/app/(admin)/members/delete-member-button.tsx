"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteMember } from "@/app/actions/member-portal";
import { Loader2, Trash2 } from "lucide-react";

export default function DeleteMemberButton({
  memberId,
  memberName,
}: {
  memberId: string;
  memberName: string;
}) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleDelete() {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete ${memberName}? This will delete all their memberships, payments, and portal access. This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      await deleteMember(memberId);
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to delete member");
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      title={`Delete ${memberName}`}
      className="inline-flex items-center justify-center rounded-lg p-1.5 text-zinc-500 transition hover:bg-red-400/10 hover:text-red-400 disabled:opacity-50"
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Trash2 className="h-4 w-4" />
      )}
    </button>
  );
}