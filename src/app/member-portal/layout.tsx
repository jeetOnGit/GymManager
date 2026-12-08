import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { Dumbbell, LayoutDashboard, User as UserIcon } from "lucide-react";
import LogoutButton from "@/components/logout-button";

export default async function MemberPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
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
    redirect("/onboarding");
  }

  // SECURITY GUARD:
  // If a Gym Owner/Admin tries to view the portal, send them back to the admin dashboard.
  if (gymUser.role !== "MEMBER") {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-[#050807] text-white">
      {/* Top Navigation Bar */}
      <nav className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#050706]/90 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex h-[76px] items-center justify-between">
            
            {/* Logo & Gym Name */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 ring-1 ring-emerald-400/20">
                <Dumbbell className="h-5 w-5 text-emerald-400" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-sm font-semibold tracking-tight text-white">
                  {gymUser.organization.name}
                </h1>
                <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-emerald-400">
                  Member Portal
                </p>
              </div>
            </div>

            {/* Nav Links */}
            <div className="flex items-center gap-2 sm:gap-6">
              <Link
                href="/member-portal"
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-zinc-300 transition hover:bg-white/[0.035] hover:text-white"
              >
                <LayoutDashboard className="h-4 w-4 text-emerald-400" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>

              <Link
                href="/member-portal/profile"
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-zinc-400 transition hover:bg-white/[0.035] hover:text-white"
              >
                <UserIcon className="h-4 w-4" />
                <span className="hidden sm:inline">Profile</span>
              </Link>

              <div className="ml-2 h-6 w-px bg-white/[0.08]" />

              <div className="ml-2">
                <LogoutButton />
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Page Content */}
      <div className="relative">
        {children}
      </div>
    </div>
  );
}