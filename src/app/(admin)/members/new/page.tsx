"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { createMember } from "@/app/actions/members";

export default function NewMemberPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setError("");

    const formData = new FormData(event.currentTarget);

    try {
      const result = await createMember(formData);

      if (result.success) {
        router.push(`/members/${result.memberId}`);
        router.refresh();
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 md:px-8">

      <div className="mx-auto max-w-4xl">

        {/* HEADER */}
        <div className="mb-8">

          <Link
            href="/members"
            className="text-sm text-slate-500 hover:text-black"
          >
            ← Back to Members
          </Link>

          <h1 className="mt-4 text-3xl font-bold tracking-tight">
            Add Member
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Add a new member to your gym.
          </p>

        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >

          {/* PERSONAL INFORMATION */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">

            <div className="mb-6">
              <h2 className="text-lg font-semibold">
                Personal Information
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Basic information about the member.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">

              <Field
                label="First Name"
                name="firstName"
                required
                placeholder="Rahul"
              />

              <Field
                label="Last Name"
                name="lastName"
                placeholder="Sharma"
              />

              <Field
                label="Email"
                name="email"
                type="email"
                placeholder="rahul@example.com"
              />

              <Field
                label="Phone"
                name="phone"
                type="tel"
                placeholder="+91 98765 43210"
              />

              <Field
                label="Date of Birth"
                name="dateOfBirth"
                type="date"
              />

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Gender
                </label>

                <select
                  name="gender"
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-black"
                >
                  <option value="">
                    Select gender
                  </option>

                  <option value="MALE">
                    Male
                  </option>

                  <option value="FEMALE">
                    Female
                  </option>

                  <option value="OTHER">
                    Other
                  </option>
                </select>
              </div>

              <div className="md:col-span-2">

                <label className="mb-2 block text-sm font-medium">
                  Address
                </label>

                <textarea
                  name="address"
                  rows={3}
                  placeholder="Member address"
                  className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-black"
                />

              </div>

            </div>

          </section>

          {/* EMERGENCY CONTACT */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">

            <div className="mb-6">
              <h2 className="text-lg font-semibold">
                Emergency Contact
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Someone to contact in case of an emergency.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">

              <Field
                label="Contact Name"
                name="emergencyName"
                placeholder="Parent / Guardian"
              />

              <Field
                label="Contact Phone"
                name="emergencyPhone"
                type="tel"
                placeholder="+91 98765 43210"
              />

            </div>

          </section>

          {/* FITNESS */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">

            <div className="mb-6">
              <h2 className="text-lg font-semibold">
                Fitness Information
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Track basic fitness information.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">

              <Field
                label="Height (cm)"
                name="height"
                type="number"
                placeholder="175"
              />

              <Field
                label="Weight (kg)"
                name="weight"
                type="number"
                step="0.1"
                placeholder="72.5"
              />

              <div className="md:col-span-2">

                <label className="mb-2 block text-sm font-medium">
                  Fitness Goal
                </label>

                <select
                  name="goal"
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-black"
                >
                  <option value="">
                    Select goal
                  </option>

                  <option value="WEIGHT_LOSS">
                    Weight Loss
                  </option>

                  <option value="MUSCLE_GAIN">
                    Muscle Gain
                  </option>

                  <option value="GENERAL_FITNESS">
                    General Fitness
                  </option>

                  <option value="STRENGTH">
                    Strength
                  </option>

                  <option value="ENDURANCE">
                    Endurance
                  </option>

                  <option value="OTHER">
                    Other
                  </option>
                </select>

              </div>

            </div>

          </section>

          {/* ERROR */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* ACTIONS */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

            <Link
              href="/members"
              className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-center text-sm font-medium hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-black px-6 py-3 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Creating Member..."
                : "Create Member"}
            </button>

          </div>

        </form>

      </div>

    </main>
  );
}


/* FIELD COMPONENT */

function Field({
  label,
  name,
  type = "text",
  placeholder,
  required = false,
  step,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  step?: string;
}) {
  return (
    <div>

      <label className="mb-2 block text-sm font-medium">
        {label}

        {required && (
          <span className="ml-1 text-red-500">
            *
          </span>
        )}
      </label>

      <input
        name={name}
        type={type}
        required={required}
        step={step}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-black"
      />

    </div>
  );
}