import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import {
    Activity,
    HeartPulse,
    Mail,
    MapPin,
    Phone,
    Scale,
    Target,
    UserRound,
    ShieldAlert,
} from "lucide-react";

export default async function MemberProfilePage() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const member = await prisma.member.findUnique({
        where: {
            userId: user.id,
        },
    });

    if (!member) {
        redirect("/login");
    }

    const initials = `${member.firstName.charAt(0)}${member.lastName?.charAt(0) ?? ""
        }`.toUpperCase();

    return (
        <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8 lg:px-10">
            {/* Header */}
            <header className="mb-10">
                <h1 className="text-3xl font-semibold tracking-tight text-white">
                    My Profile
                </h1>
                <p className="mt-2 text-sm text-zinc-400">
                    Manage your personal information and fitness goals.
                </p>
            </header>

            <div className="grid gap-6 md:grid-cols-3">
                {/* Left Column: Avatar & Basic Info */}
                <div className="space-y-6 md:col-span-1">
                    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 text-center backdrop-blur-xl">
                        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-400/10 text-3xl font-bold text-emerald-400 ring-1 ring-emerald-400/20">
                            {initials}
                        </div>

                        <h2 className="mt-4 text-xl font-semibold text-white">
                            {member.firstName} {member.lastName}
                        </h2>
                        <p className="mt-1 text-sm text-emerald-400">Active Member</p>
                        <p className="mt-1 text-xs text-zinc-500">
                            Joined {member.joinedAt.toLocaleDateString("en-IN")}
                        </p>

                        <Link
                            href="/member-portal/profile/edit"
                            className="mt-6 flex w-full justify-center rounded-xl bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/[0.1]"
                        >
                            Edit Profile
                        </Link>
                    </div>

                    {/* Contact Details */}
                    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
                        <h3 className="mb-4 text-sm font-semibold text-zinc-200">
                            Contact Details
                        </h3>

                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.05]">
                                    <Mail className="h-4 w-4 text-zinc-400" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[10px] uppercase tracking-wider text-zinc-500">Email</p>
                                    <p className="truncate text-sm text-zinc-300">
                                        {member.email || "Not provided"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.05]">
                                    <Phone className="h-4 w-4 text-zinc-400" />
                                </div>
                                <div>
                                    <p className="text-[10px] uppercase tracking-wider text-zinc-500">Phone</p>
                                    <p className="text-sm text-zinc-300">
                                        {member.phone || "Not provided"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.05]">
                                    <MapPin className="h-4 w-4 text-zinc-400" />
                                </div>
                                <div>
                                    <p className="text-[10px] uppercase tracking-wider text-zinc-500">Address</p>
                                    <p className="text-sm text-zinc-300">
                                        {member.address || "Not provided"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Stats & Emergency */}
                <div className="space-y-6 md:col-span-2">

                    {/* Physical Information */}
                    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
                        <div className="mb-6 flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-zinc-200">
                                Fitness Profile
                            </h3>
                            <Activity className="h-5 w-5 text-emerald-400" />
                        </div>

                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                            <div className="rounded-2xl border border-white/5 bg-black/20 p-4">
                                <Scale className="mb-2 h-5 w-5 text-zinc-500" />
                                <p className="text-[10px] uppercase tracking-wider text-zinc-500">Weight</p>
                                <p className="mt-1 text-lg font-semibold text-white">
                                    {member.weight ? `${member.weight} kg` : "--"}
                                </p>
                            </div>

                            <div className="rounded-2xl border border-white/5 bg-black/20 p-4">
                                <HeartPulse className="mb-2 h-5 w-5 text-zinc-500" />
                                <p className="text-[10px] uppercase tracking-wider text-zinc-500">Height</p>
                                <p className="mt-1 text-lg font-semibold text-white">
                                    {member.height ? `${member.height} cm` : "--"}
                                </p>
                            </div>

                            <div className="col-span-2 rounded-2xl border border-white/5 bg-black/20 p-4 sm:col-span-1">
                                <Target className="mb-2 h-5 w-5 text-zinc-500" />
                                <p className="text-[10px] uppercase tracking-wider text-zinc-500">Goal</p>
                                <p className="mt-1 text-sm font-medium text-white capitalize">
                                    {member.goal || "Not set"}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Personal Information */}
                    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
                        <div className="mb-6 flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-zinc-200">
                                Personal Details
                            </h3>
                            <UserRound className="h-5 w-5 text-emerald-400" />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <p className="text-[10px] uppercase tracking-wider text-zinc-500">Date of Birth</p>
                                <p className="mt-1 text-sm text-zinc-300">
                                    {member.dateOfBirth
                                        ? member.dateOfBirth.toLocaleDateString("en-IN")
                                        : "Not provided"}
                                </p>
                            </div>

                            <div>
                                <p className="text-[10px] uppercase tracking-wider text-zinc-500">Gender</p>
                                <p className="mt-1 text-sm text-zinc-300 capitalize">
                                    {member.gender || "Not provided"}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Emergency Contact */}
                    <div className="rounded-3xl border border-red-400/10 bg-red-400/[0.02] p-6 backdrop-blur-xl">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h3 className="text-sm font-semibold text-red-400">
                                    Emergency Contact
                                </h3>
                                <p className="mt-1 text-xs text-zinc-500">
                                    Who we should contact in case of emergency
                                </p>
                            </div>
                            <ShieldAlert className="h-5 w-5 text-red-400" />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="rounded-2xl border border-white/5 bg-black/20 p-4">
                                <p className="text-[10px] uppercase tracking-wider text-zinc-500">Contact Name</p>
                                <p className="mt-1 text-sm font-medium text-zinc-200">
                                    {member.emergencyName || "Not provided"}
                                </p>
                            </div>

                            <div className="rounded-2xl border border-white/5 bg-black/20 p-4">
                                <p className="text-[10px] uppercase tracking-wider text-zinc-500">Contact Phone</p>
                                <p className="mt-1 text-sm font-medium text-zinc-200">
                                    {member.emergencyPhone || "Not provided"}
                                </p>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </main>
    );
}