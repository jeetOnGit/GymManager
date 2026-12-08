"use client";

import { FormEvent, useState } from "react";
import { createGymProfile } from "@/app/actions/onboarding";
import { useRouter } from "next/navigation";

export default function OnboardingPage() {
  const router = useRouter();

  const [gymName, setGymName] = useState("");
  const [name, setName] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      await createGymProfile(gymName, name);

      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );

      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 ">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm text-black">
        <h1 className="text-3xl font-bold ">
          Set up your gym
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Just a couple of details and you're ready to go.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-5"
        >
          <div>
            <label className="mb-2 block text-sm font-medium">
              Gym Name
            </label>

            <input
              required
              value={gymName}
              onChange={(e) => setGymName(e.target.value)}
              placeholder="Iron Fitness"
              className="w-full rounded-lg border px-4 py-3 outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Your Name
            </label>

            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jeet Das"
              className="w-full rounded-lg border px-4 py-3 outline-none"
            />
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-black px-4 py-3 font-medium text-white disabled:opacity-50"
          >
            {loading ? "Setting up..." : "Create My Gym"}
          </button>
        </form>
      </div>
    </main>
  );
}