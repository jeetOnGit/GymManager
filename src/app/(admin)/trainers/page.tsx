import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import {
    ArrowRight,
    Dumbbell,
    Mail,
    Phone,
    Plus,
    Users,
    UserRound,
    Sparkles,
} from "lucide-react";

export default async function TrainersPage() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    const gymUser = await prisma.user.findUnique({
        where: {
            id: user.id,
        },
    });

    if (!gymUser) return null;

    const trainers = await prisma.trainer.findMany({
        where: {
            organizationId: gymUser.organizationId,
        },
        include: {
            assignedMembers: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    const totalAssignedMembers = trainers.reduce(
        (total, trainer) =>
            total + trainer.assignedMembers.length,
        0
    );

    return (
        <main className="min-h-screen text-white px-2 py-3">

            {/* ============================================= */}
            {/* HEADER */}
            {/* ============================================= */}

            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

                <div>
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/10 bg-emerald-400/[0.04] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-emerald-400">
                        <Sparkles className="h-3 w-3" />
                        Training Team
                    </div>

                    <h1 className="text-2xl font-semibold tracking-tight text-white md:text-3xl">
                        Trainers
                    </h1>

                    <p className="mt-2 text-sm text-zinc-500">
                        Manage your gym trainers and their assigned
                        members.
                    </p>
                </div>

                <Link
                    href="/trainers/new"
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 text-sm font-semibold text-black transition hover:bg-emerald-300"
                >
                    <Plus className="h-4 w-4" />
                    Add Trainer
                </Link>
            </div>


            {/* ============================================= */}
            {/* STATS */}
            {/* ============================================= */}

            <div className="mt-7 grid gap-3 sm:grid-cols-2">

                <StatCard
                    title="Total Trainers"
                    value={trainers.length}
                    description="Trainers in your gym"
                    icon={Dumbbell}
                    accent
                />

                <StatCard
                    title="Assigned Members"
                    value={totalAssignedMembers}
                    description="Members assigned to trainers"
                    icon={Users}
                />

            </div>


            {/* ============================================= */}
            {/* TRAINER LIST */}
            {/* ============================================= */}

            <div className="mt-7 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0A0D0C]">

                {/* Section header */}
                <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-5 md:px-6">

                    <div>
                        <h2 className="text-sm font-semibold text-zinc-200">
                            All Trainers
                        </h2>

                        <p className="mt-1 text-[11px] text-zinc-600">
                            {trainers.length}{" "}
                            {trainers.length === 1
                                ? "trainer"
                                : "trainers"}{" "}
                            in your gym
                        </p>
                    </div>

                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.025]">
                        <Users className="h-4 w-4 text-zinc-600" />
                    </div>

                </div>


                {/* Empty */}
                {trainers.length === 0 ? (

                    <div className="flex min-h-[320px] flex-col items-center justify-center px-6 py-16 text-center">

                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/10 bg-emerald-400/[0.05]">
                            <Dumbbell className="h-6 w-6 text-emerald-400" />
                        </div>

                        <h3 className="mt-5 text-sm font-semibold text-zinc-200">
                            No trainers yet
                        </h3>

                        <p className="mt-2 max-w-sm text-xs leading-5 text-zinc-600">
                            Add your first trainer to start assigning
                            members and managing your training team.
                        </p>

                        <Link
                            href="/trainers/new"
                            className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-400 px-4 text-sm font-semibold text-black transition hover:bg-emerald-300"
                        >
                            <Plus className="h-4 w-4" />
                            Add Trainer
                        </Link>

                    </div>

                ) : (

                    <div className="divide-y divide-white/[0.05]">

                        {trainers.map((trainer) => {

                            const fullName =
                                `${trainer.firstName} ${
                                    trainer.lastName ?? ""
                                }`.trim();

                            const initials =
                                `${trainer.firstName.charAt(0)}${
                                    trainer.lastName?.charAt(0) ?? ""
                                }`.toUpperCase();

                            return (
                                <div
                                    key={trainer.id}
                                    className="group flex flex-col gap-5 px-5 py-5 transition hover:bg-white/[0.015] md:px-6 sm:flex-row sm:items-center sm:justify-between"
                                >

                                    {/* ================================= */}
                                    {/* TRAINER INFO */}
                                    {/* ================================= */}

                                    <div className="flex min-w-0 items-center gap-4">

                                        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-400/10 bg-emerald-400/[0.06] text-sm font-semibold text-emerald-400">

                                            {initials}

                                            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0A0D0C] bg-emerald-400" />

                                        </div>

                                        <div className="min-w-0">

                                            <h3 className="truncate text-sm font-semibold text-zinc-200 transition group-hover:text-white">
                                                {fullName}
                                            </h3>

                                            {trainer.specialization ? (
                                                <p className="mt-1 text-xs text-emerald-400/70">
                                                    {trainer.specialization}
                                                </p>
                                            ) : (
                                                <p className="mt-1 text-xs text-zinc-600">
                                                    Trainer
                                                </p>
                                            )}

                                            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-[10px] text-zinc-600">

                                                {trainer.email && (
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <Mail className="h-3 w-3" />
                                                        {trainer.email}
                                                    </span>
                                                )}

                                                {trainer.phone && (
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <Phone className="h-3 w-3" />
                                                        {trainer.phone}
                                                    </span>
                                                )}

                                            </div>

                                        </div>
                                    </div>


                                    {/* ================================= */}
                                    {/* TRAINER DETAILS */}
                                    {/* ================================= */}

                                    <div className="flex items-center gap-5 sm:shrink-0">

                                        {/* Experience */}
                                        <div className="min-w-[70px]">

                                            <p className="text-[10px] font-medium uppercase tracking-wide text-zinc-600">
                                                Experience
                                            </p>

                                            <p className="mt-1.5 text-sm font-medium text-zinc-300">
                                                {trainer.experience !== null
                                                    ? `${trainer.experience} ${
                                                          trainer.experience ===
                                                          1
                                                              ? "year"
                                                              : "years"
                                                      }`
                                                    : "—"}
                                            </p>

                                        </div>


                                        {/* Members */}
                                        <div className="min-w-[60px]">

                                            <p className="text-[10px] font-medium uppercase tracking-wide text-zinc-600">
                                                Members
                                            </p>

                                            <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-300">
                                                <Users className="h-3.5 w-3.5 text-zinc-600" />
                                                {
                                                    trainer.assignedMembers
                                                        .length
                                                }
                                            </p>

                                        </div>


                                        {/* View */}
                                        <Link
                                            href={`/trainers/${trainer.id}`}
                                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.02] text-zinc-600 transition hover:border-emerald-400/20 hover:bg-emerald-400/[0.05] hover:text-emerald-400"
                                            title="View trainer"
                                        >
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>

                                    </div>

                                </div>
                            );
                        })}

                    </div>
                )}

            </div>

        </main>
    );
}



function StatCard({
    title,
    value,
    description,
    icon: Icon,
    accent = false,
}: {
    title: string;
    value: string | number;
    description: string;
    icon: React.ElementType;
    accent?: boolean;
}) {
    return (
        <div className="group rounded-2xl border border-white/[0.07] bg-[#0A0D0C] p-5 transition hover:border-white/[0.11]">

            <div className="flex items-start justify-between">

                <div>
                    <p className="text-[11px] font-medium text-zinc-600">
                        {title}
                    </p>

                    <p className="mt-2 text-2xl font-semibold tracking-tight text-white">
                        {value}
                    </p>
                </div>

                <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                        accent
                            ? "bg-emerald-400/10 text-emerald-400"
                            : "bg-white/[0.035] text-zinc-500"
                    }`}
                >
                    <Icon className="h-4 w-4" />
                </div>

            </div>

            <div className="mt-5 flex items-center gap-1.5">

                <span
                    className={`h-1.5 w-1.5 rounded-full ${
                        accent
                            ? "bg-emerald-400"
                            : "bg-zinc-700"
                    }`}
                />

                <p className="text-[10px] text-zinc-600">
                    {description}
                </p>

            </div>

        </div>
    );
}