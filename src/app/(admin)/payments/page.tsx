import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CircleDollarSign,
  Plus,
  Search,
  TrendingUp,
  Clock,
  Ban,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export default async function PaymentsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const gymUser = await prisma.user.findUnique({
    where: { id: user.id },
  });

  if (!gymUser || gymUser.role === "MEMBER") {
    redirect("/login");
  }

  // Fetch all payments and revenue stats in parallel
  const [payments, paidAggregate, pendingCount, failedCount] = await Promise.all([
    prisma.payment.findMany({
      where: {
        organizationId: gymUser.organizationId,
      },
      include: {
        member: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
    prisma.payment.aggregate({
      where: {
        organizationId: gymUser.organizationId,
        status: "PAID",
      },
      _sum: {
        amount: true,
      },
    }),
    prisma.payment.count({
      where: {
        organizationId: gymUser.organizationId,
        status: "PENDING",
      },
    }),
    prisma.payment.count({
      where: {
        organizationId: gymUser.organizationId,
        status: "FAILED",
      },
    }),
  ]);

  const totalRevenue = Number(paidAggregate._sum.amount ?? 0);

  return (
    <>
      {/* Ambient background localized to the content area */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute -right-40 top-1/3 h-96 w-96 rounded-full bg-emerald-400/5 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl p-5 md:p-8">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-400">
                <CircleDollarSign className="h-5 w-5" />
              </div>

              <div>
                <h1 className="text-3xl font-semibold tracking-tight text-white">
                  Payments
                </h1>
                <p className="mt-1 text-sm text-zinc-500">
                  Manage revenue, transactions, and payment history.
                </p>
              </div>
            </div>
          </div>

          <Link
            href="/payments/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-black transition hover:bg-emerald-300"
          >
            <Plus className="h-4 w-4" />
            Record Payment
          </Link>
        </div>

        {/* Stats */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<TrendingUp className="h-5 w-5" />}
            label="Total Revenue"
            value={`₹${totalRevenue.toLocaleString("en-IN")}`}
            description="From successful payments"
            accent
          />

          <StatCard
            icon={<CircleDollarSign className="h-5 w-5" />}
            label="Total Transactions"
            value={payments.length.toString()}
            description="All recorded transactions"
          />

          <StatCard
            icon={<Clock className="h-5 w-5" />}
            label="Pending"
            value={pendingCount.toString()}
            description="Awaiting collection"
          />

          <StatCard
            icon={<Ban className="h-5 w-5" />}
            label="Failed"
            value={failedCount.toString()}
            description="Unsuccessful attempts"
          />
        </div>

        {/* Main card */}
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#0A0D0C] shadow-2xl">
          {/* Card header */}
          <div className="flex flex-col justify-between gap-4 border-b border-white/[0.06] p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <h2 className="font-semibold text-white">Transaction History</h2>
              <p className="mt-1 text-sm text-zinc-500">
                All payments recorded in your gym.
              </p>
            </div>

            <div className="flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.025] px-3 text-sm text-zinc-500">
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Search transactions</span>
            </div>
          </div>

          {payments.length === 0 ? (
            <div className="px-6 py-20 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.025] text-emerald-400">
                <CircleDollarSign className="h-7 w-7" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-white">
                No payments yet
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm text-zinc-500">
                Record your first payment to start tracking your gym's revenue.
              </p>
              <Link
                href="/payments/new"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-emerald-300"
              >
                <Plus className="h-4 w-4" />
                Record First Payment
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left">
                <thead className="border-b border-white/[0.06] bg-white/[0.01]">
                  <tr>
                    <th className="px-6 py-4 text-xs font-medium uppercase tracking-wider text-zinc-500">
                      Member
                    </th>
                    <th className="px-6 py-4 text-xs font-medium uppercase tracking-wider text-zinc-500">
                      Amount
                    </th>
                    <th className="px-6 py-4 text-xs font-medium uppercase tracking-wider text-zinc-500">
                      Method
                    </th>
                    <th className="px-6 py-4 text-xs font-medium uppercase tracking-wider text-zinc-500">
                      Date
                    </th>
                    <th className="px-6 py-4 text-xs font-medium uppercase tracking-wider text-zinc-500">
                      Status
                    </th>
                    <th className="px-6 py-4 text-xs font-medium uppercase tracking-wider text-zinc-500">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/[0.05]">
                  {payments.map((payment) => (
                    <tr
                      key={payment.id}
                      className="transition hover:bg-white/[0.015]"
                    >
                      {/* Member */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.03] font-semibold text-emerald-400 border border-white/10">
                            {payment.member.firstName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-zinc-200">
                              {payment.member.firstName} {payment.member.lastName || ""}
                            </p>
                            <p className="mt-1 text-xs text-zinc-600">
                              {payment.member.email || payment.member.phone || "No contact"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Amount */}
                      <td className="px-6 py-5">
                        <p className="font-semibold text-zinc-200">
                          ₹{Number(payment.amount).toLocaleString("en-IN")}
                        </p>
                      </td>

                      {/* Method */}
                      <td className="px-6 py-5">
                        <span className="text-sm text-zinc-400 capitalize">
                          {payment.method.replace("_", " ").toLowerCase()}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="px-6 py-5 text-sm text-zinc-500">
                        {payment.createdAt.toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-5">
                        <StatusBadge status={payment.status} />
                      </td>

                      {/* Action */}
                      <td className="px-6 py-5">
                        <Link
                          href={`/payments/${payment.id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-zinc-500 transition hover:text-emerald-400"
                        >
                          View
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

/* ================================================== */
/* UI COMPONENTS */
/* ================================================== */

function StatCard({
  icon,
  label,
  value,
  description,
  accent = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  description: string;
  accent?: boolean;
}) {
  return (
    <div className="group rounded-3xl border border-white/[0.07] bg-[#0A0D0C] p-5 transition hover:border-white/[0.11]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-medium text-zinc-500">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-white">{value}</p>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${accent ? "bg-emerald-400/10 text-emerald-400" : "bg-white/[0.035] text-zinc-500 group-hover:bg-emerald-400/10 group-hover:text-emerald-400"}`}>
          {icon}
        </div>
      </div>
      <div className="mt-5 flex items-center gap-1.5">
        <span className={`h-1.5 w-1.5 rounded-full ${accent ? "bg-emerald-400" : "bg-zinc-700"}`} />
        <p className="text-[10px] text-zinc-600">{description}</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PAID: "border-emerald-400/10 bg-emerald-400/[0.07] text-emerald-400",
    PENDING: "border-amber-400/10 bg-amber-400/[0.07] text-amber-400",
    FAILED: "border-red-400/10 bg-red-400/[0.07] text-red-400",
    REFUNDED: "border-purple-400/10 bg-purple-400/[0.07] text-purple-400",
  };

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide ${
        styles[status] || "border-white/[0.06] bg-white/[0.025] text-zinc-500"
      }`}
    >
      {status}
    </span>
  );
}