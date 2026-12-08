"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export async function updateMemberProfile(data: {
  phone?: string;
  address?: string;
  weight?: number | null;
  height?: number | null;
  goal?: string;
  emergencyName?: string;
  emergencyPhone?: string;
  gender?: string;
  dateOfBirth?: Date | null;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You must be logged in.");
  }

  const gymUser = await prisma.user.findUnique({
    where: { id: user.id },
    include: { member: true },
  });

  if (!gymUser || gymUser.role !== "MEMBER" || !gymUser.member) {
    throw new Error("Unauthorized. Only members can update their profile.");
  }

  await prisma.member.update({
    where: {
      id: gymUser.member.id,
    },
    data: {
      phone: data.phone,
      address: data.address,
      weight: data.weight,
      height: data.height,
      goal: data.goal,
      emergencyName: data.emergencyName,
      emergencyPhone: data.emergencyPhone,
      gender: data.gender,
      dateOfBirth: data.dateOfBirth,
    },
  });

  revalidatePath("/member-portal/profile");
  
  return { success: true };
}