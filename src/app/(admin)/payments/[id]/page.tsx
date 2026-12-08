import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  CircleDollarSign,
  CreditCard,
  FileText,
  UserRound,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import ReceiptActions from "./receipt-actions";

export default async function PaymentDetailsPage({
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
    where: { id: user.id },
    include: { organization: true },
  });

  if (!gymUser || gymUser.role === "MEMBER") {
    redirect("/login");
  }

  const payment = await prisma.payment.findFirst({
    where: {
      id,
      organizationId: gymUser.organizationId,
    },
    include: {
      member: true,
    },
  });

  if (!payment) {
    notFound();
  }

  return (
    <>
      {/* Ambient background - Hidden when printing */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden print:hidden">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute -right-40 top-1/3 h-96 w-96 rounded-full bg-emerald-400/5 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-3xl p-5 md:p-8 print:p-0">
        {/* Header Navigation - Hidden when printing */}
        <div className="mb-8 flex items-center justify-between print:hidden">
          <Link
            href="/payments"
            className="inline-flex items-center gap-2 text-sm text-zinc-500 transition hover:text-emerald-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Payments
          </Link>

          {/* Interactive Client Component */}
          <ReceiptActions />
        </div>

        {/* Receipt Card - Adjusted for print compatibility */}
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#0A0D0C] shadow-2xl print:border-none print:shadow-none">
          {/* Top Section - Status & Amount */}
          <div className="flex flex-col items-center justify-center border-b border-white/[0.05] bg-white/[0.01] p-10 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-400 ring-1 ring-emerald-400/20">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            
            <p className="text-sm font-medium uppercase tracking-widest text-zinc-500">
              Payment Successful
            </p>
            <h1 className="mt-2 text-5xl font-bold tracking-tight text-white">
              ₹{Number(payment.amount).toLocaleString("en-IN")}
            </h1>
            <p className="mt-4 text-xs text-zinc-500">
              Transaction ID: {payment.id}
            </p>
          </div>

          {/* Details Grid */}
          <div className="p-8 sm:p-10">
            <div className="grid gap-8 sm:grid-cols-2">
              
              {/* Left Column */}
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-sm font-medium text-zinc-400">
                    <UserRound className="h-4 w-4" />
                    Billed To
                  </div>
                  <div className="mt-3 rounded-2xl border border-white/[0.05] bg-black/20 p-4">
                    <p className="font-semibold text-emerald-400">
                      {payment.member.firstName} {payment.member.lastName || ""}
                    </p>
                    <p className="mt-1 text-sm text-zinc-500">
                      {payment.member.email || "No email provided"}
                    </p>
                    <p className="mt-0.5 text-sm text-zinc-500">
                      {payment.member.phone || "No phone provided"}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-sm font-medium text-zinc-400">
                    <CreditCard className="h-4 w-4" />
                    Payment Method
                  </div>
                  <div className="mt-3 rounded-2xl border border-white/[0.05] bg-black/20 p-4">
                    <p className="font-medium capitalize text-zinc-200">
                      {payment.method.replace("_", " ").toLowerCase()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-sm font-medium text-zinc-400">
                    <Calendar className="h-4 w-4" />
                    Date & Time
                  </div>
                  <div className="mt-3 rounded-2xl border border-white/[0.05] bg-black/20 p-4">
                    <p className="font-medium text-zinc-200">
                      {payment.createdAt.toLocaleDateString("en-IN", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                    <p className="mt-1 text-sm text-zinc-500">
                      {payment.createdAt.toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-sm font-medium text-zinc-400">
                    <CircleDollarSign className="h-4 w-4" />
                    Collected By
                  </div>
                  <div className="mt-3 rounded-2xl border border-white/[0.05] bg-black/20 p-4">
                    <p className="font-medium text-zinc-200">
                      {gymUser.organization.name}
                    </p>
                    <p className="mt-1 text-sm text-zinc-500">
                      {gymUser.name || "Administrator"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Notes Section */}
            {payment.notes && payment.notes.trim() !== "" && (
              <div className="mt-8 border-t border-white/[0.05] pt-8">
                <div className="flex items-center gap-2 text-sm font-medium text-zinc-400">
                  <FileText className="h-4 w-4" />
                  Payment Notes
                </div>
                <div className="mt-3 rounded-2xl border border-white/[0.05] bg-black/20 p-4">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">
                    {payment.notes}
                  </p>
                </div>
              </div>
            )}
            
          </div>
          
          {/* Footer Line */}
          <div className="border-t border-white/[0.05] bg-white/[0.01] px-8 py-4 text-center">
            <p className="text-[11px] text-zinc-600 uppercase tracking-widest">
              Generated by GymOS
            </p>
          </div>
        </div>
      </div>
    </>
  );
}