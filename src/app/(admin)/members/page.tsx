import Link from "next/link";
import { redirect } from "next/navigation";
import { getPortalStatus } from "@/app/actions/member-portal";
import DeleteMemberButton from "./delete-member-button";
import SendSetupLinkButton from "./send-setup-link-button";
import InviteMemberButton from "./invite-member-button";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Plus,
  Search,
  Users,
  UserCheck,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export default async function MembersPage() {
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

  const members = await prisma.member.findMany({
    where: {
      organizationId: gymUser.organizationId,
    },
    include: {
      memberships: {
        where: {
          status: "ACTIVE",
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const portalStatuses = await Promise.all(
    members.map(async (member) => ({
      memberId: member.id,
      status: member.userId
        ? await getPortalStatus(member.userId)
        : null,
    }))
  );
  
  const activeMembers = members.filter(
    (member) => member.status === "ACTIVE"
  ).length;

  const inactiveMembers = members.length - activeMembers;
  const today = new Date();

  return (
    <main className="min-h-screen bg-[#050807] text-white">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute -right-40 top-1/3 h-96 w-96 rounded-full bg-emerald-400/5 blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <Link
              href="/dashboard"
              className="mb-5 inline-flex items-center gap-2 text-sm text-zinc-500 transition hover:text-emerald-400"
            >
              <ArrowLeft className="h-4 w-4" />
              Dashboard
            </Link>

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-400">
                <Users className="h-5 w-5" />
              </div>

              <div>
                <h1 className="text-3xl font-semibold tracking-tight">
                  Members
                </h1>

                <p className="mt-1 text-sm text-zinc-500">
                  Manage members of {gymUser.organization.name}.
                </p>
              </div>
            </div>
          </div>

          <Link
            href="/members/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-black transition hover:bg-emerald-300"
          >
            <Plus className="h-4 w-4" />
            Add Member
          </Link>
        </div>

        {/* Stats */}
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <StatCard
            icon={<Users className="h-5 w-5" />}
            label="Total Members"
            value={members.length.toString()}
            description="All registered members"
          />

          <StatCard
            icon={<UserCheck className="h-5 w-5" />}
            label="Active Members"
            value={activeMembers.toString()}
            description="Currently active"
          />

          <StatCard
            icon={<Users className="h-5 w-5" />}
            label="Inactive"
            value={inactiveMembers.toString()}
            description="Inactive or suspended"
          />
        </div>

        {/* Main card */}
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/3 shadow-2xl backdrop-blur-xl">
          {/* Card header */}
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <h2 className="font-semibold">
                All Members
              </h2>

              <p className="mt-1 text-sm text-zinc-500">
                View and manage your gym members.
              </p>
            </div>

            <div className="flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-3 text-sm text-zinc-500">
              <Search className="h-4 w-4" />
              <span>Member directory</span>
            </div>
          </div>

          {members.length === 0 ? (
            <div className="px-6 py-20 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/3 text-emerald-400">
                <Users className="h-7 w-7" />
              </div>

              <h3 className="mt-5 text-lg font-semibold">
                No members yet
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm text-zinc-500">
                Add your first gym member to start managing
                memberships, payments and attendance.
              </p>

              <Link
                href="/members/new"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-emerald-300"
              >
                <Plus className="h-4 w-4" />
                Add First Member
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[212.5px] text-left">
                <thead className="border-b border-white/10 bg-black/20">
                  <tr>
                    <th className="px-6 py-4 text-xs font-medium uppercase tracking-wider text-zinc-500">
                      Member
                    </th>

                    <th className="px-6 py-4 text-xs font-medium uppercase tracking-wider text-zinc-500">
                      Contact
                    </th>

                    <th className="px-6 py-4 text-xs font-medium uppercase tracking-wider text-zinc-500">
                      Status
                    </th>

                    <th className="px-6 py-4 text-xs font-medium uppercase tracking-wider text-zinc-500">
                      Joined
                    </th>

                    <th className="px-6 py-4 text-xs font-medium uppercase tracking-wider text-zinc-500">
                      Portal
                    </th>

                    <th className="px-6 py-4 text-xs font-medium uppercase tracking-wider text-zinc-500">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {members.map((member) => {
                    let isExpiringSoon = false;
                    const activeMembership = member.memberships[0]; 
                    
                    if (activeMembership) {
                      const daysUntilExpiry = Math.ceil((activeMembership.endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                      isExpiringSoon = daysUntilExpiry >= 0 && daysUntilExpiry <= 7;
                    }

                    return (
                      <tr
                        key={member.id}
                        className="transition hover:bg-emerald-400/2"
                      >
                        {/* Member */}
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 font-semibold text-emerald-400">
                              {member.firstName
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <div>
                              <p className="font-medium">
                                {member.firstName}{" "}
                                {member.lastName || ""}
                              </p>

                              <p className="mt-1 text-xs text-zinc-600">
                                ID: {member.id.slice(-8)}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Contact */}
                        <td className="px-6 py-5">
                          <p className="text-sm text-zinc-300">
                            {member.email || "—"}
                          </p>

                          <p className="mt-1 text-xs text-zinc-600">
                            {member.phone || "No phone"}
                          </p>
                        </td>

                        {/* Status */}
                        <td className="px-6 py-5">
                          <div className="flex flex-col items-start gap-2">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${member.status === "ACTIVE"
                                ? "bg-emerald-400/10 text-emerald-400"
                                : member.status === "SUSPENDED"
                                  ? "bg-red-400/10 text-red-400"
                                  : "bg-white/5 text-zinc-500"
                                }`}
                            >
                              {member.status}
                            </span>
                            
                            {isExpiringSoon && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] font-medium text-amber-400">
                                <AlertCircle className="h-3 w-3" />
                                Expiring
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Joined */}
                        <td className="px-6 py-5 text-sm text-zinc-500">
                          {member.joinedAt.toLocaleDateString(
                            "en-IN"
                          )}
                        </td>

                        {/* Portal */}
                        <td className="px-6 py-5">
                          {(() => {
                            const portalStatus = portalStatuses.find(
                              (item) => item.memberId === member.id
                            )?.status;

                            if (portalStatus === "ACTIVE") {
                              return (
                                <span className="inline-flex rounded-full bg-emerald-400/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
                                  Active
                                </span>
                              );
                            }

                            if (portalStatus === "INVITED") {
                              return (
                                <SendSetupLinkButton
                                  memberId={member.id}
                                  memberName={`${member.firstName} ${member.lastName ?? ""}`.trim()}
                                />
                              );
                            }

                            if (member.email) {
                              return (
                                <InviteMemberButton
                                  memberId={member.id}
                                  memberName={`${member.firstName} ${member.lastName ?? ""}`.trim()}
                                />
                              );
                            }

                            return (
                              <span className="text-xs text-zinc-600">
                                Email required
                              </span>
                            );
                          })()}
                        </td>

                        {/* Action */}
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <Link
                              href={`/members/${member.id}`}
                              className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-400 transition hover:text-emerald-400"
                            >
                              View
                              <ArrowRight className="h-4 w-4" />
                            </Link>

                            <div className="h-4 w-px bg-white/10" />

                            <DeleteMemberButton
                              memberId={member.id}
                              memberName={`${member.firstName} ${member.lastName || ""}`.trim()}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function StatCard({
  icon,
  label,
  value,
  description,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  description: string;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/3 p-5 backdrop-blur-xl transition hover:border-emerald-400/20">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
        {icon}
      </div>

      <p className="mt-5 text-xs uppercase tracking-wider text-zinc-500">
        {label}
      </p>

      <p className="mt-1 text-2xl font-semibold">
        {value}
      </p>

      <p className="mt-1 text-xs text-zinc-600">
        {description}
      </p>
    </div>
  );
}