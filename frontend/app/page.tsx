
import Image from "next/image";
import Link from "next/link";

const features = [
  {
    number: "01",
    icon: "👩‍🏫",
    title: "Teacher Management",
    description:
      "Manage teacher information and organize teaching assignments in one convenient place.",
  },
  {
    number: "02",
    icon: "🏫",
    title: "Room Management",
    description:
      "Add and manage classrooms while keeping room assignments organized.",
  },
  {
    number: "03",
    icon: "📅",
    title: "Timetable Scheduling",
    description:
      "Create and organize weekly lesson schedules for different classes.",
  },
  {
    number: "04",
    icon: "✓",
    title: "Conflict Prevention",
    description:
      "Prevent scheduling conflicts by checking teacher and classroom availability.",
  },
];

const steps = [
  {
    number: "01",
    title: "Manage your resources",
    description:
      "Add teachers, classrooms and the information needed to prepare your timetable.",
  },
  {
    number: "02",
    title: "Create your timetable",
    description:
      "Organize lessons by assigning teachers, classrooms, classes and time slots.",
  },
  {
    number: "03",
    title: "View your schedule",
    description:
      "Access an organized weekly timetable and manage lesson arrangements.",
  },
];

function CalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-7 w-7"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="5"
        width="18"
        height="16"
        rx="3"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M16 3V7M8 3V7M3 10H21"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M8 14H8.01M12 14H12.01M16 14H16.01M8 17H8.01M12 17H12.01"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path
        d="M5 12.5L10 17L19 7"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path
        d="M5 12H19M12 5L19 12L12 19"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-white">

      {/* NAVIGATION */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">

          <Link href="/" className="flex items-center gap-2.5">
            <div className="rounded-xl bg-[#0F2747] p-2 text-white shadow-md">
              <CalendarIcon />
            </div>

            <span className="text-base font-extrabold tracking-tight text-[#0F2747] sm:text-xl">
              School Timetable Generator
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-600 lg:flex">
            <Link href="#home" className="transition hover:text-[#20BFAE]">
              Home
            </Link>
            <Link href="#about" className="transition hover:text-[#20BFAE]">
              About
            </Link>
            <Link href="#features" className="transition hover:text-[#20BFAE]">
              Features
            </Link>
            <Link
              href="#how-it-works"
              className="transition hover:text-[#20BFAE]"
            >
              How It Works
            </Link>
            <Link href="#contact" className="transition hover:text-[#20BFAE]">
              Contact
            </Link>
          </nav>

          {/* SEPARATE LOGIN BUTTONS */}
          <div className="flex items-center gap-2">
            <Link
              href="/login?role=admin"
              className="rounded-lg bg-[#0F2747] px-3 py-2.5 text-xs font-semibold text-white shadow-md transition hover:bg-[#20BFAE] sm:px-4 sm:text-sm"
            >
              Admin Login
            </Link>

            <Link
              href="/login?role=teacher"
              className="rounded-lg bg-[#20BFAE] px-3 py-2.5 text-xs font-semibold text-[#0F2747] shadow-md transition hover:bg-teal-300 sm:px-4 sm:text-sm"
            >
              Teacher Login
            </Link>
          </div>

        </div>
      </header>

      {/* HERO SECTION */}
      <section
        id="home"
        className="relative overflow-hidden bg-gradient-to-br from-[#0F2747] via-[#12385A] to-[#0F2747] text-white"
      >
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border-[50px] border-white/5" />
        <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full border-[50px] border-white/5" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">

          {/* HERO TEXT */}
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-teal-100">
              <span className="h-2 w-2 rounded-full bg-[#20BFAE]" />
              Smart and Organized School Scheduling
            </div>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
              Create Better
              <span className="block text-[#20BFAE]">
                School Timetables
              </span>
              in Less Time
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-200 sm:text-lg">
              Organize your school schedules with ease. Manage teachers,
              classrooms and lessons in one place while preventing
              scheduling conflicts.
            </p>

            {/* HERO LOGIN BUTTONS */}
            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/login?role=admin"
                className="inline-flex items-center gap-3 rounded-xl bg-[#20BFAE] px-6 py-4 font-bold text-[#0F2747] shadow-xl transition hover:-translate-y-1 hover:bg-teal-300"
              >
                Login as Admin
                <ArrowIcon />
              </Link>

              <Link
                href="/login?role=teacher"
                className="inline-flex items-center gap-3 rounded-xl border border-white/40 bg-white/10 px-6 py-4 font-bold text-white transition hover:bg-white/20"
              >
                Login as Teacher
                <ArrowIcon />
              </Link>

              <Link
                href="#features"
                className="rounded-xl border border-white/40 px-6 py-4 font-semibold text-white transition hover:bg-white/20"
              >
                Explore Features
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-slate-200">
              <span className="flex items-center gap-2">
                <CheckIcon />
                Easy to manage
              </span>
              <span className="flex items-center gap-2">
                <CheckIcon />
                Organized schedules
              </span>
              <span className="flex items-center gap-2">
                <CheckIcon />
                Conflict prevention
              </span>
            </div>
          </div>

          {/* HERO IMAGE */}
          <div className="relative mx-auto w-full max-w-[590px]">
            <div className="absolute -inset-4 rounded-3xl bg-[#20BFAE]/20 blur-2xl" />

            <div className="relative overflow-hidden rounded-3xl border-4 border-white/20 shadow-2xl">
              <Image
                src="/images/timetable.jpg"
                alt="School timetable management"
                width={900}
                height={600}
                priority
                className="h-[320px] w-full object-cover sm:h-[430px]"
              />
            </div>

            <div className="absolute -bottom-5 -left-3 rounded-xl bg-white p-4 shadow-xl sm:-left-6">
              <p className="text-sm font-bold text-[#0F2747]">
                Organized Scheduling
              </p>
              <p className="text-xs text-slate-500">
                Everything in one place
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="bg-white px-5 py-24 lg:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">

          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#20BFAE]">
              About the System
            </p>

            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#0F2747] sm:text-4xl">
              A simpler way to organize school schedules
            </h2>

            <p className="mt-6 leading-8 text-slate-600">
              School Timetable Generator is a web-based system designed
              to simplify the process of preparing and managing school
              timetables. It brings important scheduling information
              together in one organized platform.
            </p>

            <p className="mt-4 leading-8 text-slate-600">
              The system helps administrators manage teachers,
              classrooms and lesson schedules while checking for
              conflicts in teacher and classroom assignments.
            </p>

            <Link
              href="#features"
              className="mt-7 inline-flex items-center gap-2 font-bold text-[#0F2747] transition hover:text-[#20BFAE]"
            >
              Explore the features
              <ArrowIcon />
            </Link>
          </div>

          {/* STUDENTS IMAGE */}
          <div className="relative">
            <div className="overflow-hidden rounded-3xl shadow-xl">
              <Image
                src="/images/students.jpg"
                alt="Students collaborating in a modern learning environment"
                width={800}
                height={600}
                className="h-[350px] w-full object-cover sm:h-[450px]"
              />
            </div>

            <div className="absolute -bottom-5 left-5 right-5 rounded-2xl bg-white p-5 shadow-xl sm:left-10 sm:right-10">
              <h3 className="font-bold text-[#0F2747]">
                Better School Organization
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Supporting effective teaching and learning.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="bg-slate-50 px-5 py-24 lg:px-8">
        <div className="mx-auto max-w-7xl">

          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#20BFAE]">
              What We Offer
            </p>

            <h2 className="mt-4 text-3xl font-extrabold text-[#0F2747] sm:text-4xl">
              Everything needed for better scheduling
            </h2>

            <p className="mt-5 leading-7 text-slate-600">
              Essential tools to help schools create, organize and
              manage their weekly timetables.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.number}
                className="group rounded-2xl border border-slate-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-[#20BFAE]/50 hover:shadow-xl"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-2xl transition group-hover:bg-[#0F2747] group-hover:text-white">
                    {feature.icon}
                  </div>

                  <span className="text-sm font-bold text-teal-200">
                    {feature.number}
                  </span>
                </div>

                <h3 className="mt-7 text-lg font-bold text-[#0F2747]">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="bg-white px-5 py-24 lg:px-8">
        <div className="mx-auto max-w-7xl">

          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#20BFAE]">
              Simple Process
            </p>

            <h2 className="mt-4 text-3xl font-extrabold text-[#0F2747] sm:text-4xl">
              How the system works
            </h2>

            <p className="mx-auto mt-5 max-w-2xl leading-7 text-slate-600">
              Follow a simple process to prepare and manage your
              school timetable.
            </p>
          </div>

          <div className="mt-16 grid gap-10 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number} className="relative text-center">

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0F2747] text-xl font-extrabold text-white shadow-lg shadow-slate-200">
                  {step.number}
                </div>

                <h3 className="mt-6 text-xl font-bold text-[#0F2747]">
                  {step.title}
                </h3>

                <p className="mx-auto mt-3 max-w-sm leading-7 text-slate-600">
                  {step.description}
                </p>

              </div>
            ))}
          </div>

        </div>
      </section>

      {/* TEACHING AND LEARNING SECTION */}
      <section className="bg-slate-50 px-5 py-24 lg:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">

          {/* CLASSROOM IMAGE */}
          <div className="overflow-hidden rounded-3xl shadow-xl">
            <Image
              src="/images/classroom.jpg"
              alt="Teacher teaching students in a classroom"
              width={900}
              height={600}
              className="h-[320px] w-full object-cover sm:h-[420px]"
            />
          </div>

          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#20BFAE]">
              Teaching and Learning
            </p>

            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#0F2747] sm:text-4xl">
              More time for teaching, less time organizing schedules.
            </h2>

            <p className="mt-6 leading-8 text-slate-600">
              A well-organized school timetable helps teachers and
              administrators coordinate lessons, classrooms and
              teaching responsibilities more effectively.
            </p>

            <p className="mt-4 leading-8 text-slate-600">
              By bringing scheduling activities together, the system
              makes it easier to organize weekly lessons and reduce
              unnecessary scheduling conflicts.
            </p>
          </div>

        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="px-5 py-16 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-r from-[#0F2747] to-[#16466A] px-7 py-16 text-center text-white sm:px-12">

          <h2 className="text-3xl font-extrabold sm:text-4xl">
            Ready to organize your school timetable?
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-7 text-slate-200">
            Start managing teachers, classrooms and lesson schedules
            with School Timetable Generator.
          </p>

          {/* SEPARATE LOGIN OPTIONS */}
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/login?role=admin"
              className="inline-flex items-center rounded-xl bg-[#20BFAE] px-7 py-4 font-bold text-[#0F2747] transition hover:-translate-y-1 hover:bg-teal-300"
            >
              Login as Admin
            </Link>

            <Link
              href="/login?role=teacher"
              className="inline-flex items-center rounded-xl border border-white/50 px-7 py-4 font-bold text-white transition hover:bg-white/10"
            >
              Login as Teacher
            </Link>
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer id="contact" className="bg-[#081B30] px-5 py-12 text-white lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row">

          <div className="max-w-sm">
            <Link href="/" className="flex items-center gap-3">
              <div className="rounded-xl bg-[#20BFAE] p-2 text-[#0F2747]">
                <CalendarIcon />
              </div>

              <span className="text-lg font-bold">
                School Timetable Generator
              </span>
            </Link>

            <p className="mt-5 text-sm leading-7 text-slate-400">
              A simple and organized way to create and manage
              school timetables.
            </p>
          </div>

          <div>
            <h3 className="font-bold">Quick Links</h3>

            <div className="mt-4 flex flex-col gap-3 text-sm text-slate-400">
              <Link href="#home" className="transition hover:text-[#20BFAE]">
                Home
              </Link>
              <Link href="#about" className="transition hover:text-[#20BFAE]">
                About
              </Link>
              <Link href="#features" className="transition hover:text-[#20BFAE]">
                Features
              </Link>
              <Link
                href="#how-it-works"
                className="transition hover:text-[#20BFAE]"
              >
                How It Works
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-bold">Login Portals</h3>

            <div className="mt-4 flex flex-col gap-3 text-sm text-slate-400">
              <Link
                href="/login?role=admin"
                className="transition hover:text-[#20BFAE]"
              >
                Admin Login
              </Link>

              <Link
                href="/login?role=teacher"
                className="transition hover:text-[#20BFAE]"
              >
                Teacher Login
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-bold">Project</h3>

            <p className="mt-4 max-w-xs text-sm leading-7 text-slate-400">
              School Timetable Generator helps organize school
              resources and lesson schedules in one platform.
            </p>
          </div>

        </div>

        <div className="mx-auto mt-10 max-w-7xl border-t border-slate-700 pt-6 text-center text-sm text-slate-500">
          © 2026 School Timetable Generator. All rights reserved.
        </div>
      </footer>

    </main>
  );
}
