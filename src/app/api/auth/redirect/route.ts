import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Not authenticated" },
      { status: 401 }
    );
  }

  const gymUser = await prisma.user.findUnique({
    where: {
      id: user.id,
    },
  });

  // Supabase account exists, but GymOS account does not.
  if (!gymUser) {
    return NextResponse.json({
      redirectTo: "/onboarding",
    });
  }

  // Members have their own portal.
  if (gymUser.role === "MEMBER") {
    return NextResponse.json({
      redirectTo: "/member-portal",
    });
  }

  // OWNER, ADMIN, TRAINER and RECEPTIONIST
  // use the main dashboard.
  return NextResponse.json({
    redirectTo: "/dashboard",
  });
}