"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle2 } from "lucide-react";
// Replace with the actual path to your server action!
import { createPayment } from "@/app/actions/payments"; 

type MemberDetails = {
  id: string;
  firstName: string;
  lastName: string | null;
  memberships: {
    id: string;
    plan: { name: string; price: any };
  }[];
};

export default function GlobalPaymentForm({ members }: { members: MemberDetails[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Form State
  const [memberId, setMemberId] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("CASH");
  const [transactionId, setTransactionId] = useState("");
  const [paidAt, setPaidAt] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");

  // Derived state to get the active membership of the selected member
  const selectedMember = members.find((m) => m.id === memberId);
  const activeMembershipId = selectedMember?.memberships[0]?.id || null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!memberId) return alert("Please select a member.");
    if (!amount) return alert("Please enter an amount.");

    setLoading(true);
    try {
      const result = await createPayment(
        memberId,
        activeMembershipId,
        amount,
        method,
        transactionId,
        paidAt,
        notes
      );

      if (result.success) {
        setSuccess(true);
        // Redirect to the new digital receipt we just built!
        router.push(`/payments/${result.paymentId}`);
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to record payment");
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-400">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h3 className="text-xl font-semibold text-white">Payment Recorded</h3>
        <p className="mt-2 text-sm text-zinc-500">Redirecting to receipt...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">
      {/* Member Selection */}
      <div>
        <label className="mb-2 block text-xs font-medium text-zinc-400">Select Member *</label>
        <select
          value={memberId}
          onChange={(e) => setMemberId(e.target.value)}
          required
          className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400/50"
        >
          <option value="">-- Choose a member --</option>
          {members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.firstName} {member.lastName || ""} 
              {member.memberships.length > 0 ? ` (Active: ${member.memberships[0].plan.name})` : ""}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {/* Amount */}
        <div>
          <label className="mb-2 block text-xs font-medium text-zinc-400">Amount (₹) *</label>
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400/50"
            placeholder="0.00"
          />
        </div>

        {/* Date */}
        <div>
          <label className="mb-2 block text-xs font-medium text-zinc-400">Payment Date *</label>
          <input
            type="date"
            value={paidAt}
            onChange={(e) => setPaidAt(e.target.value)}
            required
            className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400/50"
          />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {/* Method */}
        <div>
          <label className="mb-2 block text-xs font-medium text-zinc-400">Payment Method *</label>
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400/50"
          >
            <option value="CASH">Cash</option>
            <option value="UPI">UPI</option>
            <option value="CARD">Credit/Debit Card</option>
            <option value="BANK_TRANSFER">Bank Transfer</option>
            <option value="OTHER">Other</option>
          </select>
        </div>

        {/* Transaction ID */}
        <div>
          <label className="mb-2 block text-xs font-medium text-zinc-400">Transaction ID (Optional)</label>
          <input
            type="text"
            value={transactionId}
            onChange={(e) => setTransactionId(e.target.value)}
            placeholder="e.g. UTR or Receipt No."
            className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400/50"
          />
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="mb-2 block text-xs font-medium text-zinc-400">Payment Notes (Optional)</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Add any internal notes here..."
          className="w-full resize-none rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400/50"
        />
      </div>

      <div className="flex justify-end pt-4">
        <button
          type="submit"
          disabled={loading || !memberId}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-6 py-3 text-sm font-semibold text-black transition hover:bg-emerald-300 disabled:opacity-50"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? "Processing..." : "Record Payment"}
        </button>
      </div>
    </form>
  );
}