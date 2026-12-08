import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import EditProfileForm from "./edit-profile-form";

export default async function EditMemberProfilePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const member = await prisma.member.findUnique({
    where: {
      userId: user.id,
    },
  });

  if (!member) {
    redirect("/login");
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8 lg:px-10">
      <header className="mb-10">
        <h1 className="text-3xl font-semibold tracking-tight text-white">
          Edit Profile
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Update your contact details, physical stats, and emergency information.
        </p>
      </header>

      <EditProfileForm initialData={member} />
    </main>
  );
}