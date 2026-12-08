import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, WalletCards } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import AssignPlanForm from "@/app/(admin)/members/[id]/assign/assign-plan-form";

export default async function AssignMembershipPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const gymUser = await prisma.user.findUnique({
    where: { id: user.id },
  });

  if (!gymUser || gymUser.role === "MEMBER") {
    redirect("/login");
  }

  const member = await prisma.member.findUnique({
    where: { id, organizationId: gymUser.organizationId },
  });

  if (!member) notFound();

  const plans = await prisma.membershipPlan.findMany({
    where: { organizationId: gymUser.organizationId, isActive: true },
    orderBy: { price: "asc" },
  });

  const serializedPlans = plans.map(plan => ({
    ...plan,
    price: Number(plan.price),
  }));

  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute -right-40 top-1/3 h-96 w-96 rounded-full bg-emerald-400/5 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-2xl p-5 md:p-8">
        <div className="mb-8">
          <Link
            href={`/members/${id}`}
            className="mb-5 inline-flex items-center gap-2 text-sm text-zinc-500 transition hover:text-emerald-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Profile
          </Link>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-400">
              <WalletCards className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-white">Assign Plan</h1>
              <p className="mt-1 text-sm text-zinc-500">
                Updating membership for <span className="text-zinc-300">{member.firstName} {member.lastName}</span>.
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#0A0D0C] shadow-2xl">
          <div className="border-b border-white/[0.06] bg-white/[0.01] px-6 py-5">
            <h2 className="font-semibold text-zinc-200">Assignment Details</h2>
          </div>
          <AssignPlanForm memberId={member.id} plans={serializedPlans} />
        </div>
      </div>
    </>
  );
}