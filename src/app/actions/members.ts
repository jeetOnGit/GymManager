"use server";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export async function createMember(formData: FormData) {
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

  const firstName = String(formData.get("firstName") || "").trim();
  const lastName = String(formData.get("lastName") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const gender = String(formData.get("gender") || "").trim();
  const address = String(formData.get("address") || "").trim();
  const emergencyName = String(
    formData.get("emergencyName") || ""
  ).trim();
  const emergencyPhone = String(
    formData.get("emergencyPhone") || ""
  ).trim();
  const goal = String(formData.get("goal") || "").trim();

  if (!firstName) {
    throw new Error("First name is required.");
  }

  const dateOfBirthValue = String(
    formData.get("dateOfBirth") || ""
  );

  const heightValue = String(
    formData.get("height") || ""
  );

  const weightValue = String(
    formData.get("weight") || ""
  );

  const member = await prisma.member.create({
    data: {
      organizationId: gymUser.organizationId,

      firstName,
      lastName: lastName || null,

      email: email || null,
      phone: phone || null,

      dateOfBirth: dateOfBirthValue
        ? new Date(dateOfBirthValue)
        : null,

      gender: gender || null,

      address: address || null,

      emergencyName: emergencyName || null,
      emergencyPhone: emergencyPhone || null,

      height: heightValue
        ? Number(heightValue)
        : null,

      weight: weightValue
        ? Number(weightValue)
        : null,

      goal: goal || null,

      status: "ACTIVE",
    },
  });

  return {
    success: true,
    memberId: member.id,
  };
}