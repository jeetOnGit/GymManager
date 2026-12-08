"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { createPayment } from "@/app/actions/payments";

type Membership = {
  id: string;
  planName: string;
  startDate: string;
  endDate: string;
  status: string;
};

type Props = {
  memberId: string;
  memberName: string;
  memberships: Membership[];
};

export default function RecordPaymentForm({
  memberId,
  memberName,
  memberships,
}: Props) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [membershipId, setMembershipId] = useState(
    memberships[0]?.id || ""
  );

  const [amount, setAmount] = useState("");

  const [method, setMethod] = useState("CASH");

  const [transactionId, setTransactionId] =
    useState("");

  const [paidAt, setPaidAt] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [notes, setNotes] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const result = await createPayment(
        memberId,
        membershipId || null,
        amount,
        method,
        transactionId,
        paidAt,
        notes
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
            Record Payment
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Record a payment from {memberName}.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8"
        >

          {/* MEMBERSHIP */}

          <div>
            <label className="mb-2 block text-sm font-medium">
              Membership
            </label>

            <select
              value={membershipId}
              onChange={(event) =>
                setMembershipId(event.target.value)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-black"
            >
              <option value="">
                General Payment
              </option>

              {memberships.map((membership) => (
                <option
                  key={membership.id}
                  value={membership.id}
                >
                  {membership.planName} —{" "}
                  {membership.status}
                </option>
              ))}
            </select>
          </div>

          {/* AMOUNT */}

          <div className="mt-6">
            <label className="mb-2 block text-sm font-medium">
              Amount
              <span className="ml-1 text-red-500">
                *
              </span>
            </label>

            <div className="relative">

              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                ₹
              </span>

              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={amount}
                onChange={(event) =>
                  setAmount(event.target.value)
                }
                placeholder="1500"
                className="w-full rounded-lg border border-slate-300 py-3 pl-9 pr-4 outline-none focus:border-black"
              />

            </div>
          </div>

          {/* PAYMENT METHOD */}

          <div className="mt-6">
            <label className="mb-2 block text-sm font-medium">
              Payment Method
            </label>

            <select
              value={method}
              onChange={(event) =>
                setMethod(event.target.value)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-black"
            >
              <option value="CASH">
                Cash
              </option>

              <option value="UPI">
                UPI
              </option>

              <option value="BANK_TRANSFER">
                Bank Transfer
              </option>

              <option value="CARD">
                Card
              </option>

              <option value="OTHER">
                Other
              </option>
            </select>
          </div>

          {/* TRANSACTION ID */}

          <div className="mt-6">
            <label className="mb-2 block text-sm font-medium">
              Transaction ID
              <span className="ml-1 text-xs font-normal text-slate-400">
                (optional)
              </span>
            </label>

            <input
              type="text"
              value={transactionId}
              onChange={(event) =>
                setTransactionId(event.target.value)
              }
              placeholder="UPI reference / transaction ID"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-black"
            />
          </div>

          {/* DATE */}

          <div className="mt-6">
            <label className="mb-2 block text-sm font-medium">
              Payment Date
            </label>

            <input
              type="date"
              required
              value={paidAt}
              onChange={(event) =>
                setPaidAt(event.target.value)
              }
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-black"
            />
          </div>

          {/* NOTES */}

          <div className="mt-6">
            <label className="mb-2 block text-sm font-medium">
              Notes
              <span className="ml-1 text-xs font-normal text-slate-400">
                (optional)
              </span>
            </label>

            <textarea
              rows={3}
              value={notes}
              onChange={(event) =>
                setNotes(event.target.value)
              }
              placeholder="Any additional payment details..."
              className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-black"
            />
          </div>

          {error && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* ACTIONS */}

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

            <Link
              href={`/members/${memberId}`}
              className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-center text-sm font-medium hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-black px-6 py-3 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {loading
                ? "Recording..."
                : "Record Payment"}
            </button>

          </div>

        </form>

      </div>
    </main>
  );
}