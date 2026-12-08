"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { assignMembership } from "@/app/actions/memberships";

type Plan = {
  id: string;
  name: string;
  description: string | null;
  durationDays: number;
  price: string;
};

type Props = {
  memberId: string;
  memberName: string;
  plans: Plan[];
};

export default function AssignMembershipForm({
  memberId,
  memberName,
  plans,
}: Props) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedPlan, setSelectedPlan] = useState(
    plans[0]?.id || ""
  );

  const [startDate, setStartDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const result = await assignMembership(
        memberId,
        selectedPlan,
        startDate
      );

      if (result.success) {
        router.push(`/members/${memberId}`);
        router.refresh();
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  const currentPlan = plans.find(
    (plan) => plan.id === selectedPlan
  );

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 md:px-8">
      <div className="mx-auto max-w-2xl">

        <Link
          href={`/members/${memberId}`}
          className="text-sm text-slate-500 hover:text-black"
        >
          ← Back to Member
        </Link>

        <div className="mb-8 mt-5">
          <h1 className="text-3xl font-bold tracking-tight">
            Assign Membership
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Assign a membership plan to {memberName}.
          </p>
        </div>

        {plans.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-2xl">
              ◫
            </div>

            <h2 className="mt-4 font-semibold">
              No active plans
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Create a membership plan before assigning
              one to this member.
            </p>

            <Link
              href="/plans/new"
              className="mt-5 inline-block rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white"
            >
              Create Plan
            </Link>

          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8"
          >

            <div>
              <label className="mb-2 block text-sm font-medium">
                Membership Plan
              </label>

              <select
                value={selectedPlan}
                onChange={(event) =>
                  setSelectedPlan(event.target.value)
                }
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-black"
              >
                {plans.map((plan) => (
                  <option
                    key={plan.id}
                    value={plan.id}
                  >
                    {plan.name} — ₹
                    {Number(plan.price).toLocaleString(
                      "en-IN"
                    )}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-6">
              <label className="mb-2 block text-sm font-medium">
                Start Date
              </label>

              <input
                type="date"
                value={startDate}
                onChange={(event) =>
                  setStartDate(event.target.value)
                }
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-black"
              />
            </div>

            {currentPlan && (
              <div className="mt-6 rounded-xl bg-slate-50 p-5">

                <p className="text-sm font-semibold">
                  {currentPlan.name}
                </p>

                {currentPlan.description && (
                  <p className="mt-1 text-sm text-slate-500">
                    {currentPlan.description}
                  </p>
                )}

                <div className="mt-4 grid grid-cols-2 gap-4">

                  <div>
                    <p className="text-xs text-slate-500">
                      Price
                    </p>

                    <p className="mt-1 font-semibold">
                      ₹
                      {Number(
                        currentPlan.price
                      ).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">
                      Duration
                    </p>

                    <p className="mt-1 font-semibold">
                      {currentPlan.durationDays} days
                    </p>
                  </div>

                </div>

              </div>
            )}

            {error && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

              <Link
                href={`/members/${memberId}`}
                className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-center text-sm font-medium hover:bg-slate-50"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={loading || !selectedPlan}
                className="rounded-lg bg-black px-6 py-3 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {loading
                  ? "Assigning..."
                  : "Assign Membership"}
              </button>

            </div>

          </form>
        )}

      </div>
    </main>
  );
}