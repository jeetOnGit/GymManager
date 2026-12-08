import { redirect, notFound } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

import AssignMembershipForm from "./form";

export default async function AssignMembershipPage({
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

  const [member, plans] = await Promise.all([
    prisma.member.findFirst({
      where: {
        id,
        organizationId: gymUser.organizationId,
      },
    }),

    prisma.membershipPlan.findMany({
      where: {
        organizationId: gymUser.organizationId,
        isActive: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
  ]);

  if (!member) {
    notFound();
  }

  return (
    <AssignMembershipForm
      memberId={member.id}
      memberName={`${member.firstName} ${
        member.lastName || ""
      }`}
      plans={plans.map((plan) => ({
        id: plan.id,
        name: plan.name,
        description: plan.description,
        durationDays: plan.durationDays,
        price: plan.price.toString(),
      }))}
    />
  );
}