import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Activity,
  ArrowRight,
  Bell,
  CircleDollarSign,
  Plus,
  Sparkles,
  Users,
  WalletCards,
  ChevronRight,
  FileText,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Next.js evaluates layouts and pages concurrently. 
  // We must check for user here so the page doesn't crash before the layout redirects.
  if (!user) {
    redirect("/login");
  }

  const gymUser = await prisma.user.findUnique({
    where: { id: user.id },
    include: { organization: true },
  });

  if (!gymUser) {
    redirect("/onboarding");
  }

  
  const organizationId = gymUser!.organizationId;
  const organization = gymUser!.organization;
  const today = new Date();
  const next7Days = new Date();
  next7Days.setDate(today.getDate() + 7);

  const [
    totalMembers,
    activeMembers,
    activeMemberships,
    expiringMemberships,
    recentMembers,
    recentPayments,
    revenue,
  ] = await Promise.all([
    prisma.member.count({ where: { organizationId } }),
    prisma.member.count({ where: { organizationId, status: "ACTIVE" } }),
    prisma.membership.count({ where: { organizationId, status: "ACTIVE" } }),
    prisma.membership.count({
      where: {
        organizationId,
        status: "ACTIVE",
        endDate: { gte: today, lte: next7Days },
      },
    }),
    prisma.member.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.payment.findMany({
      where: { organizationId },
      include: { member: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.payment.aggregate({
      where: { organizationId, status: "PAID" },
      _sum: { amount: true },
    }),
  ]);

  const totalRevenue = Number(revenue._sum.amount ?? 0);
  const firstName = gymUser!.name?.split(" ")[0] || "there";

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-white/[0.07] bg-[#050706]/90 px-5 backdrop-blur-xl md:px-8">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-600">
            Overview
          </p>
          <h2 className="mt-0.5 text-lg font-semibold tracking-tight text-white">
            Dashboard
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.025] text-zinc-500 transition hover:border-white/[0.14] hover:bg-white/[0.05] hover:text-zinc-200"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </button>
          <div className="hidden h-6 w-px bg-white/[0.08] sm:block" />
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400 text-sm font-bold text-black">
              {firstName.charAt(0).toUpperCase()}
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-medium text-zinc-200">{gymUser!.name}</p>
              <p className="text-[10px] text-zinc-600">Administrator</p>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="p-5 md:p-8">
        <div className="mb-7 flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/10 bg-emerald-400/[0.04] px-3 py-1.5 text-[10px] font-medium text-emerald-400">
              <Sparkles className="h-3 w-3" />
              Gym overview
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-white md:text-3xl">
              Good to see you, {firstName}
              <span className="ml-1">👋</span>
            </h1>
            <p className="mt-2 text-sm text-zinc-500">
              Here's what's happening at{" "}
              <span className="text-zinc-300">{organization.name}</span>.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <QuickAction href="/members/new" label="Add Member" icon={Users} />
            <QuickAction href="/payments/new" label="Record Payment" icon={CircleDollarSign} />
            <QuickAction href="/plans/new" label="Create Plan" icon={Plus} />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Total Members" value={totalMembers} description="All registered members" icon={Users} />
          <StatCard title="Active Members" value={activeMembers} description="Currently active" icon={Activity} accent />
          <StatCard title="Active Memberships" value={activeMemberships} description="Currently running" icon={WalletCards} />
          <StatCard title="Total Revenue" value={`₹${totalRevenue.toLocaleString("en-IN")}`} description="All recorded paid payments" icon={CircleDollarSign} accent />
        </div>

        {expiringMemberships > 0 && (
          <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-amber-400/10 bg-amber-400/[0.035] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/10">
                <Bell className="h-4 w-4 text-amber-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-amber-200">Memberships expiring soon</p>
                <p className="mt-1 text-xs text-amber-400/60">
                  {expiringMemberships} membership{expiringMemberships === 1 ? "" : "s"} expire within the next 7 days.
                </p>
              </div>
            </div>
            <Link href="/members"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-400/20 bg-amber-400/10 px-3.5 py-2 text-xs font-medium text-amber-300 transition hover:bg-amber-400/15"
            >
              Review
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        <div className="mt-7 grid gap-5 xl:grid-cols-2">
          {/* Recent Members */}
          <DashboardPanel title="Recent Members" description="Recently added members" href="/members">
            {recentMembers.length === 0 ? (
              <EmptyState text="No members yet." />
            ) : (
              <div className="divide-y divide-white/[0.05]">
                {recentMembers.map((member) => (
                  <div key={member.id} className="flex items-center justify-between px-5 py-4 transition hover:bg-white/[0.015]">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-400/10 bg-emerald-400/[0.06] text-xs font-semibold text-emerald-400">
                        {member.firstName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-200">
                          {member.firstName} {member.lastName || ""}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-zinc-600">
                          {member.email || member.phone || "No contact"}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={member.status} />
                  </div>
                ))}
              </div>
            )}
          </DashboardPanel>

          {/* Recent Payments */}
          <DashboardPanel title="Recent Payments" description="Latest payment activity" href="/payments">
            {recentPayments.length === 0 ? (
              <EmptyState text="No payments yet." />
            ) : (
              <div className="divide-y divide-white/[0.05]">
                {recentPayments.map((payment) => (
                  <div key={payment.id} className="flex items-center justify-between px-5 py-4 transition hover:bg-white/[0.015]">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.025]">
                        <CircleDollarSign className="h-4 w-4 text-zinc-500" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-200">
                          {payment.member.firstName} {payment.member.lastName || ""}
                        </p>
                        <p className="mt-0.5 text-[11px] capitalize text-zinc-600">
                          {payment.method.replace("_", " ")}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-zinc-200">
                        ₹{Number(payment.amount).toLocaleString("en-IN")}
                      </p>
                      <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-emerald-400">
                        {payment.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </DashboardPanel>
        </div>
      </div>
    </>
  );
}

// ----- Helper UI Components (Keep these at the bottom of page.tsx) -----

function QuickAction({ href, label, icon: Icon }: { href: string; label: string; icon: React.ElementType }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3.5 py-2.5 text-xs font-medium text-zinc-300 transition hover:border-emerald-400/20 hover:bg-emerald-400/[0.05] hover:text-emerald-300">
      <Icon className="h-3.5 w-3.5" />
      {label}
    </Link>
  );
}

function StatCard({ title, value, description, icon: Icon, accent = false }: { title: string; value: string | number; description: string; icon: React.ElementType; accent?: boolean }) {
  return (
    <div className="group rounded-2xl border border-white/[0.07] bg-[#0A0D0C] p-5 transition hover:border-white/[0.11]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-medium text-zinc-600">{title}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-white">{value}</p>
        </div>
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${accent ? "bg-emerald-400/10 text-emerald-400" : "bg-white/[0.035] text-zinc-500"}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div className="mt-5 flex items-center gap-1.5">
        <span className={`h-1.5 w-1.5 rounded-full ${accent ? "bg-emerald-400" : "bg-zinc-700"}`} />
        <p className="text-[10px] text-zinc-600">{description}</p>
      </div>
    </div>
  );
}

function DashboardPanel({ title, description, href, children }: { title: string; description: string; href: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0A0D0C]">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
        <div>
          <h3 className="text-sm font-semibold text-zinc-200">{title}</h3>
          <p className="mt-1 text-[10px] text-zinc-600">{description}</p>
        </div>
        <Link href={href} className="group flex items-center gap-1 text-[11px] font-medium text-zinc-600 transition hover:text-emerald-400">
          View all
          <ChevronRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
        </Link>
      </div>
      {children}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    ACTIVE: "border-emerald-400/10 bg-emerald-400/[0.07] text-emerald-400",
    INACTIVE: "border-white/[0.06] bg-white/[0.025] text-zinc-500",
    SUSPENDED: "border-red-400/10 bg-red-400/[0.07] text-red-400",
  };
  return (
    <span className={`rounded-full border px-2.5 py-1 text-[10px] font-medium ${styles[status] || "border-white/[0.06] bg-white/[0.025] text-zinc-500"}`}>
      {status}
    </span>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="flex min-h-[180px] flex-col items-center justify-center p-8 text-center">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.025]">
        <FileText className="h-4 w-4 text-zinc-700" />
      </div>
      <p className="text-xs text-zinc-600">{text}</p>
    </div>
  );
}