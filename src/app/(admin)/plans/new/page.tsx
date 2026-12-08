import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Layers3 } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import CreatePlanForm from "@/app/(admin)/plans/new/create-new-form";

export default async function NewPlanPage() {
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

  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute -right-40 top-1/3 h-96 w-96 rounded-full bg-emerald-400/5 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-2xl p-5 md:p-8">
        <div className="mb-8">
          <Link
            href="/plans"
            className="mb-5 inline-flex items-center gap-2 text-sm text-zinc-500 transition hover:text-emerald-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Plans
          </Link>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-400">
              <Layers3 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-white">
                Create Plan
              </h1>
              <p className="mt-1 text-sm text-zinc-500">
                Add a new subscription tier for your gym.
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#0A0D0C] shadow-2xl">
          <div className="border-b border-white/[0.06] bg-white/[0.01] px-6 py-5">
            <h2 className="font-semibold text-zinc-200">Plan Details</h2>
          </div>
          
          <CreatePlanForm />
        </div>
      </div>
    </>
  );
}