import { redirect, notFound } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

import RecordPaymentForm from "./form";

export default async function RecordPaymentPage({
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
    },
  });

  if (!member) {
    notFound();
  }

  return (
    <RecordPaymentForm
      memberId={member.id}
      memberName={`${member.firstName} ${
        member.lastName || ""
      }`}
      memberships={member.memberships.map(
        (membership) => ({
          id: membership.id,

          planName: membership.plan.name,

          startDate:
            membership.startDate.toISOString(),

          endDate:
            membership.endDate.toISOString(),

          status: membership.status,
        })
      )}
    />
  );
}