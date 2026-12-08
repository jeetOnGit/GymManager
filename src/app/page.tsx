import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bell,
  Check,
  ChevronDown,
  CreditCard,
  Dumbbell,
  Mail,
  Menu,
  Play,
  ShieldCheck,
  Users,
  CalendarCheck,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Member Management",
    description:
      "Keep every member profile, contact detail, status and membership organized in one place.",
  },
  {
    icon: Dumbbell,
    title: "Memberships",
    description:
      "Create membership plans, assign them to members and track active and expiring memberships.",
  },
  {
    icon: CalendarCheck,
    title: "Attendance",
    description:
      "Track daily check-ins, check-outs and attendance history without spreadsheets.",
  },
  {
    icon: CreditCard,
    title: "Payments",
    description:
      "Record payments, track revenue and keep every member's payment history organized.",
  },
  {
    icon: Dumbbell,
    title: "Trainer Management",
    description:
      "Manage trainers and assign members to the right trainer from a single dashboard.",
  },
  {
    icon: BarChart3,
    title: "Reports & Analytics",
    description:
      "Understand your gym with useful insights about members, revenue and attendance.",
  },
  {
    icon: Bell,
    title: "Smart Notifications",
    description:
      "Keep members informed about memberships, payments and important updates.",
  },
  {
    icon: ShieldCheck,
    title: "Secure & Private",
    description:
      "Your gym's data stays separated and protected with organization-level access control.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create your gym",
    description:
      "Sign up and create your gym profile in just a few minutes.",
  },
  {
    number: "02",
    title: "Add your members",
    description:
      "Import or manually add your members and their information.",
  },
  {
    number: "03",
    title: "Manage everything",
    description:
      "Handle memberships, attendance, payments and trainers from one place.",
  },
  {
    number: "04",
    title: "Grow your gym",
    description:
      "Spend less time on administration and more time growing your business.",
  },
];

const pricing = [
  {
    name: "Starter",
    description: "For small gyms getting started",
    price: "₹0",
    period: "/month",
    features: [
      "Up to 50 members",
      "Member management",
      "Membership management",
      "Attendance tracking",
      "Payment records",
    ],
    button: "Start Free",
    highlighted: false,
  },
  {
    name: "Pro",
    description: "For growing gyms",
    price: "₹999",
    period: "/month",
    features: [
      "Up to 500 members",
      "Everything in Starter",
      "Trainer management",
      "Reports & analytics",
      "Email notifications",
      "Member portal",
    ],
    button: "Start Pro",
    highlighted: true,
  },
  {
    name: "Business",
    description: "For established gyms",
    price: "₹2,499",
    period: "/month",
    features: [
      "Unlimited members",
      "Everything in Pro",
      "Advanced reporting",
      "Priority support",
      "Multiple staff accounts",
      "Advanced permissions",
    ],
    button: "Start Business",
    highlighted: false,
  },
];

const faqs = [
  {
    question: "Can I start for free?",
    answer:
      "Yes. You can start with the free plan and move to a paid plan as your gym grows.",
  },
  {
    question: "Do I need technical knowledge?",
    answer:
      "No. GymPro is designed for gym owners and staff, not developers. You can manage your gym through the dashboard.",
  },
  {
    question: "Can I add my existing members?",
    answer:
      "Yes. You can add existing members to your gym and keep their membership, payment and attendance information organized.",
  },
  {
    question: "Can my trainers use the system?",
    answer:
      "Yes. Trainer and staff access can be managed separately so each person can access the features they need.",
  },
  {
    question: "Will my gym data be secure?",
    answer:
      "Gym data is separated by organization, so one gym cannot access another gym's data.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#05080a] text-white">
      {/* ========================================================= */}
      {/* NAVBAR */}
      {/* ========================================================= */}

      <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#05080a]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-400">
              <Dumbbell className="h-4 w-4 text-black" />
            </div>

            <span className="text-lg font-semibold tracking-tight">
              GymPro
            </span>
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            <a
              href="#features"
              className="text-sm text-white/55 transition hover:text-white"
            >
              Features
            </a>

            <a
              href="#how-it-works"
              className="text-sm text-white/55 transition hover:text-white"
            >
              How It Works
            </a>

            <a
              href="#pricing"
              className="text-sm text-white/55 transition hover:text-white"
            >
              Pricing
            </a>

            <a
              href="#faq"
              className="text-sm text-white/55 transition hover:text-white"
            >
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden text-sm text-white/65 transition hover:text-white sm:block"
            >
              Log in
            </Link>

            <Link
              href="/signup"
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-emerald-400 px-4 text-sm font-semibold text-black transition hover:bg-emerald-300"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>

            <button className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 md:hidden">
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* ========================================================= */}
      {/* HERO */}
      {/* ========================================================= */}

      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-[-200px] h-[700px] w-[1000px] -translate-x-1/2 rounded-full bg-emerald-500/[0.08] blur-[150px]" />

        <div className="mx-auto grid max-w-7xl gap-16 px-6 pb-24 pt-24 lg:grid-cols-2 lg:items-center lg:px-8 lg:pb-32 lg:pt-32">
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-3.5 py-1.5 text-xs text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Built for modern gyms
            </div>

            <h1 className="max-w-3xl text-5xl font-semibold leading-[1.03] tracking-[-0.04em] sm:text-6xl lg:text-[72px]">
              Run your gym.
              <br />
              Grow your business.
              <br />
              <span className="text-emerald-400">
                All in one place.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-8 text-white/50">
              Manage members, memberships, payments, attendance and
              trainers from one simple, powerful dashboard built for
              modern gym owners.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-7 text-sm font-semibold text-black transition hover:bg-emerald-300"
              >
                Start Free
                <ArrowRight className="h-4 w-4" />
              </Link>

              <a
                href="#how-it-works"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/15 px-7 text-sm font-medium transition hover:bg-white/[0.05]"
              >
                <Play className="h-4 w-4" />
                See How It Works
              </a>
            </div>

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3">
              {[
                "No credit card required",
                "Easy setup",
                "Built for gyms",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 text-xs text-white/45"
                >
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          {/* Dashboard mockup */}
          <div className="relative">
            <div className="absolute -inset-10 rounded-full bg-emerald-400/[0.08] blur-[80px]" />

            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0b1114] shadow-2xl shadow-black/60">
              <div className="flex h-11 items-center gap-2 border-b border-white/10 px-4">
                <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/10" />

                <div className="ml-4 h-6 flex-1 rounded-md bg-white/[0.04]" />
              </div>

              <div className="flex">
                <div className="hidden w-40 border-r border-white/10 p-3 sm:block">
                  <div className="mb-6 flex items-center gap-2 px-2">
                    <div className="h-6 w-6 rounded bg-emerald-400" />
                    <span className="text-xs font-semibold">
                      GymPro
                    </span>
                  </div>

                  {[
                    "Dashboard",
                    "Members",
                    "Memberships",
                    "Attendance",
                    "Payments",
                    "Trainers",
                    "Reports",
                    "Settings",
                  ].map((item, index) => (
                    <div
                      key={item}
                      className={`mb-1 rounded-md px-2 py-2 text-[10px] ${
                        index === 0
                          ? "bg-emerald-400/15 text-emerald-300"
                          : "text-white/35"
                      }`}
                    >
                      {item}
                    </div>
                  ))}
                </div>

                <div className="min-w-0 flex-1 p-4 sm:p-5">
                  <div className="mb-5">
                    <p className="text-[10px] text-white/35">
                      Monday, October 2
                    </p>

                    <p className="mt-1 text-base font-semibold">
                      Welcome back, John
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[
                      ["Members", "248"],
                      ["Memberships", "210"],
                      ["Attendance", "42"],
                      ["Revenue", "₹48.3K"],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-lg border border-white/10 bg-white/[0.025] p-3"
                      >
                        <p className="text-[9px] text-white/35">
                          {label}
                        </p>

                        <p className="mt-2 text-sm font-semibold">
                          {value}
                        </p>

                        <p className="mt-1 text-[8px] text-emerald-400">
                          +12.4%
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-white/10 bg-white/[0.025] p-4">
                      <p className="text-[10px] text-white/40">
                        Attendance
                      </p>

                      <div className="mt-5 flex h-28 items-end gap-2">
                        {[35, 55, 42, 72, 58, 80, 64].map(
                          (height, index) => (
                            <div
                              key={index}
                              className="flex-1 rounded-t bg-emerald-400/70"
                              style={{ height: `${height}%` }}
                            />
                          )
                        )}
                      </div>
                    </div>

                    <div className="rounded-lg border border-white/10 bg-white/[0.025] p-4">
                      <p className="text-[10px] text-white/40">
                        Membership Status
                      </p>

                      <div className="mt-5 flex justify-center">
                        <div className="flex h-28 w-28 items-center justify-center rounded-full border-[12px] border-emerald-400/70 border-r-yellow-400/70 border-b-red-400/50">
                          <div className="text-center">
                            <p className="text-lg font-semibold">
                              248
                            </p>

                            <p className="text-[8px] text-white/35">
                              Members
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 h-8 rounded-lg bg-white/[0.03]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* TRUST BAR */}
      {/* ========================================================= */}

      <section className="border-y border-white/[0.08] bg-white/[0.015]">
        <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
          <p className="text-center text-[10px] font-medium uppercase tracking-[0.25em] text-white/30">
            Everything your gym needs
          </p>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {[
              "Members",
              "Memberships",
              "Attendance",
              "Payments",
              "Trainers",
              "Reports",
              "Notifications",
              "Portal",
            ].map((item) => (
              <div
                key={item}
                className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-4 text-center text-xs font-medium text-white/45"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* FEATURES */}
      {/* ========================================================= */}

      <section
        id="features"
        className="mx-auto max-w-7xl px-6 py-28 lg:px-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400">
            Powerful features
          </p>

          <h2 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
            Everything you need to run your gym.
          </h2>

          <p className="mt-5 text-base leading-7 text-white/45">
            Replace scattered spreadsheets, notebooks and disconnected
            tools with one centralized gym management platform.
          </p>
        </div>

        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="group rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 transition duration-300 hover:-translate-y-1 hover:border-emerald-400/20 hover:bg-white/[0.035]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
                  <Icon className="h-5 w-5" />
                </div>

                <h3 className="mt-6 font-semibold">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-white/40">
                  {feature.description}
                </p>

                <div className="mt-5 flex items-center gap-1 text-xs text-emerald-400 opacity-0 transition group-hover:opacity-100">
                  Learn more
                  <ArrowRight className="h-3 w-3" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================= */}
      {/* HOW IT WORKS */}
      {/* ========================================================= */}

      <section
        id="how-it-works"
        className="border-y border-white/[0.08] bg-white/[0.015]"
      >
        <div className="mx-auto max-w-7xl px-6 py-28 lg:px-8">
          <div className="grid gap-16 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400">
                How it works
              </p>

              <h2 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
                Get your gym organized in minutes.
              </h2>

              <p className="mt-5 max-w-lg leading-7 text-white/45">
                You don't need a complicated setup. Create your gym,
                add your members and start managing everything from one
                dashboard.
              </p>

              <Link
                href="/signup"
                className="mt-8 inline-flex h-11 items-center gap-2 rounded-lg bg-emerald-400 px-5 text-sm font-semibold text-black"
              >
                Start Free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="space-y-3">
              {steps.map((step, index) => (
                <div
                  key={step.number}
                  className="flex gap-5 rounded-2xl border border-white/[0.08] bg-[#080d0f] p-6"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-emerald-400/30 text-xs font-semibold text-emerald-400">
                    {step.number}
                  </div>

                  <div>
                    <h3 className="font-semibold">
                      {step.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-white/40">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* DASHBOARD SHOWCASE */}
      {/* ========================================================= */}

      <section className="mx-auto max-w-7xl px-6 py-28 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400">
            Your command center
          </p>

          <h2 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
            See everything at a glance.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/45">
            Know what's happening in your gym without opening five
            different spreadsheets.
          </p>
        </div>

        <div className="relative mt-16">
          <div className="absolute -inset-10 bg-emerald-400/[0.05] blur-[100px]" />

          <div className="relative rounded-3xl border border-white/10 bg-[#0a1012] p-2 shadow-2xl">
            <div className="rounded-2xl border border-white/[0.07] bg-[#0d1417] p-5 sm:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-white/35">
                    Gym overview
                  </p>

                  <h3 className="mt-1 text-xl font-semibold">
                    Your gym at a glance
                  </h3>
                </div>

                <div className="hidden rounded-lg border border-white/10 px-3 py-2 text-xs text-white/40 sm:block">
                  Last 30 days
                </div>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["Total Members", "248", "+12.5%"],
                  ["Active Members", "210", "+8.2%"],
                  ["Today's Attendance", "42", "+16.4%"],
                  ["Total Revenue", "₹4.83L", "+23.1%"],
                ].map(([label, value, growth]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-5"
                  >
                    <p className="text-xs text-white/35">
                      {label}
                    </p>

                    <p className="mt-3 text-2xl font-semibold">
                      {value}
                    </p>

                    <p className="mt-2 text-xs text-emerald-400">
                      {growth} from last month
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-6">
                  <div className="flex justify-between">
                    <div>
                      <p className="text-xs text-white/35">
                        Attendance
                      </p>

                      <p className="mt-1 font-medium">
                        Last 7 days
                      </p>
                    </div>

                    <BarChart3 className="h-4 w-4 text-emerald-400" />
                  </div>

                  <div className="mt-8 flex h-44 items-end gap-3">
                    {[45, 68, 52, 82, 61, 92, 73].map(
                      (height, index) => (
                        <div
                          key={index}
                          className="flex h-full flex-1 items-end"
                        >
                          <div
                            className="w-full rounded-t-md bg-emerald-400/70"
                            style={{ height: `${height}%` }}
                          />
                        </div>
                      )
                    )}
                  </div>

                  <div className="mt-3 flex justify-between text-[10px] text-white/25">
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri</span>
                    <span>Sat</span>
                    <span>Sun</span>
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-6">
                  <p className="text-xs text-white/35">
                    Membership status
                  </p>

                  <div className="mt-7 flex justify-center">
                    <div className="flex h-36 w-36 items-center justify-center rounded-full border-[16px] border-emerald-400/70 border-r-yellow-400/70 border-b-red-400/50">
                      <div className="text-center">
                        <p className="text-2xl font-semibold">
                          248
                        </p>
                        <p className="text-[10px] text-white/35">
                          members
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-white/40">
                        Active
                      </span>
                      <span>210</span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-white/40">
                        Expiring
                      </span>
                      <span>24</span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-white/40">
                        Expired
                      </span>
                      <span>14</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* BENEFITS */}
      {/* ========================================================= */}

      <section className="border-y border-white/[0.08] bg-white/[0.015]">
        <div className="mx-auto grid max-w-7xl gap-16 px-6 py-28 lg:grid-cols-2 lg:items-center lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400">
              Built for gym owners
            </p>

            <h2 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
              Spend less time managing.
              <br />
              More time growing.
            </h2>

            <p className="mt-6 max-w-xl leading-7 text-white/45">
              Gym administration shouldn't take your entire day.
              GymPro brings your members, payments, attendance and
              team together so you can focus on your gym.
            </p>

            <div className="mt-8 space-y-4">
              {[
                "Everything organized in one dashboard",
                "Fast member and payment management",
                "Real-time visibility into your gym",
                "Designed for owners and staff",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 text-sm text-white/65"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400/10">
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  </div>

                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#080d0f] p-8">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-400">
                <Zap className="h-5 w-5" />
              </div>

              <div>
                <p className="font-semibold">
                  Less administration
                </p>

                <p className="mt-1 text-sm text-white/35">
                  More time for your members.
                </p>
              </div>
            </div>

            <div className="mt-8 space-y-3">
              {[
                ["Member management", "Organized"],
                ["Payments", "Up to date"],
                ["Attendance", "Tracked"],
                ["Memberships", "Monitored"],
                ["Trainers", "Managed"],
              ].map(([label, status]) => (
                <div
                  key={label}
                  className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3"
                >
                  <span className="text-sm text-white/55">
                    {label}
                  </span>

                  <span className="text-xs text-emerald-400">
                    {status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* TESTIMONIALS */}
      {/* ========================================================= */}

      <section className="mx-auto max-w-7xl px-6 py-28 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400">
            Gym owners
          </p>

          <h2 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
            Built around the way gyms work.
          </h2>
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {[
            {
              quote:
                "Everything we need is finally in one place. My team spends much less time dealing with spreadsheets.",
              name: "Sarah M.",
              role: "Gym Owner",
            },
            {
              quote:
                "Tracking memberships and payments used to be messy. Now I can see everything from the dashboard.",
              name: "Rahul K.",
              role: "Fitness Studio Owner",
            },
            {
              quote:
                "The biggest difference is how quickly we can find member information when someone walks in.",
              name: "Arjun S.",
              role: "Gym Manager",
            },
          ].map((testimonial) => (
            <div
              key={testimonial.name}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-7"
            >
              <p className="text-sm leading-7 text-white/60">
                “{testimonial.quote}”
              </p>

              <div className="mt-7 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400/10 text-xs font-semibold text-emerald-400">
                  {testimonial.name
                    .split(" ")
                    .map((word) => word[0])
                    .join("")}
                </div>

                <div>
                  <p className="text-sm font-medium">
                    {testimonial.name}
                  </p>

                  <p className="text-xs text-white/35">
                    {testimonial.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================= */}
      {/* PRICING */}
      {/* ========================================================= */}

      <section
        id="pricing"
        className="border-y border-white/[0.08] bg-white/[0.015]"
      >
        <div className="mx-auto max-w-7xl px-6 py-28 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400">
              Pricing
            </p>

            <h2 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
              Simple, transparent pricing.
            </h2>

            <p className="mt-5 text-white/45">
              Start free and upgrade when your gym grows.
            </p>
          </div>

          <div className="mt-14 grid gap-5 lg:grid-cols-3">
            {pricing.map((plan) => (
              <div
                key={plan.name}
                className={`relative rounded-2xl border p-7 ${
                  plan.highlighted
                    ? "border-emerald-400/50 bg-emerald-400/[0.05]"
                    : "border-white/[0.08] bg-white/[0.02]"
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute right-5 top-5 rounded-full bg-emerald-400 px-2.5 py-1 text-[10px] font-semibold text-black">
                    Most Popular
                  </div>
                )}

                <h3 className="font-semibold">{plan.name}</h3>

                <p className="mt-2 text-sm text-white/35">
                  {plan.description}
                </p>

                <div className="mt-7 flex items-end gap-1">
                  <span className="text-4xl font-semibold">
                    {plan.price}
                  </span>

                  <span className="pb-1 text-xs text-white/35">
                    {plan.period}
                  </span>
                </div>

                <div className="my-7 h-px bg-white/[0.08]" />

                <div className="space-y-3">
                  {plan.features.map((feature) => (
                    <div
                      key={feature}
                      className="flex items-center gap-2 text-sm text-white/55"
                    >
                      <Check className="h-4 w-4 text-emerald-400" />
                      {feature}
                    </div>
                  ))}
                </div>

                <Link
                  href="/signup"
                  className={`mt-8 flex h-11 items-center justify-center rounded-lg text-sm font-semibold transition ${
                    plan.highlighted
                      ? "bg-emerald-400 text-black hover:bg-emerald-300"
                      : "border border-white/10 hover:bg-white/[0.05]"
                  }`}
                >
                  {plan.button}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* FAQ */}
      {/* ========================================================= */}

      <section
        id="faq"
        className="mx-auto max-w-4xl px-6 py-28 lg:px-8"
      >
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400">
            FAQ
          </p>

          <h2 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
            Frequently asked questions.
          </h2>
        </div>

        <div className="mt-14 divide-y divide-white/[0.08] rounded-2xl border border-white/[0.08]">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group p-6"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-medium">
                {faq.question}

                <ChevronDown className="h-4 w-4 shrink-0 text-white/35 transition group-open:rotate-180" />
              </summary>

              <p className="mt-4 max-w-3xl text-sm leading-7 text-white/40">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* ========================================================= */}
      {/* FINAL CTA */}
      {/* ========================================================= */}

      <section className="px-6 pb-24 lg:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-emerald-400/20 bg-emerald-400/6 px-6 py-16 text-center sm:px-12">
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-400/10 blur-[100px]" />

          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400">
              Ready to get started?
            </p>

            <h2 className="mx-auto mt-5 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              Your gym deserves better than spreadsheets.
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-white/45">
              Start organizing your gym today with one simple,
              powerful management platform.
            </p>

            <Link
              href="/signup"
              className="mt-8 inline-flex h-12 items-center gap-2 rounded-xl bg-emerald-400 px-7 text-sm font-semibold text-black transition hover:bg-emerald-300"
            >
              Start Managing Your Gym
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* FOOTER */}
      {/* ========================================================= */}

      <footer className="border-t border-white/8">
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <Link href="/" className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-400">
                  <Dumbbell className="h-4 w-4 text-black" />
                </div>

                <span className="font-semibold">GymPro</span>
              </Link>

              <p className="mt-4 max-w-sm text-sm leading-6 text-white/35">
                The simple, powerful gym management platform for
                modern fitness businesses.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium">Product</h3>

              <div className="mt-4 space-y-3 text-sm text-white/35">
                <a href="#features" className="block hover:text-white">
                  Features
                </a>

                <a href="#pricing" className="block hover:text-white">
                  Pricing
                </a>

                <a
                  href="#how-it-works"
                  className="block hover:text-white"
                >
                  How It Works
                </a>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium">Company</h3>

              <div className="mt-4 space-y-3 text-sm text-white/35">
                <a href="#faq" className="block hover:text-white">
                  FAQ
                </a>

                <a
                  href="mailto:hello@gympro.com"
                  className="flex items-center gap-2 hover:text-white"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Contact
                </a>

                <Link
                  href="/login"
                  className="block hover:text-white"
                >
                  Login
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-3 border-t border-white/8 pt-6 text-xs text-white/25 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 GymPro. All rights reserved.</p>

            <p>Built for modern gyms.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}