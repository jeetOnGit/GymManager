"use client";

import { useState } from "react";
import { sendMemberSetupLink } from "@/app/actions/member-portal";
import { Mail, Loader2, CheckCircle2 } from "lucide-react";

export default function SendSetupLinkButton({
  memberId,
  memberName,
}: {
  memberId: string;
  memberName: string;
}) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSend() {
    try {
      setLoading(true);
      setError("");
      
      await sendMemberSetupLink(memberId);
      
      setSuccess(true);
      // Reset success state after a few seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send link");
    } finally {
      setLoading(false);
    }
  }

  if (error) {
    return (
      <span className="text-xs font-medium text-red-400" title={error}>
        Error sending link
      </span>
    );
  }

  if (success) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
        <CheckCircle2 className="h-3 w-3" />
        Link Sent
      </span>
    );
  }

  return (
    <button
      onClick={handleSend}
      disabled={loading}
      title={`Send setup link to ${memberName}`}
      className="inline-flex items-center gap-1.5 rounded-full border border-yellow-400/20 bg-yellow-400/10 px-2.5 py-1 text-xs font-medium text-yellow-400 transition hover:bg-yellow-400/20 disabled:opacity-50"
    >
      {loading ? (
        <Loader2 className="h-3 w-3 animate-spin" />
      ) : (
        <Mail className="h-3 w-3" />
      )}
      Send Setup Link
    </button>
  );
}