"use server";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { sendPaymentReceiptEmail } from "@/lib/email";

export async function createPayment(
  memberId: string,
  membershipId: string | null,
  amountValue: string,
  method: string,
  transactionIdValue: string,
  paidAtValue: string,
  notesValue: string
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You must be logged in.");
  }

  const gymUser = await prisma.user.findUnique({
    where: {
      id: user.id,
    },
    include: {
      organization: true,
    },
  });

  if (!gymUser) {
    throw new Error("Gym account not found.");
  }

  // Verify member belongs to this gym.
  const member = await prisma.member.findFirst({
    where: {
      id: memberId,
      organizationId: gymUser.organizationId,
    },
  });

  if (!member) {
    throw new Error("Member not found.");
  }

  // If a membership was selected, verify it belongs
  // to both this member and this gym.
  if (membershipId) {
    const membership = await prisma.membership.findFirst({
      where: {
        id: membershipId,
        memberId,
        organizationId: gymUser.organizationId,
      },
    });

    if (!membership) {
      throw new Error("Membership not found.");
    }
  }

  const amount = Number(amountValue);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Please enter a valid payment amount.");
  }

  const allowedMethods = [
    "CASH",
    "UPI",
    "BANK_TRANSFER",
    "CARD",
    "OTHER",
  ];

  if (!allowedMethods.includes(method)) {
    throw new Error("Invalid payment method.");
  }

  let paidAt: Date | null = new Date();

  if (paidAtValue) {
    paidAt = new Date(`${paidAtValue}T00:00:00`);

    if (Number.isNaN(paidAt.getTime())) {
      throw new Error("Invalid payment date.");
    }
  }

  // Create payment first.
  const payment = await prisma.payment.create({
    data: {
      organizationId: gymUser.organizationId,
      memberId,
      membershipId: membershipId || null,
      amount,
      status: "PAID",

      method: method as
        | "CASH"
        | "UPI"
        | "BANK_TRANSFER"
        | "CARD"
        | "OTHER",

      transactionId: transactionIdValue.trim() || null,
      notes: notesValue.trim() || null,
      paidAt,
    },
  });

  // Send payment receipt if member has an email.
  if (member.email && paidAt) {
    let planName = "Membership";

    if (membershipId) {
      const membership = await prisma.membership.findFirst({
        where: {
          id: membershipId,
          memberId,
          organizationId: gymUser.organizationId,
        },
        include: {
          plan: true,
        },
      });

      if (membership) {
        planName = membership.plan.name;
      }
    }

    // Create notification record.
    const notification = await prisma.notification.create({
      data: {
        organizationId: gymUser.organizationId,
        memberId: member.id,
        type: "PAYMENT_RECEIPT",
        channel: "EMAIL",
        status: "PENDING",
        recipient: member.email,
        subject: `Payment Receipt - ${gymUser.organization.name}`,
      },
    });

    try {
      await sendPaymentReceiptEmail({
        to: member.email,
        memberName: `${member.firstName} ${
          member.lastName || ""
        }`.trim(),
        gymName: gymUser.organization.name,
        planName,
        amount,
        paymentMethod: method,
        transactionId: transactionIdValue.trim() || null,
        paidAt,
      });

      // Email successfully sent.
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
      // Payment remains successful even if email fails.
      await prisma.notification.update({
        where: {
          id: notification.id,
        },
        data: {
          status: "FAILED",
          error:
            error instanceof Error
              ? error.message
              : "Failed to send payment receipt email.",
        },
      });

      console.error(
        "Payment receipt email failed:",
        error
      );
    }
  }

  return {
    success: true,
    paymentId: payment.id,
  };
}