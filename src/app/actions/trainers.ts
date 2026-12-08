"use server";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

async function getGymUser() {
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

  return gymUser;
}

// CREATE TRAINER
export async function createTrainer(formData: FormData) {
  const gymUser = await getGymUser();

  const firstName = String(
    formData.get("firstName") || ""
  ).trim();

  const lastName = String(
    formData.get("lastName") || ""
  ).trim();

  const email = String(
    formData.get("email") || ""
  ).trim();

  const phone = String(
    formData.get("phone") || ""
  ).trim();

  const specialization = String(
    formData.get("specialization") || ""
  ).trim();

  const experienceValue = String(
    formData.get("experience") || ""
  ).trim();

  if (!firstName) {
    throw new Error("First name is required.");
  }

  let experience: number | null = null;

  if (experienceValue) {
    experience = Number(experienceValue);

    if (
      !Number.isInteger(experience) ||
      experience < 0
    ) {
      throw new Error(
        "Experience must be a valid number."
      );
    }
  }

  const trainer = await prisma.trainer.create({
    data: {
      organizationId: gymUser.organizationId,
      firstName,
      lastName: lastName || null,
      email: email || null,
      phone: phone || null,
      specialization: specialization || null,
      experience,
    },
  });

  redirect("/trainers");
}

// UPDATE TRAINER
export async function updateTrainer(
  trainerId: string,
  formData: FormData
) {
  const gymUser = await getGymUser();

  const trainer = await prisma.trainer.findFirst({
    where: {
      id: trainerId,
      organizationId: gymUser.organizationId,
    },
  });

  if (!trainer) {
    throw new Error("Trainer not found.");
  }

  const firstName = String(
    formData.get("firstName") || ""
  ).trim();

  const lastName = String(
    formData.get("lastName") || ""
  ).trim();

  const email = String(
    formData.get("email") || ""
  ).trim();

  const phone = String(
    formData.get("phone") || ""
  ).trim();

  const specialization = String(
    formData.get("specialization") || ""
  ).trim();

  const experienceValue = String(
    formData.get("experience") || ""
  ).trim();

  if (!firstName) {
    throw new Error("First name is required.");
  }

  let experience: number | null = null;

  if (experienceValue) {
    experience = Number(experienceValue);

    if (
      !Number.isInteger(experience) ||
      experience < 0
    ) {
      throw new Error(
        "Experience must be a valid number."
      );
    }
  }

  await prisma.trainer.update({
    where: {
      id: trainer.id,
    },
    data: {
      firstName,
      lastName: lastName || null,
      email: email || null,
      phone: phone || null,
      specialization: specialization || null,
      experience,
    },
  });

  return {
    success: true,
  };
}

// DELETE TRAINER
export async function deleteTrainer(trainerId: string) {
  const gymUser = await getGymUser();

  const trainer = await prisma.trainer.findFirst({
    where: {
      id: trainerId,
      organizationId: gymUser.organizationId,
    },
  });

  if (!trainer) {
    throw new Error("Trainer not found.");
  }

  await prisma.member.updateMany({
    where: {
      trainerId: trainer.id,
      organizationId: gymUser.organizationId,
    },
    data: {
      trainerId: null,
    },
  });

  await prisma.trainer.delete({
    where: {
      id: trainer.id,
    },
  });

  revalidatePath("/trainers");

  redirect("/trainers");
}

// ASSIGN TRAINER TO MEMBER
export async function assignTrainer(
  memberId: string,
  trainerId: string
) {
  const gymUser = await getGymUser();

  const member = await prisma.member.findFirst({
    where: {
      id: memberId,
      organizationId: gymUser.organizationId,
    },
  });

  if (!member) {
    throw new Error("Member not found.");
  }

  const trainer = await prisma.trainer.findFirst({
    where: {
      id: trainerId,
      organizationId: gymUser.organizationId,
    },
  });

  if (!trainer) {
    throw new Error("Trainer not found.");
  }

  await prisma.member.update({
    where: {
      id: member.id,
    },
    data: {
      trainerId: trainer.id,
    },
  });

  return {
    success: true,
  };
}

// REMOVE TRAINER FROM MEMBER
export async function removeTrainer(
  memberId: string
) {
  const gymUser = await getGymUser();

  const member = await prisma.member.findFirst({
    where: {
      id: memberId,
      organizationId: gymUser.organizationId,
    },
  });

  if (!member) {
    throw new Error("Member not found.");
  }

  await prisma.member.update({
    where: {
      id: member.id,
    },
    data: {
      trainerId: null,
    },
  });

  return {
    success: true,
  };
}