"use server";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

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

function getTodayStart() {
  const now = new Date();

  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
}

// MARK MEMBER PRESENT
export async function markAttendance(memberId: string) {
  const gymUser = await getGymUser();

  const member = await prisma.member.findFirst({
    where: {
      id: memberId,
      organizationId: gymUser.organizationId,
      status: "ACTIVE",
    },
  });

  if (!member) {
    throw new Error("Active member not found.");
  }

  const date = getTodayStart();

  const existing = await prisma.attendance.findUnique({
    where: {
      organizationId_memberId_date: {
        organizationId: gymUser.organizationId,
        memberId: member.id,
        date,
      },
    },
  });

  if (existing) {
    throw new Error("Attendance already marked for today.");
  }

  const attendance = await prisma.attendance.create({
    data: {
      organizationId: gymUser.organizationId,
      memberId: member.id,
      date,
      checkIn: new Date(),
      status: "PRESENT",
    },
  });

  return {
    success: true,
    attendanceId: attendance.id,
  };
}

// CHECK OUT MEMBER
export async function checkOutMember(memberId: string) {
  const gymUser = await getGymUser();

  const date = getTodayStart();

  const attendance = await prisma.attendance.findUnique({
    where: {
      organizationId_memberId_date: {
        organizationId: gymUser.organizationId,
        memberId,
        date,
      },
    },
  });

  if (!attendance) {
    throw new Error("Today's attendance was not found.");
  }

  if (attendance.status !== "PRESENT") {
    throw new Error("Member is not marked present.");
  }

  if (attendance.checkOut) {
    throw new Error("Member has already checked out.");
  }

  const updated = await prisma.attendance.update({
    where: {
      id: attendance.id,
    },
    data: {
      checkOut: new Date(),
    },
  });

  return {
    success: true,
    attendanceId: updated.id,
  };
}

// MARK MEMBER ABSENT
export async function markAbsent(memberId: string) {
  const gymUser = await getGymUser();

  const member = await prisma.member.findFirst({
    where: {
      id: memberId,
      organizationId: gymUser.organizationId,
      status: "ACTIVE",
    },
  });

  if (!member) {
    throw new Error("Active member not found.");
  }

  const date = getTodayStart();

  const existing = await prisma.attendance.findUnique({
    where: {
      organizationId_memberId_date: {
        organizationId: gymUser.organizationId,
        memberId: member.id,
        date,
      },
    },
  });

  if (existing) {
    throw new Error("Attendance already marked for today.");
  }

  const attendance = await prisma.attendance.create({
    data: {
      organizationId: gymUser.organizationId,
      memberId: member.id,
      date,
      status: "ABSENT",
    },
  });

  return {
    success: true,
    attendanceId: attendance.id,
  };
}