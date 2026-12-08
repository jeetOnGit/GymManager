import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import AdminSidebar from "@/components/admin-sidebar";

export default async function AdminLayout({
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
    where: { id: user.id },
    include: { organization: true },
  });

  if (!gymUser) {
    redirect("/onboarding");
  }

  // Security guard: Send members away from the admin area
  if (gymUser.role === "MEMBER") {
    redirect("/member-portal");
  }

  return (
    <main className="min-h-screen bg-[#050706] text-white">
      {/* Change this div to flex-col for mobile, flex-row for desktop */}
      <div className="flex min-h-screen flex-col lg:flex-row">
        <AdminSidebar 
          user={{ name: gymUser.name, email: gymUser.email }} 
          organization={{ name: gymUser.organization.name }} 
        />
        
        {/* Main Content Area */}
        <section className="min-w-0 flex-1 flex flex-col">
          {children}
        </section>
      </div>
    </main>
  );
}