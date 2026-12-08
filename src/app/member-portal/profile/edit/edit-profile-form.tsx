"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateMemberProfile } from "@/app/actions/member-profile";
import { Loader2, Save, X } from "lucide-react";
import Link from "next/link";

type MemberData = {
  phone: string | null;
  address: string | null;
  weight: number | null;
  height: number | null;
  goal: string | null;
  emergencyName: string | null;
  emergencyPhone: string | null;
  gender: string | null;
  dateOfBirth: Date | null;
};

export default function EditProfileForm({
  initialData,
}: {
  initialData: MemberData;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    phone: initialData.phone || "",
    address: initialData.address || "",
    weight: initialData.weight?.toString() || "",
    height: initialData.height?.toString() || "",
    goal: initialData.goal || "",
    emergencyName: initialData.emergencyName || "",
    emergencyPhone: initialData.emergencyPhone || "",
    gender: initialData.gender || "",
    dateOfBirth: initialData.dateOfBirth
      ? initialData.dateOfBirth.toISOString().split("T")[0]
      : "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await updateMemberProfile({
        phone: formData.phone || undefined,
        address: formData.address || undefined,
        weight: formData.weight ? parseFloat(formData.weight) : null,
        height: formData.height ? parseFloat(formData.height) : null,
        goal: formData.goal || undefined,
        emergencyName: formData.emergencyName || undefined,
        emergencyPhone: formData.emergencyPhone || undefined,
        gender: formData.gender || undefined,
        dateOfBirth: formData.dateOfBirth ? new Date(formData.dateOfBirth) : null,
      });

      router.push("/member-portal/profile");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update profile");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="rounded-xl bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {/* Contact Information */}
        <div className="space-y-4 rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
          <h3 className="text-sm font-semibold text-emerald-400">
            Contact Information
          </h3>
          
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-400">Phone</label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-2.5 text-sm text-white outline-none transition focus:border-emerald-400/50"
              placeholder="+91 98765 43210"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-400">Address</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-2.5 text-sm text-white outline-none transition focus:border-emerald-400/50"
              placeholder="123 Fitness Street"
            />
          </div>
        </div>

        {/* Physical Profile */}
        <div className="space-y-4 rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
          <h3 className="text-sm font-semibold text-emerald-400">
            Physical Profile
          </h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-2.5 text-sm text-white outline-none transition focus:border-emerald-400/50"
                placeholder="75.5"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">Height (cm)</label>
              <input
                type="number"
                step="0.1"
                name="height"
                value={formData.height}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-2.5 text-sm text-white outline-none transition focus:border-emerald-400/50"
                placeholder="175"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-400">Fitness Goal</label>
            <select
              name="goal"
              value={formData.goal}
              onChange={handleChange}
              className="w-full rounded-xl border border-white/10 bg-[#0A0D0C] px-4 py-2.5 text-sm text-white outline-none transition focus:border-emerald-400/50"
            >
              <option value="">Select a goal</option>
              <option value="weight_loss">Weight Loss</option>
              <option value="muscle_gain">Muscle Gain</option>
              <option value="endurance">Endurance</option>
              <option value="maintenance">Maintenance</option>
              <option value="flexibility">Flexibility</option>
            </select>
          </div>
        </div>

        {/* Personal Details */}
        <div className="space-y-4 rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
          <h3 className="text-sm font-semibold text-emerald-400">
            Personal Details
          </h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">Date of Birth</label>
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/10 bg-[#0A0D0C] px-4 py-2.5 text-sm text-white outline-none transition focus:border-emerald-400/50"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">Gender</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/10 bg-[#0A0D0C] px-4 py-2.5 text-sm text-white outline-none transition focus:border-emerald-400/50"
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="space-y-4 rounded-3xl border border-red-400/10 bg-red-400/[0.02] p-6 backdrop-blur-xl">
          <h3 className="text-sm font-semibold text-red-400">
            Emergency Contact
          </h3>
          
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-400">Contact Name</label>
            <input
              type="text"
              name="emergencyName"
              value={formData.emergencyName}
              onChange={handleChange}
              className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-2.5 text-sm text-white outline-none transition focus:border-red-400/50"
              placeholder="Jane Doe"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-400">Contact Phone</label>
            <input
              type="text"
              name="emergencyPhone"
              value={formData.emergencyPhone}
              onChange={handleChange}
              className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-2.5 text-sm text-white outline-none transition focus:border-red-400/50"
              placeholder="+91 98765 43210"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 border-t border-white/10 pt-6">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-black transition hover:bg-emerald-300 disabled:opacity-50 sm:flex-none"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save Changes
        </button>
        
        <Link
          href="/member-portal/profile"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-white transition hover:bg-white/10 sm:flex-none"
        >
          <X className="h-4 w-4" />
          Cancel
        </Link>
      </div>
    </form>
  );
}