import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import {
  CalendarCheck,
  ChevronRight,
  Dumbbell,
  ShieldCheck,
  UserRound,
} from "lucide-react";

export default async function MemberPortalPage() {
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
      member: true,
    },
  });

  if (!gymUser) {
    notFound();
  }

  if (gymUser.role !== "MEMBER") {
    redirect("/dashboard");
  }

  if (!gymUser.member) {
    notFound();
  }

  const member = await prisma.member.findFirst({
    where: {
      id: gymUser.member.id,
      organizationId: gymUser.organizationId,
    },
    include: {
      memberships: {
        include: {
          plan: true,
        },
        orderBy: {
          createdAt: "desc",
        },
        take: 1,
      },
      trainer: true,
      attendances: {
        orderBy: {
          date: "desc",
        },
        take: 7,
      },
      payments: {
        orderBy: {
          createdAt: "desc",
        },
        take: 5,
      },
    },
  });

  if (!member) {
    notFound();
  }

  const currentMembership = member.memberships[0];

  const presentDays = member.attendances.filter(
    (attendance) => attendance.status === "PRESENT"
  ).length;

  const totalAttendance = member.attendances.length;

  const attendancePercentage =
    totalAttendance > 0
      ? Math.round((presentDays / totalAttendance) * 100)
      : 0;

  const daysRemaining = currentMembership
    ? Math.max(
        0,
        Math.ceil(
          (currentMembership.endDate.getTime() - Date.now()) /
            (1000 * 60 * 60 * 24)
        )
      )
    : 0;

  const initials =
    `${member.firstName.charAt(0)}${
      member.lastName?.charAt(0) ?? ""
    }`.toUpperCase();

  return (
    <main className="min-h-screen bg-[#050807] text-white">
      {/* Background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute -right-40 top-1/3 h-96 w-96 rounded-full bg-emerald-400/5 blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10">
        {/* Header */}
        <header className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-1.5 text-xs font-medium text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              MEMBER PORTAL
            </div>

            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Welcome back, {member.firstName}{" "}
              <span className="text-emerald-400">👋</span>
            </h1>

            <p className="mt-2 text-sm text-zinc-400 sm:text-base">
              Here's your fitness and membership overview.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 backdrop-blur-xl">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400/10 text-sm font-semibold text-emerald-400">
              {initials}
            </div>

            <div>
              <p className="text-sm font-medium">
                {member.firstName} {member.lastName ?? ""}
              </p>
              <p className="text-xs text-zinc-500">
                Member
              </p>
            </div>
          </div>
        </header>

        {/* Membership hero */}
        <section className="relative mb-6 overflow-hidden rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-emerald-400/[0.12] via-white/[0.03] to-transparent p-6 shadow-2xl shadow-emerald-950/20 sm:p-8">
          <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-emerald-400/10 blur-[100px]" />

          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div>
              <p className="text-sm font-medium text-emerald-400">
                CURRENT MEMBERSHIP
              </p>

              {currentMembership ? (
                <>
                  <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">
                    {currentMembership.plan.name}
                  </h2>

                  <p className="mt-2 text-sm text-zinc-400">
                    Valid until{" "}
                    {currentMembership.endDate.toLocaleDateString()}
                  </p>
                </>
              ) : (
                <>
                  <h2 className="mt-2 text-2xl font-semibold">
                    No active membership
                  </h2>

                  <p className="mt-2 text-sm text-zinc-400">
                    Contact your gym to activate a membership.
                  </p>
                </>
              )}
            </div>

            {currentMembership && (
              <div className="flex items-center gap-6">
                <div>
                  <p className="text-xs uppercase tracking-wider text-zinc-500">
                    Status
                  </p>

                  <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-sm font-medium text-emerald-400">
                    <ShieldCheck className="h-4 w-4" />
                    {currentMembership.status}
                  </div>
                </div>

                <div className="hidden h-12 w-px bg-white/10 sm:block" />

                <div>
                  <p className="text-xs uppercase tracking-wider text-zinc-500">
                    Remaining
                  </p>

                  <p className="mt-1 text-2xl font-semibold">
                    {daysRemaining}
                    <span className="ml-1 text-sm font-normal text-zinc-500">
                      days
                    </span>
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Stats */}
        <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<CalendarCheck className="h-5 w-5" />}
            label="Attendance"
            value={`${attendancePercentage}%`}
            description="Recent attendance"
          />

          <StatCard
            icon={<Dumbbell className="h-5 w-5" />}
            label="Trainer"
            value={
              member.trainer
                ? member.trainer.firstName
                : "Unassigned"
            }
            description={
              member.trainer?.specialization ||
              "No trainer assigned"
            }
          />

          <StatCard
            icon={<ShieldCheck className="h-5 w-5" />}
            label="Membership"
            value={
              currentMembership
                ? currentMembership.plan.name
                : "None"
            }
            description={
              currentMembership
                ? `${daysRemaining} days remaining`
                : "No active plan"
            }
          />

          <StatCard
            icon={<UserRound className="h-5 w-5" />}
            label="Account"
            value={member.status}
            description="Current member status"
          />
        </section>

        {/* Bottom grid */}
        <section className="grid gap-6 lg:grid-cols-2">
          {/* Attendance */}
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold">
                  Recent Attendance
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Your latest gym visits
                </p>
              </div>

              <div className="rounded-xl bg-emerald-400/10 px-3 py-2 text-sm font-semibold text-emerald-400">
                {attendancePercentage}%
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {member.attendances.length > 0 ? (
                member.attendances.map((attendance) => (
                  <div
                    key={attendance.id}
                    className="flex items-center justify-between rounded-2xl border border-white/5 bg-black/20 px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {attendance.date.toLocaleDateString()}
                      </p>

                      <p className="mt-1 text-xs text-zinc-500">
                        {attendance.checkIn
                          ? `Check-in ${attendance.checkIn.toLocaleTimeString(
                              [],
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )}`
                          : "No check-in time"}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        attendance.status === "PRESENT"
                          ? "bg-emerald-400/10 text-emerald-400"
                          : "bg-red-400/10 text-red-400"
                      }`}
                    >
                      {attendance.status}
                    </span>
                  </div>
                ))
              ) : (
                <p className="py-8 text-center text-sm text-zinc-500">
                  No attendance records yet.
                </p>
              )}
            </div>
          </div>

          {/* Trainer */}
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold">
                  My Trainer
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Your assigned trainer
                </p>
              </div>

              <Dumbbell className="h-5 w-5 text-emerald-400" />
            </div>

            {member.trainer ? (
              <div className="mt-6 flex items-center gap-4 rounded-2xl border border-white/5 bg-black/20 p-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-400/10 text-lg font-semibold text-emerald-400">
                  {member.trainer.firstName.charAt(0)}
                  {member.trainer.lastName?.charAt(0) ?? ""}
                </div>

                <div>
                  <p className="font-medium">
                    {member.trainer.firstName}{" "}
                    {member.trainer.lastName ?? ""}
                  </p>

                  <p className="mt-1 text-sm text-zinc-500">
                    {member.trainer.specialization ||
                      "Personal Trainer"}
                  </p>

                  {member.trainer.email && (
                    <p className="mt-1 text-xs text-zinc-600">
                      {member.trainer.email}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-white/10 p-8 text-center">
                <Dumbbell className="mx-auto h-8 w-8 text-zinc-600" />

                <p className="mt-3 text-sm text-zinc-400">
                  No trainer assigned yet.
                </p>

                <p className="mt-1 text-xs text-zinc-600">
                  Contact the gym for assistance.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Payments */}
        <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">
                Recent Payments
              </h2>

              <p className="mt-1 text-sm text-zinc-500">
                Your latest payment activity
              </p>
            </div>

            <ChevronRight className="h-5 w-5 text-zinc-600" />
          </div>

          <div className="mt-6 overflow-x-auto">
            {member.payments.length > 0 ? (
              <div className="min-w-[600px]">
                <div className="grid grid-cols-4 border-b border-white/5 pb-3 text-xs uppercase tracking-wider text-zinc-600">
                  <span>Amount</span>
                  <span>Method</span>
                  <span>Status</span>
                  <span>Date</span>
                </div>

                <div className="divide-y divide-white/5">
                  {member.payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="grid grid-cols-4 items-center py-4 text-sm"
                    >
                      <span className="font-medium">
                        ₹{payment.amount.toString()}
                      </span>

                      <span className="text-zinc-400">
                        {payment.method.replace("_", " ")}
                      </span>

                      <span>
                        <span className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
                          {payment.status}
                        </span>
                      </span>

                      <span className="text-zinc-500">
                        {payment.createdAt.toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-zinc-500">
                No payment records yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function StatCard({
  icon,
  label,
  value,
  description,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  description: string;
}) {
  return (
    <div className="group rounded-3xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl transition hover:border-emerald-400/20 hover:bg-emerald-400/[0.03]">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
        {icon}
      </div>

      <p className="mt-5 text-xs uppercase tracking-wider text-zinc-500">
        {label}
      </p>

      <p className="mt-1 truncate text-xl font-semibold">
        {value}
      </p>

      <p className="mt-1 truncate text-xs text-zinc-600">
        {description}
      </p>
    </div>
  );
}