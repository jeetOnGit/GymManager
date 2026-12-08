"use client";

import { useState } from "react";
import {
  Building2,
  Mail,
  ShieldCheck,
  UserRound,
  Bell,
  CreditCard,
  Globe,
  Loader2,
  Save,
  X
} from "lucide-react";
import { updateGymName, updateProfileName } from "@/app/actions/settings";

type SettingsClientProps = {
  gymUser: {
    id: string;
    name: string | null;
    email: string;
    role: string;
    organizationId: string;
    organization: {
      name: string;
    };
  };
};

export default function SettingsClient({ gymUser }: SettingsClientProps) {
  const [activeTab, setActiveTab] = useState("organization");
  
  // Edit States
  const [isEditingOrg, setIsEditingOrg] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form Data
  const [orgName, setOrgName] = useState(gymUser.organization.name);
  const [profileName, setProfileName] = useState(gymUser.name || "");

  const handleSaveOrg = async () => {
    setLoading(true);
    try {
      await updateGymName(orgName);
      setIsEditingOrg(false);
    } catch (error) {
      alert("Failed to update organization name.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      await updateProfileName(profileName);
      setIsEditingProfile(false);
    } catch (error) {
      alert("Failed to update profile name.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-3">
      {/* Left Column: Navigation */}
      <div className="space-y-6 md:col-span-1">
        <div className="rounded-3xl border border-white/10 bg-[#0A0D0C] p-6 shadow-xl">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-400/10 text-2xl font-bold text-emerald-400 ring-1 ring-emerald-400/20">
            {gymUser.organization.name.charAt(0).toUpperCase()}
          </div>
          <div className="mt-4 text-center">
            <h2 className="text-lg font-semibold text-white">
              {gymUser.organization.name}
            </h2>
            <p className="mt-1 text-xs text-zinc-500 uppercase tracking-wider">
              Workspace
            </p>
          </div>
        </div>

        <nav className="flex flex-col gap-2">
          <TabButton 
            active={activeTab === "organization"} 
            onClick={() => setActiveTab("organization")} 
            icon={<Building2 className="h-4 w-4" />} 
            label="Organization" 
          />
          <TabButton 
            active={activeTab === "account"} 
            onClick={() => setActiveTab("account")} 
            icon={<UserRound className="h-4 w-4" />} 
            label="My Account" 
          />
          <TabButton 
            active={activeTab === "notifications"} 
            onClick={() => setActiveTab("notifications")} 
            icon={<Bell className="h-4 w-4" />} 
            label="Notifications" 
          />
          <TabButton 
            active={activeTab === "billing"} 
            onClick={() => setActiveTab("billing")} 
            icon={<CreditCard className="h-4 w-4" />} 
            label="Billing" 
          />
        </nav>
      </div>

      {/* Right Column: Content */}
      <div className="space-y-6 md:col-span-2">
        
        {/* ORGANIZATION TAB */}
        {activeTab === "organization" && (
          <section className="rounded-3xl border border-white/10 bg-[#0A0D0C] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-white/[0.05] pb-5">
              <div>
                <h2 className="text-lg font-semibold text-zinc-200">Gym Profile</h2>
                <p className="mt-1 text-sm text-zinc-500">Your organization's basic information.</p>
              </div>
              {!isEditingOrg ? (
                <button 
                  onClick={() => setIsEditingOrg(true)}
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  Edit
                </button>
              ) : (
                <div className="flex gap-2">
                  <button 
                    onClick={() => setIsEditingOrg(false)}
                    className="rounded-xl border border-white/10 bg-transparent px-3 py-2 text-sm font-medium text-zinc-400 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={handleSaveOrg}
                    disabled={loading}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2 text-sm font-medium text-black transition hover:bg-emerald-300 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Save
                  </button>
                </div>
              )}
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {isEditingOrg ? (
                <div className="col-span-2 sm:col-span-1">
                  <label className="mb-2 block text-xs font-medium text-zinc-400">Gym Name</label>
                  <input 
                    type="text" 
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-400/50"
                  />
                </div>
              ) : (
                <InfoItem label="Gym Name" value={gymUser.organization.name} icon={<Building2 className="h-4 w-4 text-zinc-500" />} />
              )}
              
              <InfoItem label="Workspace ID" value={gymUser.organizationId} icon={<ShieldCheck className="h-4 w-4 text-zinc-500" />} />
              <InfoItem label="Currency" value="INR (₹)" icon={<Globe className="h-4 w-4 text-zinc-500" />} />
              <InfoItem label="Timezone" value="Asia/Kolkata (IST)" icon={<Globe className="h-4 w-4 text-zinc-500" />} />
            </div>
          </section>
        )}

        {/* MY ACCOUNT TAB */}
        {activeTab === "account" && (
          <section className="rounded-3xl border border-white/10 bg-[#0A0D0C] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-white/[0.05] pb-5">
              <div>
                <h2 className="text-lg font-semibold text-zinc-200">My Account</h2>
                <p className="mt-1 text-sm text-zinc-500">Your personal administrative details.</p>
              </div>
              {!isEditingProfile ? (
                <button 
                  onClick={() => setIsEditingProfile(true)}
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  Edit
                </button>
              ) : (
                <div className="flex gap-2">
                  <button 
                    onClick={() => setIsEditingProfile(false)}
                    className="rounded-xl border border-white/10 bg-transparent px-3 py-2 text-sm font-medium text-zinc-400 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={handleSaveProfile}
                    disabled={loading}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2 text-sm font-medium text-black transition hover:bg-emerald-300 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Save
                  </button>
                </div>
              )}
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {isEditingProfile ? (
                <div className="col-span-2 sm:col-span-1">
                  <label className="mb-2 block text-xs font-medium text-zinc-400">Full Name</label>
                  <input 
                    type="text" 
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-400/50"
                  />
                </div>
              ) : (
                <InfoItem label="Full Name" value={gymUser.name || "Admin"} icon={<UserRound className="h-4 w-4 text-zinc-500" />} />
              )}
              
              <InfoItem label="Email Address" value={gymUser.email} icon={<Mail className="h-4 w-4 text-zinc-500" />} />
              <InfoItem label="Role" value={gymUser.role} icon={<ShieldCheck className="h-4 w-4 text-emerald-400" />} accent />
            </div>
          </section>
        )}

        {/* NOTIFICATIONS TAB */}
        {activeTab === "notifications" && (
          <section className="rounded-3xl border border-white/10 bg-[#0A0D0C] p-6 shadow-xl">
            <div className="mb-6 border-b border-white/[0.05] pb-5">
              <h2 className="text-lg font-semibold text-zinc-200">Notifications</h2>
              <p className="mt-1 text-sm text-zinc-500">Manage email and alert preferences.</p>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-white/[0.03] bg-white/[0.01] p-4">
              <div>
                <p className="font-medium text-zinc-200">Email Alerts</p>
                <p className="mt-1 text-xs text-zinc-500">Receive emails for new payments and expired memberships.</p>
              </div>
              <div className="h-6 w-11 rounded-full bg-emerald-400/20 p-1 border border-emerald-400/30">
                <div className="h-4 w-4 rounded-full bg-emerald-400 shadow-sm translate-x-5"></div>
              </div>
            </div>
          </section>
        )}

        {/* BILLING TAB */}
        {activeTab === "billing" && (
          <section className="rounded-3xl border border-white/10 bg-[#0A0D0C] p-6 shadow-xl">
            <div className="mb-6 border-b border-white/[0.05] pb-5">
              <h2 className="text-lg font-semibold text-zinc-200">Billing</h2>
              <p className="mt-1 text-sm text-zinc-500">Manage your GymOS subscription.</p>
            </div>
            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.02] p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-400">
                <CreditCard className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-semibold text-emerald-400">GymOS Free Tier</h3>
              <p className="mt-2 text-sm text-zinc-500">
                You are currently on the lifetime free tier. All features are unlocked.
              </p>
            </div>
          </section>
        )}

      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition ${
        active 
          ? "bg-white/[0.03] text-emerald-400 ring-1 ring-inset ring-emerald-400/20" 
          : "text-zinc-400 hover:bg-white/[0.02] hover:text-zinc-200"
      }`}
    >
      <div className="flex items-center gap-3">
        {icon}
        {label}
      </div>
    </button>
  );
}

function InfoItem({ label, value, icon, accent = false }: { label: string; value: string; icon?: React.ReactNode; accent?: boolean }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-white/[0.03] bg-white/[0.01] p-4">
      {icon && <div className="mt-0.5 shrink-0">{icon}</div>}
      <div className="min-w-0">
        <p className="text-[10px] font-medium uppercase tracking-widest text-zinc-500">{label}</p>
        <p className={`mt-1 truncate text-sm font-medium ${accent ? 'text-emerald-400' : 'text-zinc-200'}`}>{value}</p>
      </div>
    </div>
  );
}