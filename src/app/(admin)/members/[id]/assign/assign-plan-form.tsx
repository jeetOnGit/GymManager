"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Calendar } from "lucide-react";
import { assignMembership } from "@/app/actions/memberships";

type Plan = {
  id: string;
  name: string;
  price: any;
  durationDays: number;
};

export default function AssignPlanForm({ 
  memberId, 
  plans 
}: { 
  memberId: string; 
  plans: Plan[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [planId, setPlanId] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);

  const selectedPlan = plans.find(p => p.id === planId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!planId) return alert("Please select a plan");

    setLoading(true);

    try {
      // Calling your existing server action with exact positional arguments!
      const result = await assignMembership(memberId, planId, startDate);

      if (result.success) {
        router.push(`/members/${memberId}`);
        router.refresh(); // Force the member profile to reload the new data
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to assign membership.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">
      <div>
        <label className="mb-2 block text-xs font-medium text-zinc-400">Select Membership Plan *</label>
        <select
          value={planId}
          onChange={(e) => setPlanId(e.target.value)}
          required
          className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400/50"
        >
          <option value="">-- Choose a plan --</option>
          {plans.map((plan) => (
            <option key={plan.id} value={plan.id}>
              {plan.name} (₹{Number(plan.price).toLocaleString("en-IN")}) - {plan.durationDays} Days
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-2 block text-xs font-medium text-zinc-400">Start Date *</label>
        <div className="relative">
          <Calendar className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="date"
            required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/20 py-3 pl-10 pr-4 text-sm text-white outline-none focus:border-emerald-400/50"
          />
        </div>
        <p className="mt-2 text-[11px] text-zinc-500">
          The end date will be automatically calculated based on the plan's duration.
        </p>
      </div>

      {selectedPlan && (
        <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4">
          <p className="text-sm text-zinc-300">
            You are assigning <span className="font-semibold text-emerald-400">{selectedPlan.name}</span>. 
            This will activate their membership for exactly {selectedPlan.durationDays} days from the selected start date.
          </p>
        </div>
      )}

      <div className="flex justify-end pt-4">
        <button
          type="submit"
          disabled={loading || !planId}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-6 py-3 text-sm font-semibold text-black transition hover:bg-emerald-300 disabled:opacity-50"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? "Assigning..." : "Assign Membership"}
        </button>
      </div>
    </form>
  );
}