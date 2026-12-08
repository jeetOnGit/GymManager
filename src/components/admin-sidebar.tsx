"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  CalendarCheck,
  CircleDollarSign,
  ClipboardList,
  Dumbbell,
  LayoutDashboard,
  MessageSquare,
  Settings,
  ShieldCheck,
  Users,
  WalletCards,
  Utensils,
  Menu,
  X,
} from "lucide-react";
import LogoutButton from "@/components/logout-button";

type AdminSidebarProps = {
  user: {
    name: string;
    email: string;
  };
  organization: {
    name: string;
  };
};

export default function AdminSidebar({ user, organization }: AdminSidebarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // Automatically close the mobile sidebar when a user clicks a link and the route changes
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* MOBILE TOP BAR (Hidden on Desktop) */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/[0.07] bg-[#070A09] px-5 lg:hidden">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-400/10 ring-1 ring-emerald-400/20">
            <Dumbbell className="h-4 w-4 text-emerald-400" />
          </div>
          <span className="font-semibold text-white"><a href="/dashboard">GymOS</a></span>
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white"
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {/* MOBILE OVERLAY */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[250px] flex-col border-r border-white/[0.07] bg-[#070A09] transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/[0.07] px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/10 ring-1 ring-emerald-400/20">
              <Dumbbell className="h-4.5 w-4.5 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-[15px] font-semibold tracking-tight text-white">
                GymOS
              </h1>
              <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-zinc-600">
                Gym Management
              </p>
            </div>
          </div>
          
          {/* Mobile Close Button */}
          <button
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-1 text-zinc-400 transition hover:bg-white/5 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-600">
            Workspace
          </p>
          <div className="space-y-1">
            <SidebarItem href="/dashboard" icon={LayoutDashboard} label="Dashboard" active={isActive("/dashboard")} />
            <SidebarItem href="/members" icon={Users} label="Members" active={isActive("/members")} />
            <SidebarItem href="/trainers" icon={Dumbbell} label="Trainers" active={isActive("/trainers")} />
            {/* <SidebarItem href="/memberships" icon={WalletCards} label="Memberships" active={isActive("/memberships")} /> */}
            <SidebarItem href="/plans" icon={ClipboardList} label="Membership Plans" active={isActive("/plans")} />
            <SidebarItem href="/payments" icon={CircleDollarSign} label="Payments" active={isActive("/payments")} />
          </div>

          <div className="my-6 h-px bg-white/[0.06]" />

          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-600">
            Management
          </p>
          <div className="space-y-1">
            <SidebarItem href="/attendance" icon={CalendarCheck} label="Attendance" active={isActive("/attendance")} />
            {/* <SidebarItem href="/workouts" icon={Activity} label="Workouts" active={isActive("/workouts")} />
            <SidebarItem href="/diet" icon={Utensils} label="Diet Plans" active={isActive("/diet")} />
            <SidebarItem href="/messages" icon={MessageSquare} label="Messages" active={isActive("/messages")} />
            <SidebarItem href="/reports" icon={BarChart3} label="Reports" active={isActive("/reports")} /> */}
          </div>

          <div className="my-6 h-px bg-white/[0.06]" />

          <SidebarItem href="/settings" icon={Settings} label="Settings" active={isActive("/settings")} />

          <div className="mt-1">
            <LogoutButton />
          </div>
        </nav>

        {/* Organization */}
        <div className="border-t border-white/[0.07] p-3 shrink-0">
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-400/10">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-zinc-200">
                  {organization.name}
                </p>
                <p className="mt-0.5 truncate text-[10px] text-zinc-600">
                  {user.email}
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

// ... Keep your SidebarItem component exact same ...
function SidebarItem({ href, icon: Icon, label, active = false }: { href: string; icon: React.ElementType; label: string; active?: boolean }) {
  return (
    <Link
      href={href}
      className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
        active
          ? "bg-emerald-400/10 text-emerald-400 ring-1 ring-inset ring-emerald-400/10"
          : "text-zinc-500 hover:bg-white/[0.035] hover:text-zinc-200"
      }`}
    >
      <Icon
        className={`h-[17px] w-[17px] ${
          active
            ? "text-emerald-400"
            : "text-zinc-600 transition group-hover:text-zinc-400"
        }`}
      />
      <span>{label}</span>
      {active && (
        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-400" />
      )}
    </Link>
  );
}