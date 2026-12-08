import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, CircleDollarSign } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import GlobalPaymentForm from "./global-payment-form";

export default async function NewGlobalPaymentPage() {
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

  // Fetch all members for this organization
  const rawMembers = await prisma.member.findMany({
    where: {
      organizationId: gymUser.organizationId,
    },
    include: {
      memberships: {
        where: { status: "ACTIVE" },
        include: { plan: true },
      },
    },
    orderBy: {
      firstName: "asc",
    },
  });

  // Convert Prisma Decimal objects to plain Javascript numbers 
  // so they can be safely passed to the Client Component.
  const serializedMembers = rawMembers.map((member) => ({
    id: member.id,
    firstName: member.firstName,
    lastName: member.lastName,
    memberships: member.memberships.map((membership) => ({
      id: membership.id,
      plan: {
        name: membership.plan.name,
        price: Number(membership.plan.price),
      },
    })),
  }));

  return (
    <>
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute -right-40 top-1/3 h-96 w-96 rounded-full bg-emerald-400/5 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-3xl p-5 md:p-8">
        <div className="mb-8">
          <Link
            href="/payments"
            className="mb-5 inline-flex items-center gap-2 text-sm text-zinc-500 transition hover:text-emerald-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Payments
          </Link>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-400">
              <CircleDollarSign className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-white">
                Record Payment
              </h1>
              <p className="mt-1 text-sm text-zinc-500">
                Log a new transaction manually.
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#0A0D0C] shadow-2xl">
          <div className="border-b border-white/[0.06] bg-white/[0.01] px-6 py-5">
            <h2 className="font-semibold text-zinc-200">Payment Details</h2>
          </div>
          
          <GlobalPaymentForm members={serializedMembers} />
        </div>
      </div>
    </>
  );
}