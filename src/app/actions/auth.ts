"use server";

import { createClient } from "@/lib/supabase/server";

export async function exchangeAuthCode(code: string) {
    const supabase = await createClient();
    
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    
    if (error) {
        throw new Error(error.message);
    }
    
    return { success: true };
}