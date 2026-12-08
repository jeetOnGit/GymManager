"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
// Ensure this path matches where you saved your server action
import { createMembershipPlan } from "@/app/actions/plans"; 

export default function CreatePlanForm() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");

    const formData = new FormData(event.currentTarget);

    try {
      const result = await createMembershipPlan(formData);

      if (result.success) {
        router.push("/plans");
        router.refresh();
      }
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">
      
      {/* Plan Name */}
      <div>
        <label className="mb-2 block text-xs font-medium text-zinc-400">
          Plan Name <span className="text-red-500">*</span>
        </label>
        <input
          name="name"
          required
          placeholder="e.g. Monthly Membership"
          className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400/50"
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {/* Duration */}
        <div>
          <label className="mb-2 block text-xs font-medium text-zinc-400">
            Duration <span className="text-red-500">*</span>
          </label>
          <select
            name="durationDays"
            required
            defaultValue="30"
            className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400/50"
          >
            <option value="7">7 Days</option>
            <option value="30">1 Month — 30 Days</option>
            <option value="90">3 Months — 90 Days</option>
            <option value="180">6 Months — 180 Days</option>
            <option value="365">1 Year — 365 Days</option>
          </select>
        </div>

        {/* Price */}
        <div>
          <label className="mb-2 block text-xs font-medium text-zinc-400">
            Price <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">
              ₹
            </span>
            <input
              name="price"
              type="number"
              min="0"
              step="0.01"
              required
              placeholder="1500"
              className="w-full rounded-xl border border-white/10 bg-black/20 py-3 pl-9 pr-4 text-sm text-white outline-none focus:border-emerald-400/50"
            />
          </div>
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="mb-2 block text-xs font-medium text-zinc-400">
          Description
        </label>
        <textarea
          name="description"
          rows={3}
          placeholder="Unlimited gym access for 30 days"
          className="w-full resize-none rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400/50"
        />
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col-reverse justify-end gap-3 pt-4 sm:flex-row">
        <Link
          href="/plans"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-transparent px-6 py-3 text-sm font-medium text-zinc-300 transition hover:bg-white/5 hover:text-white"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-6 py-3 text-sm font-semibold text-black transition hover:bg-emerald-300 disabled:opacity-50"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? "Creating..." : "Create Plan"}
        </button>
      </div>
    </form>
  );
}