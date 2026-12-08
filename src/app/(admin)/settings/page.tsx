import { redirect } from "next/navigation";
import { Settings as SettingsIcon } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import SettingsClient from "./settings-client";

export default async function SettingsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const gymUser = await prisma.user.findUnique({
    where: { id: user.id },
    include: {
      organization: true,
    },
  });

  if (!gymUser || gymUser.role === "MEMBER") {
    redirect("/login");
  }

  return (
    <>
      {/* Ambient background localized to the content area */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute -right-40 top-1/3 h-96 w-96 rounded-full bg-emerald-400/5 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-5xl p-5 md:p-8">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-400">
                <SettingsIcon className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-3xl font-semibold tracking-tight text-white">
                  Settings
                </h1>
                <p className="mt-1 text-sm text-zinc-500">
                  Manage your gym workspace and account preferences.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Client Component */}
        <SettingsClient gymUser={gymUser} />
      </div>
    </>
  );
}