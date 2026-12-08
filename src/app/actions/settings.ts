"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export async function updateGymName(name: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  const gymUser = await prisma.user.findUnique({
    where: { id: user.id },
  });

  if (!gymUser || gymUser.role === "MEMBER") throw new Error("Unauthorized");

  await prisma.organization.update({
    where: { id: gymUser.organizationId },
    data: { name },
  });

  // Revalidate the layout so the sidebar updates instantly
  revalidatePath("/", "layout");
  return { success: true };
}

export async function updateProfileName(name: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  const gymUser = await prisma.user.findUnique({
    where: { id: user.id },
  });

  if (!gymUser || gymUser.role === "MEMBER") throw new Error("Unauthorized");

  await prisma.user.update({
    where: { id: gymUser.id },
    data: { name },
  });

  revalidatePath("/", "layout");
  return { success: true };
}