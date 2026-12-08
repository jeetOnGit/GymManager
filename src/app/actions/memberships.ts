"use server";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { sendMembershipConfirmationEmail } from "@/lib/email";

export async function assignMembership(
  memberId: string,
  planId: string,
  startDateValue: string
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You must be logged in.");
  }

  const gymUser = await prisma.user.findUnique({
    where: { id: user.id },
    include: {
      organization: true,
    },
  });

  if (!gymUser) {
    throw new Error("Gym account not found.");
  }

  const member = await prisma.member.findFirst({
    where: {
      id: memberId,
      organizationId: gymUser.organizationId,
    },
  });

  if (!member) {
    throw new Error("Member not found.");
  }

  const plan = await prisma.membershipPlan.findFirst({
    where: {
      id: planId,
      organizationId: gymUser.organizationId,
      isActive: true,
    },
  });

  if (!plan) {
    throw new Error("Membership plan not found.");
  }

  if (!startDateValue) {
    throw new Error("Start date is required.");
  }

  const startDate = new Date(`${startDateValue}T00:00:00`);

  if (Number.isNaN(startDate.getTime())) {
    throw new Error("Invalid start date.");
  }

  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + plan.durationDays);

  await prisma.membership.updateMany({
    where: {
      memberId: member.id,
      organizationId: gymUser.organizationId,
      status: "ACTIVE",
    },
    data: {
      status: "EXPIRED",
    },
  });

  // 1. Create membership
  const membership = await prisma.membership.create({
    data: {
      organizationId: gymUser.organizationId,
      memberId: member.id,
      planId: plan.id,
      startDate,
      endDate,
      status: "ACTIVE",
    },
  });

  // 2. Send confirmation email if member has an email
  if (member.email) {
    const notification = await prisma.notification.create({
      data: {
        organizationId: gymUser.organizationId,
        memberId: member.id,
        type: "MEMBERSHIP_CONFIRMATION",
        channel: "EMAIL",
        status: "PENDING",
        recipient: member.email,
        subject: `Membership Confirmed - ${gymUser.organization.name}`,
      },
    });

    try {
      await sendMembershipConfirmationEmail({
        to: member.email,
        memberName: `${member.firstName} ${member.lastName || ""}`.trim(),
        gymName: gymUser.organization.name,
        planName: plan.name,
        amount: Number(plan.price),
        startDate,
        endDate,
      });

      await prisma.notification.update({
        where: {
          id: notification.id,
        },
        data: {
          status: "SENT",
          sentAt: new Date(),
        },
      });
    } catch (error) {
      await prisma.notification.update({
        where: {
          id: notification.id,
        },
        data: {
          status: "FAILED",
          error:
            error instanceof Error
              ? error.message
              : "Failed to send membership confirmation email.",
        },
      });

      console.error("Membership confirmation email failed:", error);
    }
  }

  return {
    success: true,
    membershipId: membership.id,
  };
}