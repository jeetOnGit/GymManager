import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export default async function MemberProfilePage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;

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
    });

    if (!gymUser) {
        redirect("/onboarding");
    }

    /*
     * IMPORTANT:
     * We filter by BOTH member ID and organization ID.
     *
     * This prevents one gym from accessing
     * another gym's member by guessing an ID.
     */

    const member = await prisma.member.findFirst({
        where: {
            id,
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
            },

            payments: {
                orderBy: {
                    createdAt: "desc",
                },
                take: 10,
            },

            attendances: {
                orderBy: {
                    date: "desc",
                },
                take: 30,
            },
        },
    });

    if (!member) {
        notFound();
    }

    const attendanceRecords = member.attendances;

    const presentDays = attendanceRecords.filter(
        (attendance) => attendance.status === "PRESENT"
    ).length;

    const absentDays = attendanceRecords.filter(
        (attendance) => attendance.status === "ABSENT"
    ).length;

    const totalMarkedDays =
        presentDays + absentDays;

    const attendancePercentage =
        totalMarkedDays > 0
            ? Math.round(
                (presentDays / totalMarkedDays) * 100
            )
            : 0;

    const activeMembership = member.memberships.find(
        (membership) => membership.status === "ACTIVE"
    );

    const totalPaid = member.payments
        .filter((payment) => payment.status === "PAID")
        .reduce(
            (total, payment) => total + Number(payment.amount),
            0
        );

    return (
        <main className="min-h-screen bg-slate-50 text-slate-900">
            <div className="mx-auto max-w-7xl p-5 md:p-8">

                {/* HEADER */}

                <div className="mb-8">

                    <Link
                        href="/members"
                        className="text-sm text-slate-500 hover:text-black"
                    >
                        ← Back to Members
                    </Link>

                    <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

                        <div className="flex items-center gap-4">

                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black text-xl font-bold text-white">
                                {member.firstName
                                    .charAt(0)
                                    .toUpperCase()}
                            </div>

                            <div>

                                <div className="flex flex-wrap items-center gap-3">

                                    <h1 className="text-2xl font-bold">
                                        {member.firstName}{" "}
                                        {member.lastName || ""}
                                    </h1>

                                    <StatusBadge status={member.status} />

                                </div>

                                <p className="mt-1 text-sm text-slate-500">
                                    Member since{" "}
                                    {member.joinedAt.toLocaleDateString(
                                        "en-IN"
                                    )}
                                </p>

                            </div>

                        </div>

                        <div className="flex gap-3">

                            <button
                                type="button"
                                className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium hover:bg-slate-50"
                            >
                                Edit Member
                            </button>

                            <Link
                                href="/members"
                                className="rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
                            >
                                All Members
                            </Link>

                        </div>

                    </div>

                </div>


                {/* SUMMARY */}

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                    <SummaryCard
                        title="Membership"
                        value={
                            activeMembership
                                ? activeMembership.plan.name
                                : "No active plan"
                        }
                    />

                    <SummaryCard
                        title="Membership Status"
                        value={
                            activeMembership
                                ? activeMembership.status
                                : "NONE"
                        }
                    />

                    <SummaryCard
                        title="Total Paid"
                        value={`₹${totalPaid.toLocaleString(
                            "en-IN"
                        )}`}
                    />

                    <SummaryCard
                        title="Fitness Goal"
                        value={
                            member.goal
                                ? formatText(member.goal)
                                : "Not set"
                        }
                    />

                </div>


                {/* MAIN GRID */}

                <div className="mt-6 grid gap-6 lg:grid-cols-3">

                    {/* PERSONAL INFORMATION */}

                    <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">

                        <div className="mb-6">
                            <h2 className="text-lg font-semibold">
                                Personal Information
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Member contact and personal details.
                            </p>
                        </div>

                        <div className="grid gap-6 sm:grid-cols-2">

                            <InfoItem
                                label="Full Name"
                                value={`${member.firstName} ${member.lastName || ""
                                    }`}
                            />

                            <InfoItem
                                label="Email"
                                value={member.email || "Not provided"}
                            />

                            <InfoItem
                                label="Phone"
                                value={member.phone || "Not provided"}
                            />

                            <InfoItem
                                label="Gender"
                                value={member.gender || "Not provided"}
                            />

                            <InfoItem
                                label="Date of Birth"
                                value={
                                    member.dateOfBirth
                                        ? member.dateOfBirth.toLocaleDateString(
                                            "en-IN"
                                        )
                                        : "Not provided"
                                }
                            />

                            <InfoItem
                                label="Address"
                                value={member.address || "Not provided"}
                            />

                        </div>

                    </section>


                    {/* FITNESS */}

                    <section className="rounded-2xl border border-slate-200 bg-white p-6">

                        <h2 className="text-lg font-semibold">
                            Fitness
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Current fitness information.
                        </p>

                        <div className="mt-6 space-y-5">

                            <InfoItem
                                label="Height"
                                value={
                                    member.height
                                        ? `${member.height} cm`
                                        : "Not set"
                                }
                            />

                            <InfoItem
                                label="Weight"
                                value={
                                    member.weight
                                        ? `${member.weight} kg`
                                        : "Not set"
                                }
                            />

                            <InfoItem
                                label="Goal"
                                value={
                                    member.goal
                                        ? formatText(member.goal)
                                        : "Not set"
                                }
                            />

                        </div>

                    </section>

                    {/* ATTENDANCE */}

                    <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-3">

                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                            <div>
                                <h2 className="text-lg font-semibold">
                                    Attendance
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Member attendance and check-in history.
                                </p>
                            </div>

                            <Link
                                href="/attendance"
                                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50"
                            >
                                Manage Attendance
                            </Link>

                        </div>


                        {/* STATS */}

                        <div className="mt-6 grid gap-4 sm:grid-cols-3">

                            <div className="rounded-xl border border-slate-200 p-5">
                                <p className="text-sm text-slate-500">
                                    Present
                                </p>

                                <p className="mt-2 text-2xl font-bold">
                                    {presentDays}
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                    Last 30 marked days
                                </p>
                            </div>


                            <div className="rounded-xl border border-slate-200 p-5">
                                <p className="text-sm text-slate-500">
                                    Absent
                                </p>

                                <p className="mt-2 text-2xl font-bold">
                                    {absentDays}
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                    Last 30 marked days
                                </p>
                            </div>


                            <div className="rounded-xl border border-slate-200 p-5">
                                <p className="text-sm text-slate-500">
                                    Attendance Rate
                                </p>

                                <p className="mt-2 text-2xl font-bold">
                                    {attendancePercentage}%
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                    Based on marked days
                                </p>
                            </div>

                        </div>


                        {/* HISTORY */}

                        <div className="mt-6 overflow-hidden rounded-xl border border-slate-200">

                            <div className="border-b border-slate-200 px-5 py-4">
                                <h3 className="font-semibold">
                                    Recent Attendance
                                </h3>
                            </div>


                            {attendanceRecords.length === 0 ? (

                                <div className="p-8 text-center text-sm text-slate-500">
                                    No attendance records yet.
                                </div>

                            ) : (

                                <div className="divide-y divide-slate-100">

                                    {attendanceRecords.map((attendance) => (

                                        <div
                                            key={attendance.id}
                                            className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                                        >

                                            <div>

                                                <p className="font-medium">
                                                    {attendance.date.toLocaleDateString(
                                                        "en-IN",
                                                        {
                                                            weekday: "short",
                                                            day: "numeric",
                                                            month: "short",
                                                            year: "numeric",
                                                        }
                                                    )}
                                                </p>


                                                {attendance.status === "PRESENT" && (

                                                    <p className="mt-1 text-xs text-slate-500">

                                                        Check-in:{" "}

                                                        {attendance.checkIn
                                                            ? attendance.checkIn.toLocaleTimeString(
                                                                "en-IN",
                                                                {
                                                                    hour: "2-digit",
                                                                    minute: "2-digit",
                                                                }
                                                            )
                                                            : "—"}

                                                        {" · "}

                                                        Check-out:{" "}

                                                        {attendance.checkOut
                                                            ? attendance.checkOut.toLocaleTimeString(
                                                                "en-IN",
                                                                {
                                                                    hour: "2-digit",
                                                                    minute: "2-digit",
                                                                }
                                                            )
                                                            : "—"}

                                                    </p>

                                                )}

                                            </div>


                                            <div>

                                                <StatusBadge
                                                    status={attendance.status}
                                                />

                                            </div>

                                        </div>

                                    ))}

                                </div>

                            )}

                        </div>

                    </section>


                    {/* MEMBERSHIP */}

                    <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">

                        <div className="flex items-center justify-between">

                            <div>
                                <h2 className="text-lg font-semibold">
                                    Membership
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Membership history and current plan.
                                </p>
                            </div>

                            <Link
                                href={`/members/${member.id}/membership/new`}
                                className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white"
                            >
                                + Assign Plan
                            </Link>

                        </div>

                        <div className="mt-6">

                            {member.memberships.length === 0 ? (
                                <EmptyState text="No membership assigned yet." />
                            ) : (
                                <div className="space-y-3">

                                    {member.memberships.map(
                                        (membership) => (
                                            <div
                                                key={membership.id}
                                                className="rounded-xl border border-slate-200 p-4"
                                            >

                                                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                                                    <div>
                                                        <p className="font-semibold">
                                                            {membership.plan.name}
                                                        </p>

                                                        <p className="mt-1 text-sm text-slate-500">
                                                            {membership.startDate.toLocaleDateString(
                                                                "en-IN"
                                                            )}{" "}
                                                            →{" "}
                                                            {membership.endDate.toLocaleDateString(
                                                                "en-IN"
                                                            )}
                                                        </p>
                                                    </div>

                                                    <StatusBadge
                                                        status={membership.status}
                                                    />

                                                </div>

                                            </div>
                                        )
                                    )}

                                </div>
                            )}

                        </div>

                    </section>


                    {/* EMERGENCY */}

                    <section className="rounded-2xl border border-slate-200 bg-white p-6">

                        <h2 className="text-lg font-semibold">
                            Emergency Contact
                        </h2>

                        <div className="mt-6 space-y-5">

                            <InfoItem
                                label="Name"
                                value={
                                    member.emergencyName ||
                                    "Not provided"
                                }
                            />

                            <InfoItem
                                label="Phone"
                                value={
                                    member.emergencyPhone ||
                                    "Not provided"
                                }
                            />

                        </div>

                    </section>


                    {/* PAYMENTS */}

                    <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-3">

                        <div className="flex items-center justify-between">

                            <div>
                                <h2 className="text-lg font-semibold">
                                    Payment History
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Recent payments made by this member.
                                </p>
                            </div>

                            <Link
                                href={`/members/${member.id}/payment/new`}
                                className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white"
                            >
                                + Record Payment
                            </Link>

                        </div>

                        <div className="mt-6 overflow-x-auto">

                            {member.payments.length === 0 ? (
                                <EmptyState text="No payments recorded yet." />
                            ) : (
                                <table className="w-full min-w-150 text-left">

                                    <thead className="border-b border-slate-200">

                                        <tr>

                                            <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">
                                                Date
                                            </th>

                                            <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">
                                                Amount
                                            </th>

                                            <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">
                                                Method
                                            </th>

                                            <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">
                                                Status
                                            </th>

                                        </tr>

                                    </thead>

                                    <tbody className="divide-y divide-slate-100">

                                        {member.payments.map(
                                            (payment) => (
                                                <tr key={payment.id}>

                                                    <td className="px-4 py-4 text-sm">
                                                        {payment.createdAt.toLocaleDateString(
                                                            "en-IN"
                                                        )}
                                                    </td>

                                                    <td className="px-4 py-4 text-sm font-semibold">
                                                        ₹
                                                        {Number(
                                                            payment.amount
                                                        ).toLocaleString(
                                                            "en-IN"
                                                        )}
                                                    </td>

                                                    <td className="px-4 py-4 text-sm">
                                                        {formatText(
                                                            payment.method
                                                        )}
                                                    </td>

                                                    <td className="px-4 py-4">

                                                        <StatusBadge
                                                            status={payment.status}
                                                        />

                                                    </td>

                                                </tr>
                                            )
                                        )}

                                    </tbody>

                                </table>
                            )}

                        </div>

                    </section>

                </div>

            </div>
        </main>
    );
}


/* COMPONENTS */

function SummaryCard({
    title,
    value,
}: {
    title: string;
    value: string;
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">

            <p className="text-sm text-slate-500">
                {title}
            </p>

            <p className="mt-2 truncate text-xl font-bold">
                {value}
            </p>

        </div>
    );
}


function InfoItem({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <div>

            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                {label}
            </p>

            <p className="mt-1 text-sm font-medium text-slate-800">
                {value}
            </p>

        </div>
    );
}


function StatusBadge({
    status,
}: {
    status: string;
}) {
    const styles: Record<string, string> = {
        ACTIVE: "bg-emerald-50 text-emerald-700",
        PAID: "bg-emerald-50 text-emerald-700",

        INACTIVE: "bg-slate-100 text-slate-600",

        SUSPENDED: "bg-red-50 text-red-700",
        FAILED: "bg-red-50 text-red-700",

        PENDING: "bg-amber-50 text-amber-700",

        EXPIRED: "bg-red-50 text-red-700",

        FROZEN: "bg-blue-50 text-blue-700",

        CANCELLED: "bg-slate-100 text-slate-600",

        REFUNDED: "bg-purple-50 text-purple-700",
    };

    return (
        <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${styles[status] ||
                "bg-slate-100 text-slate-600"
                }`}
        >
            {formatText(status)}
        </span>
    );
}


function EmptyState({
    text,
}: {
    text: string;
}) {
    return (
        <div className="rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">
            {text}
        </div>
    );
}


function formatText(value: string) {
    return value
        .toLowerCase()
        .replaceAll("_", " ")
        .replace(/\b\w/g, (char) =>
            char.toUpperCase()
        );
}