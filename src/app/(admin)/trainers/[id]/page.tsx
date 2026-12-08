import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import DeleteTrainerButton from "./delete-trainer-button";

import {
    ArrowLeft,
    Mail,
    Phone,
    Users,
    Dumbbell,
    Pencil,
} from "lucide-react";

export default async function TrainerProfilePage({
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
        notFound();
    }

    const gymUser = await prisma.user.findUnique({
        where: {
            id: user.id,
        },
    });

    if (!gymUser) {
        notFound();
    }

    const trainer = await prisma.trainer.findFirst({
        where: {
            id,
            organizationId: gymUser.organizationId,
        },
        include: {
            assignedMembers: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    phone: true,
                    status: true,
                },
                orderBy: {
                    firstName: "asc",
                },
            },
        },
    });

    if (!trainer) {
        notFound();
    }

    const fullName = `${trainer.firstName} ${trainer.lastName ?? ""
        }`.trim();

    const initials = `${trainer.firstName.charAt(0)}${trainer.lastName?.charAt(0) ?? ""
        }`.toUpperCase();

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <Link
                        href="/trainers"
                        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Trainers
                    </Link>

                    <div className="mt-4 flex items-center gap-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted text-lg font-semibold">
                            {initials}
                        </div>

                        <div>
                            <h1 className="text-3xl font-semibold tracking-tight">
                                {fullName}
                            </h1>

                            <p className="mt-1 text-sm text-muted-foreground">
                                {trainer.specialization || "Trainer"}
                            </p>
                        </div>
                    </div>
                </div>

                <Link
                    href={`/trainers/${trainer.id}/edit`}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition hover:bg-muted"
                >
                    <Pencil className="h-4 w-4" />
                    Edit Trainer
                </Link>

                <DeleteTrainerButton
                    trainerId={trainer.id}
                    trainerName={fullName}
                />
            
        </div>

      {/* Stats */ }
    <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-muted-foreground">
                        Assigned Members
                    </p>

                    <p className="mt-2 text-2xl font-semibold">
                        {trainer.assignedMembers.length}
                    </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted">
                    <Users className="h-5 w-5" />
                </div>
            </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-muted-foreground">
                        Experience
                    </p>

                    <p className="mt-2 text-2xl font-semibold">
                        {trainer.experience !== null
                            ? `${trainer.experience} yrs`
                            : "—"}
                    </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted">
                    <Dumbbell className="h-5 w-5" />
                </div>
            </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <div>
                <p className="text-sm text-muted-foreground">
                    Specialization
                </p>

                <p className="mt-2 font-semibold">
                    {trainer.specialization || "Not specified"}
                </p>
            </div>
        </div>
    </div>

    {/* Trainer Information */ }
    <div className="rounded-2xl border bg-card shadow-sm">
        <div className="border-b p-6">
            <h2 className="font-semibold">Trainer Information</h2>
            <p className="mt-1 text-sm text-muted-foreground">
                Contact and professional information.
            </p>
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-2">
            <div>
                <p className="text-xs text-muted-foreground">Email</p>

                <p className="mt-2 flex items-center gap-2 text-sm font-medium">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    {trainer.email || "Not provided"}
                </p>
            </div>

            <div>
                <p className="text-xs text-muted-foreground">Phone</p>

                <p className="mt-2 flex items-center gap-2 text-sm font-medium">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    {trainer.phone || "Not provided"}
                </p>
            </div>
        </div>
    </div>

    {/* Assigned Members */ }
    <div className="rounded-2xl border bg-card shadow-sm">
        <div className="border-b p-6">
            <h2 className="font-semibold">Assigned Members</h2>

            <p className="mt-1 text-sm text-muted-foreground">
                Members currently assigned to this trainer.
            </p>
        </div>

        {trainer.assignedMembers.length === 0 ? (
            <div className="px-6 py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-muted">
                    <Users className="h-5 w-5 text-muted-foreground" />
                </div>

                <p className="mt-4 font-medium">No members assigned</p>

                <p className="mt-1 text-sm text-muted-foreground">
                    Members assigned to this trainer will appear here.
                </p>
            </div>
        ) : (
            <div className="divide-y">
                {trainer.assignedMembers.map((member) => {
                    const memberName = `${member.firstName} ${member.lastName ?? ""
                        }`.trim();

                    return (
                        <Link
                            key={member.id}
                            href={`/members/${member.id}`}
                            className="flex items-center justify-between gap-4 p-5 transition hover:bg-muted/30"
                        >
                            <div>
                                <p className="font-medium">{memberName}</p>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    {member.email || member.phone || "No contact information"}
                                </p>
                            </div>

                            <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">
                                {member.status}
                            </span>
                        </Link>
                    );
                })}
            </div>
        )}
    </div>
    </div >
  );
}