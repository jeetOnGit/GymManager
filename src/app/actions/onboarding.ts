"use server";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export async function createGymProfile(
  gymName: string,
  name: string
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You must be logged in.");
  }

  // Prevent duplicate GymOS users.
  const existingUser = await prisma.user.findUnique({
    where: {
      id: user.id,
    },
  });

  if (existingUser) {
    return {
      success: true,
      organizationId: existingUser.organizationId,
    };
  }

  const slug =
    gymName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
    "-" +
    Math.random().toString(36).substring(2, 7);

  const organization = await prisma.organization.create({
    data: {
      name: gymName,
      slug,
    },
  });

  const gymUser = await prisma.user.create({
    data: {
      id: user.id,
      organizationId: organization.id,
      name,
      email: user.email!,
      role: "OWNER",
    },
  });

  return {
    success: true,
    organizationId: gymUser.organizationId,
  };
}