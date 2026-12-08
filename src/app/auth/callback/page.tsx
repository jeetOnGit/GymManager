"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { exchangeAuthCode } from "@/app/actions/auth";

export default function AuthCallbackPage() {
    const [error, setError] = useState("");

    useEffect(() => {
        async function handleCallback() {
            const supabase = createClient();

            try {
                const url = new URL(window.location.href);

                /*
                 * ------------------------------------------------
                 * 1. Check if Supabase returned an auth error
                 * ------------------------------------------------
                 */
                const authError = url.searchParams.get("error");
                const errorCode = url.searchParams.get("error_code");
                const errorDescription = url.searchParams.get("error_description");

                if (authError) {
                    throw new Error(
                        errorDescription
                            ? decodeURIComponent(errorDescription.replace(/\+/g, " "))
                            : errorCode || authError
                    );
                }

                /*
                 * ------------------------------------------------
                 * 2. PKCE flow (Server-Side Exchange)
                 * ------------------------------------------------
                 */
                const code = url.searchParams.get("code");

                if (code) {
                    await exchangeAuthCode(code);
                    window.location.replace("/member-portal/setup");
                    return;
                }

                /*
                 * ------------------------------------------------
                 * 3. Legacy / implicit flow
                 * ------------------------------------------------
                 */
                const hash = window.location.hash.substring(1);
                const hashParams = new URLSearchParams(hash);

                const accessToken = hashParams.get("access_token");
                const refreshToken = hashParams.get("refresh_token");

                if (accessToken && refreshToken) {
                    const { data, error } = await supabase.auth.setSession({
                        access_token: accessToken,
                        refresh_token: refreshToken,
                    });

                    if (error) {
                        throw error;
                    }

                    if (!data.session || !data.user) {
                        throw new Error("Unable to establish your session.");
                    }

                    await new Promise((resolve) => setTimeout(resolve, 300));
                    window.location.replace("/member-portal/setup");
                    return;
                }

                /*
                 * ------------------------------------------------
                 * 4. Maybe the browser already has a session
                 * ------------------------------------------------
                 */
                const {
                    data: { session },
                } = await supabase.auth.getSession();

                if (session) {
                    window.location.replace("/member-portal/setup");
                    return;
                }

                throw new Error("This setup link is invalid or has expired.");
            } catch (error) {
                console.error("Auth callback error:", error);
                setError(
                    error instanceof Error
                        ? error.message
                        : "Unable to complete authentication."
                );
            }
        }

        handleCallback();
    }, []);

    if (error) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
                <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
                    <h1 className="text-2xl font-bold text-red-600">
                        Invitation Error
                    </h1>
                    <p className="mt-3 text-sm text-gray-600">{error}</p>
                    <p className="mt-4 text-xs text-gray-400">
                        Please request a new setup link.
                    </p>
                </div>
            </main>
        );
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-50">
            <div className="text-center">
                <h1 className="text-2xl font-bold">Signing you in...</h1>
                <p className="mt-2 text-sm text-gray-500">Please wait.</p>
            </div>
        </main>
    );
}