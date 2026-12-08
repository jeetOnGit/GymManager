"use server";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export async function createMembershipPlan(formData: FormData) {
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
  });

  if (!gymUser) {
    throw new Error("Gym account not found.");
  }

  const name = String(formData.get("name") || "").trim();
  const description = String(
    formData.get("description") || ""
  ).trim();

  const durationDays = Number(
    formData.get("durationDays")
  );

  const price = Number(formData.get("price"));

  if (!name) {
    throw new Error("Plan name is required.");
  }

  if (!Number.isFinite(durationDays) || durationDays <= 0) {
    throw new Error("Duration must be greater than 0.");
  }

  if (!Number.isFinite(price) || price < 0) {
    throw new Error("Please enter a valid price.");
  }

  const plan = await prisma.membershipPlan.create({
    data: {
      organizationId: gymUser.organizationId,
      name,
      description: description || null,
      durationDays,
      price,
    },
  });

  return {
    success: true,
    planId: plan.id,
  };
}