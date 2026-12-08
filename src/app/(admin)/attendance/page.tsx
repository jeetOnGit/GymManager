import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Users,
  XCircle,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import AttendanceTable from "./attendance-table";

function getDateStart(dateValue?: string) {
  if (dateValue) {
    return new Date(`${dateValue}T00:00:00`);
  }

  const now = new Date();

  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
}

function formatDateForInput(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default async function AttendancePage({
  searchParams,
}: {
  searchParams: Promise<{
    date?: string;
  }>;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const gymUser = await prisma.user.findUnique({
    where: {
      id: user.id,
    },
  });

  if (!gymUser) {
    return null;
  }

  const params = await searchParams;

  const selectedDate = getDateStart(params.date);

  if (Number.isNaN(selectedDate.getTime())) {
    throw new Error("Invalid date.");
  }

  const members = await prisma.member.findMany({
    where: {
      organizationId: gymUser.organizationId,
      status: "ACTIVE",
    },
    orderBy: {
      firstName: "asc",
    },
  });

  const attendance = await prisma.attendance.findMany({
    where: {
      organizationId: gymUser.organizationId,
      date: selectedDate,
    },
  });

  const attendanceMap = new Map(
    attendance.map((item) => [item.memberId, item])
  );

  const data = members.map((member) => {
    const record = attendanceMap.get(member.id);

    return {
      id: member.id,
      name: `${member.firstName} ${
        member.lastName || ""
      }`.trim(),
      phone: member.phone,
      status: record?.status || null,
      checkIn: record?.checkIn?.toISOString() || null,
      checkOut: record?.checkOut?.toISOString() || null,
    };
  });

  const presentCount = attendance.filter(
    (item) => item.status === "PRESENT"
  ).length;

  const absentCount = attendance.filter(
    (item) => item.status === "ABSENT"
  ).length;

  const notMarkedCount =
    members.length - attendance.length;

  const today = getDateStart();

  const isToday =
    selectedDate.getTime() === today.getTime();

  const dateForInput =
    formatDateForInput(selectedDate);

  return (
    <main className="min-h-screen bg-[#050706] text-white">
      <div className="space-y-8 px-5 py-6 md:px-8 md:py-8">

        {/* HEADER */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">

          <div>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/20 bg-emerald-400/10">
                <Clock3
                  size={16}
                  className="text-emerald-400"
                />
              </div>

              <span className="text-xs font-medium uppercase tracking-[0.18em] text-emerald-400">
                Daily Operations
              </span>
            </div>

            <h1 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">
              Attendance
            </h1>

            <p className="mt-2 text-sm text-zinc-500">
              Manage member attendance and check-ins.
            </p>
          </div>

          {/* DATE SELECTOR */}
          <form
            method="GET"
            className="flex flex-wrap items-end gap-2"
          >
            <div className="flex flex-col gap-2">
              <label
                htmlFor="date"
                className="text-xs font-medium text-zinc-500"
              >
                Attendance Date
              </label>

              <div className="relative">
                <CalendarDays
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
                />

                <input
                  id="date"
                  name="date"
                  type="date"
                  defaultValue={dateForInput}
                  className="h-11 rounded-xl border border-white/[0.07] bg-[#0A0D0C] px-4 pl-10 text-sm text-white outline-none transition scheme-dark focus:border-emerald-400/40"
                />
              </div>
            </div>

            <button
              type="submit"
              className="h-11 rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-black transition hover:bg-emerald-300"
            >
              View
            </button>
          </form>
        </div>

        {/* SELECTED DATE */}
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0A0D0C] p-5">
          <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-emerald-400/4 blur-3xl" />

          <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-zinc-600">
                Attendance for
              </p>

              <p className="mt-1 text-xl font-semibold text-white">
                {selectedDate.toLocaleDateString("en-IN", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>

            {isToday ? (
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-400">
                <CheckCircle2 size={13} />
                Today
              </span>
            ) : (
              <span className="inline-flex w-fit items-center rounded-full border border-white/[0.07] bg-white/3 px-3 py-1.5 text-xs font-medium text-zinc-500">
                Historical Attendance
              </span>
            )}
          </div>

          {!isToday && (
            <p className="relative mt-3 text-xs text-zinc-600">
              Check-in actions are disabled for historical attendance.
            </p>
          )}
        </div>

        {/* STATS */}
        <div className="grid gap-4 sm:grid-cols-3">

          <AttendanceStat
            title="Present"
            value={presentCount}
            icon={<CheckCircle2 size={18} />}
            accent="emerald"
          />

          <AttendanceStat
            title="Absent"
            value={absentCount}
            icon={<XCircle size={18} />}
            accent="red"
          />

          <AttendanceStat
            title="Not Marked"
            value={notMarkedCount}
            icon={<Users size={18} />}
            accent="zinc"
          />

        </div>

        {/* TABLE */}
        <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0A0D0C]">
          <div className="border-b border-white/6 px-5 py-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Member Attendance
                </h2>

                <p className="mt-1 text-xs text-zinc-600">
                  {members.length} active{" "}
                  {members.length === 1 ? "member" : "members"}
                </p>
              </div>

              <div className="hidden items-center gap-2 text-xs text-zinc-600 sm:flex">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Live attendance
              </div>
            </div>
          </div>

          <AttendanceTable
            initialMembers={data}
            today={today.toISOString()}
            selectedDate={selectedDate.toISOString()}
          />
        </div>

      </div>
    </main>
  );
}

function AttendanceStat({
  title,
  value,
  icon,
  accent,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  accent: "emerald" | "red" | "zinc";
}) {
  const accentStyles = {
    emerald: {
      wrapper:
        "border-emerald-400/15 bg-emerald-400/10",
      icon: "text-emerald-400",
      glow: "bg-emerald-400/[0.04]",
    },
    red: {
      wrapper:
        "border-red-400/15 bg-red-400/10",
      icon: "text-red-400",
      glow: "bg-red-400/[0.03]",
    },
    zinc: {
      wrapper:
        "border-white/[0.07] bg-white/[0.03]",
      icon: "text-zinc-400",
      glow: "bg-white/[0.02]",
    },
  };

  const styles = accentStyles[accent];

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0A0D0C] p-5 transition hover:border-white/12">

      <div
        className={`absolute right-0 top-0 h-24 w-24 rounded-full blur-2xl ${styles.glow}`}
      />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-sm text-zinc-500">
            {title}
          </p>

          <p className="mt-2 text-3xl font-semibold tracking-tight text-white">
            {value}
          </p>
        </div>

        <div
          className={`flex h-9 w-9 items-center justify-center rounded-lg border ${styles.wrapper} ${styles.icon}`}
        >
          {icon}
        </div>
      </div>

    </div>
  );
}