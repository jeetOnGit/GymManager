import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  CircleDollarSign,
  CreditCard,
  Layers3,
  Plus,
  Users,
  XCircle,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export default async function PlansPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const gymUser = await prisma.user.findUnique({
    where: {
      id: user.id,
    },
    include: {
      organization: true,
    },
  });

  if (!gymUser) {
    redirect("/onboarding");
  }

  const plans = await prisma.membershipPlan.findMany({
    where: {
      organizationId: gymUser.organizationId,
    },
    include: {
      _count: {
        select: {
          memberships: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const activePlans = plans.filter((plan) => plan.isActive).length;

  const plansInUse = plans.reduce(
    (total, plan) => total + plan._count.memberships,
    0
  );

  return (
    <main className="min-h-screen bg-[#050706] text-white">
      <div className="mx-auto max-w-7xl px-5 py-6 md:px-8 md:py-8">

        {/* HEADER */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-sm text-zinc-500 transition hover:text-emerald-400"
            >
              <ArrowLeft size={16} />
              Dashboard
            </Link>

            <div className="mt-5">
              <div className="mb-2 flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/20 bg-emerald-400/10">
                  <Layers3
                    size={16}
                    className="text-emerald-400"
                  />
                </div>

                <span className="text-xs font-medium uppercase tracking-[0.18em] text-emerald-400">
                  Membership
                </span>
              </div>

              <h1 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">
                Membership Plans
              </h1>

              <p className="mt-2 max-w-xl text-sm text-zinc-500">
                Create and manage the membership plans offered by your gym.
              </p>
            </div>
          </div>

          <Link
            href="/plans/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-black transition hover:bg-emerald-300"
          >
            <Plus size={18} />
            Create Plan
          </Link>
        </div>

        {/* STATS */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">

          <StatCard
            title="Total Plans"
            value={plans.length}
            icon={<Layers3 size={18} />}
          />

          <StatCard
            title="Active Plans"
            value={activePlans}
            icon={<CheckCircle2 size={18} />}
          />

          <StatCard
            title="Plans in Use"
            value={plansInUse}
            icon={<Users size={18} />}
          />

        </div>

        {/* PLANS */}
        {plans.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.07] bg-[#0A0D0C] px-6 py-20 text-center">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10">
              <CreditCard
                size={28}
                className="text-emerald-400"
              />
            </div>

            <h2 className="mt-5 text-lg font-semibold text-white">
              No membership plans yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-500">
              Create your first membership plan to start assigning
              memberships to your members.
            </p>

            <Link
              href="/plans/new"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-emerald-300"
            >
              <Plus size={17} />
              Create First Plan
            </Link>

          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

            {plans.map((plan) => (
              <div
                key={plan.id}
                className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0A0D0C] p-6 transition hover:border-emerald-400/20"
              >

                {/* Subtle top accent */}
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent opacity-0 transition group-hover:opacity-100" />

                {/* PLAN HEADER */}
                <div className="flex items-start justify-between gap-4">

                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-semibold text-white">
                      {plan.name}
                    </h2>

                    <p className="mt-1 line-clamp-2 text-sm leading-5 text-zinc-500">
                      {plan.description || "No description"}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                      plan.isActive
                        ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-400"
                        : "border-white/[0.07] bg-white/[0.03] text-zinc-500"
                    }`}
                  >
                    {plan.isActive ? (
                      <CheckCircle2 size={12} />
                    ) : (
                      <XCircle size={12} />
                    )}

                    {plan.isActive ? "ACTIVE" : "INACTIVE"}
                  </span>

                </div>

                {/* DIVIDER */}
                <div className="my-6 border-t border-white/[0.06]" />

                {/* PRICE + MEMBERSHIPS */}
                <div className="flex items-end justify-between">

                  <div>
                    <div className="flex items-center gap-1">
                      <span className="text-xl font-medium text-zinc-500">
                        ₹
                      </span>

                      <p className="text-3xl font-semibold tracking-tight text-white">
                        {Number(plan.price).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div className="mt-2 flex items-center gap-2 text-xs text-zinc-500">
                      <CircleDollarSign size={13} />
                      {formatDuration(plan.durationDays)}
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xl font-semibold text-white">
                      {plan._count.memberships}
                    </p>

                    <p className="mt-1 text-xs text-zinc-600">
                      memberships
                    </p>
                  </div>

                </div>

                {/* FOOTER */}
                <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-4">
                  <span className="text-xs text-zinc-600">
                    Membership plan
                  </span>

                  <span className="text-xs text-emerald-400/80 transition group-hover:text-emerald-400">
                    {plan.isActive ? "Available" : "Disabled"}
                  </span>
                </div>

              </div>
            ))}

          </div>
        )}

      </div>
    </main>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0A0D0C] p-5 transition hover:border-emerald-400/20">

      <div className="absolute right-0 top-0 h-20 w-20 rounded-full bg-emerald-400/[0.04] blur-2xl" />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-sm text-zinc-500">
            {title}
          </p>

          <p className="mt-2 text-3xl font-semibold tracking-tight text-white">
            {value}
          </p>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-400/15 bg-emerald-400/10 text-emerald-400">
          {icon}
        </div>
      </div>

    </div>
  );
}

function formatDuration(days: number) {
  if (days === 30) return "30 days";
  if (days === 90) return "3 months";
  if (days === 180) return "6 months";
  if (days === 365) return "1 year";

  return `${days} days`;
}