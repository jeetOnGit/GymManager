"use client";

import { useState } from "react";
import { MailPlus } from "lucide-react";
import { inviteMemberToPortal } from "@/app/actions/member-portal";

export default function InviteMemberButton({
  memberId,
  memberName,
}: {
  memberId: string;
  memberName: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleInvite() {
    const confirmed = window.confirm(
      `Send a portal invitation to ${memberName}?`
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");

    try {
      await inviteMemberToPortal(memberId);
      setSent(true);
    } catch (error) {
      console.error(error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to send invitation."
      );
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <span className="text-xs font-medium text-emerald-400">
        Invitation Sent
      </span>
    );
  }

  if (error) {
    return (
      <button
        type="button"
        title={error}
        className="text-xs text-red-400"
      >
        Failed
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleInvite}
      disabled={loading}
      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/20 bg-emerald-400/5 px-3 py-1.5 text-xs font-medium text-emerald-400 transition hover:bg-emerald-400/10 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <MailPlus className="h-3.5 w-3.5" />

      {loading ? "Sending..." : "Invite"}
    </button>
  );
}