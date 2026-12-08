"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient as createJsClient } from "@supabase/supabase-js";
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

export async function getPortalStatus(userId: string) {
    const admin = createAdminClient();

    const { data, error } =
        await admin.auth.admin.getUserById(userId);

    if (error || !data.user) {
        return "INVITED" as const;
    }

    const setupComplete =
        data.user.user_metadata?.portalSetupComplete === true;

    return setupComplete
        ? ("ACTIVE" as const)
        : ("INVITED" as const);
}

/**
 * First-time invitation.
 *
 * Used only when the member does not have
 * a Supabase Auth account yet.
 */
export async function inviteMemberToPortal(memberId: string) {
    const gymUser = await getGymUser();

    if (
        gymUser.role !== "OWNER" &&
        gymUser.role !== "ADMIN" &&
        gymUser.role !== "RECEPTIONIST"
    ) {
        throw new Error(
            "You do not have permission to invite members."
        );
    }

    const member = await prisma.member.findFirst({
        where: {
            id: memberId,
            organizationId: gymUser.organizationId,
        },
    });

    if (!member) {
        throw new Error("Member not found.");
    }

    if (!member.email) {
        throw new Error(
            "This member does not have an email address."
        );
    }

    if (member.userId) {
        throw new Error(
            "This member already has a portal account."
        );
    }

    const admin = createAdminClient();

    const { data, error } =
        await admin.auth.admin.inviteUserByEmail(
            member.email,
            {
                data: {
                    name: `${member.firstName} ${
                        member.lastName ?? ""
                    }`.trim(),

                    organizationId: gymUser.organizationId,

                    memberId: member.id,

                    // The member has not completed
                    // their portal setup yet.
                    portalSetupComplete: false,
                },

                redirectTo:
                    "http://localhost:3000/auth/callback",
            }
        );

    if (error) {
        throw new Error(error.message);
    }

    if (!data.user) {
        throw new Error(
            "Unable to create member account."
        );
    }

    try {
        await prisma.$transaction([
            prisma.user.create({
                data: {
                    id: data.user.id,

                    organizationId:
                        gymUser.organizationId,

                    name: `${member.firstName} ${
                        member.lastName ?? ""
                    }`.trim(),

                    email: member.email,

                    role: "MEMBER",
                },
            }),

            prisma.member.update({
                where: {
                    id: member.id,
                },

                data: {
                    userId: data.user.id,
                },
            }),
        ]);
    } catch (databaseError) {
        await admin.auth.admin.deleteUser(
            data.user.id
        );

        console.error(databaseError);

        throw new Error(
            "Member account could not be connected. Please try again."
        );
    }

    revalidatePath("/members");
    revalidatePath(`/members/${member.id}`);

    return {
        success: true,
    };
}

export async function sendMemberSetupLink(
    memberId: string
) {
    const gymUser = await getGymUser();

    if (
        gymUser.role !== "OWNER" &&
        gymUser.role !== "ADMIN" &&
        gymUser.role !== "RECEPTIONIST"
    ) {
        throw new Error(
            "You do not have permission to send setup links."
        );
    }

    const member = await prisma.member.findFirst({
        where: {
            id: memberId,
            organizationId: gymUser.organizationId,
        },
    });

    if (!member) {
        throw new Error("Member not found.");
    }

    if (!member.email) {
        throw new Error(
            "This member does not have an email address."
        );
    }

    if (!member.userId) {
        throw new Error(
            "This member does not have a portal account yet. Send an invitation first."
        );
    }

    const admin = createAdminClient();

    const {
        data: authData,
        error: authError,
    } = await admin.auth.admin.getUserById(
        member.userId
    );

    if (authError || !authData.user) {
        throw new Error(
            "Member portal account could not be found."
        );
    }

    const setupComplete =
        authData.user.user_metadata
            ?.portalSetupComplete === true;

    if (setupComplete) {
        throw new Error(
            "This member has already completed portal setup."
        );
    }

    // ==========================================
    // DEVELOPMENT HACK: BYPASS EMAIL RATE LIMITS
    // ==========================================
    const { data, error } = await admin.auth.admin.generateLink({
        type: "recovery",
        email: member.email,
        options: {
            redirectTo: "http://localhost:3000/auth/callback",
        },
    });

    if (error) {
        throw new Error(error.message);
    }

    console.log("\n=======================================================");
    console.log("🔗 DEV SETUP LINK FOR:", member.email);
    console.log(data.properties?.action_link);
    console.log("=======================================================\n");

    revalidatePath("/members");
    revalidatePath(`/members/${member.id}`);

    return {
        success: true,
    };
}

export async function deleteMember(memberId: string) {
    const gymUser = await getGymUser();

    if (
        gymUser.role !== "OWNER" &&
        gymUser.role !== "ADMIN"
    ) {
        throw new Error("You do not have permission to delete members.");
    }

    // 1. Find the member to get their userId
    const member = await prisma.member.findFirst({
        where: {
            id: memberId,
            organizationId: gymUser.organizationId,
        },
    });

    if (!member) {
        throw new Error("Member not found.");
    }

    // 2. Delete from Prisma first (this cascades to attendances, payments, memberships, etc.)
    const prismaOperations: any[] = [
        prisma.member.delete({
            where: { id: member.id },
        }),
    ];

    // If they have a connected app user account, queue it for deletion too
    if (member.userId) {
        prismaOperations.push(
            prisma.user.delete({
                where: { id: member.userId },
            })
        );
    }

    await prisma.$transaction(prismaOperations);

    // 3. Delete from Supabase Auth
    if (member.userId) {
        const admin = createAdminClient();
        const { error: authError } = await admin.auth.admin.deleteUser(member.userId);
        
        if (authError) {
            console.error("Failed to delete Supabase Auth user:", authError);
        }
    }

    revalidatePath("/members");
    
    return { success: true };
}