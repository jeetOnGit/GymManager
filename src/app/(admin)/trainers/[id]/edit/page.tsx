import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { updateTrainer } from "@/app/actions/trainers";
import {
  ArrowLeft,
  UserRound,
  Mail,
  Phone,
  Dumbbell,
  BriefcaseBusiness,
} from "lucide-react";

export default async function EditTrainerPage({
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
  });

  if (!trainer) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8">
      {/* Header */}
      <div className="space-y-3">
        <Link
          href={`/trainers/${trainer.id}`}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Trainer
        </Link>

        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            Edit Trainer
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Update trainer information and professional details.
          </p>
        </div>
      </div>

      <form
        action={async (formData) => {
          "use server";

          await updateTrainer(trainer.id, formData);

          const { redirect } = await import("next/navigation");
          redirect(`/trainers/${trainer.id}`);
        }}
        className="space-y-8"
      >
        {/* Personal Information */}
        <div className="rounded-2xl border bg-card shadow-sm">
          <div className="border-b p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                <UserRound className="h-5 w-5" />
              </div>

              <div>
                <h2 className="font-semibold">Personal Information</h2>
                <p className="text-sm text-muted-foreground">
                  Basic information about the trainer.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6 p-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="firstName"
                  className="text-sm font-medium"
                >
                  First Name <span className="text-destructive">*</span>
                </label>

                <input
                  id="firstName"
                  name="firstName"
                  required
                  defaultValue={trainer.firstName}
                  className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none transition focus:border-foreground focus:ring-2 focus:ring-foreground/10"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="lastName"
                  className="text-sm font-medium"
                >
                  Last Name
                </label>

                <input
                  id="lastName"
                  name="lastName"
                  defaultValue={trainer.lastName ?? ""}
                  className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none transition focus:border-foreground focus:ring-2 focus:ring-foreground/10"
                />
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="flex items-center gap-2 text-sm font-medium"
                >
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  Email
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  defaultValue={trainer.email ?? ""}
                  className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none transition focus:border-foreground focus:ring-2 focus:ring-foreground/10"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="phone"
                  className="flex items-center gap-2 text-sm font-medium"
                >
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  Phone
                </label>

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  defaultValue={trainer.phone ?? ""}
                  className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none transition focus:border-foreground focus:ring-2 focus:ring-foreground/10"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Professional Information */}
        <div className="rounded-2xl border bg-card shadow-sm">
          <div className="border-b p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                <Dumbbell className="h-5 w-5" />
              </div>

              <div>
                <h2 className="font-semibold">Professional Information</h2>
                <p className="text-sm text-muted-foreground">
                  Update the trainer's professional details.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6 p-6">
            <div className="space-y-2">
              <label
                htmlFor="specialization"
                className="flex items-center gap-2 text-sm font-medium"
              >
                <BriefcaseBusiness className="h-4 w-4 text-muted-foreground" />
                Specialization
              </label>

              <input
                id="specialization"
                name="specialization"
                defaultValue={trainer.specialization ?? ""}
                placeholder="e.g. Strength Training, Weight Loss"
                className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none transition focus:border-foreground focus:ring-2 focus:ring-foreground/10"
              />
            </div>

            <div className="max-w-xs space-y-2">
              <label
                htmlFor="experience"
                className="text-sm font-medium"
              >
                Experience
              </label>

              <div className="relative">
                <input
                  id="experience"
                  name="experience"
                  type="number"
                  min="0"
                  defaultValue={trainer.experience ?? ""}
                  className="h-11 w-full rounded-lg border bg-background px-3 pr-16 text-sm outline-none transition focus:border-foreground focus:ring-2 focus:ring-foreground/10"
                />

                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                  years
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Link
            href={`/trainers/${trainer.id}`}
            className="inline-flex h-11 items-center justify-center rounded-lg border px-5 text-sm font-medium transition hover:bg-muted"
          >
            Cancel
          </Link>

          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}