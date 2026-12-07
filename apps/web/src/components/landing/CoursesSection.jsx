import React from "react";
import Link from "next/link";
import { ArrowRight, Clock, Languages, Verified } from "@/components/icons";
import { Image } from "@/components/ui/image";

const FEATURED_COURSES = [
  {
    pillar: "critical_minerals",
    category: "Minerals",
    title: "Who Owns Ghana’s Minerals?",
    description: "Mineral rights, licences and the role of the state, in plain language with real cases.",
    image: "/media/community.png",
    duration: "3 hours",
    languages: "English",
    certificate: true,
  },
  {
    pillar: "public_finance",
    category: "Finance",
    title: "Reading the National Budget",
    description: "Learn where money comes from, where it goes and how to spot what is missing.",
    image: "/media/mine.png",
    duration: "4 hours",
    languages: "English, Twi",
    certificate: true,
  },
  {
    pillar: "access_to_information",
    category: "Accountability",
    title: "Asking for Information That Counts",
    description: "Write a Right to Information request and follow up when no one replies.",
    image: "/media/documents.png",
    duration: "2 hours",
    languages: "English, French",
    certificate: false,
  },
];

function FeaturedCourseCard({ course }) {
  return (
    <Link
      href={`/courses?pillar=${course.pillar}`}
      className="group flex h-full flex-col overflow-hidden rounded-[28px] border border-[#E2E8E5] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
    >
      <div className="h-[280px] overflow-hidden md:h-[320px]">
        <Image
          src={course.image}
          alt=""
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col p-7 md:p-8">
        <p className="text-sm font-medium uppercase tracking-[0.16em] text-[#0D3B29]">{course.category}</p>
        <h3 className="mt-4 text-2xl font-semibold leading-tight tracking-tight text-[#111713] md:text-3xl">
          {course.title}
        </h3>
        <p className="mt-5 text-base leading-relaxed text-[#536176] md:text-lg">{course.description}</p>

        <div className="mt-auto pt-10">
          <div className="border-t border-[#E2E8E5] pt-5">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-[#536176]">
              <span className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4" /> {course.duration}
              </span>
              <span className="inline-flex items-center gap-2">
                <Languages className="h-4 w-4" /> {course.languages}
              </span>
            </div>
            <p
              className={`mt-4 inline-flex items-center gap-2 text-sm font-medium ${
                course.certificate ? "text-[#0D3B29]" : "text-[#8994A3]"
              }`}
            >
              {course.certificate && <Verified className="h-4 w-4" />}
              {course.certificate ? "Certificate" : "No certificate"}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function CoursesSection() {
  return (
    <section className="bg-white px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-[#0D3B29]">Courses</p>
            <h2 className="mt-5 text-5xl font-medium leading-none tracking-tight text-[#111713] md:text-7xl">
              Start here
            </h2>
          </div>
          <Link
            href="/courses"
            className="inline-flex min-h-14 items-center justify-center gap-3 rounded-2xl bg-[#CCFF00] px-6 py-4 text-lg font-medium text-[#111713] transition hover:border-[#0D3B29] hover:bg-[#F6F8F7]"
          >
            Browse all 24 courses
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>

        <div className="mt-16 grid items-stretch gap-6 lg:grid-cols-3">
          {FEATURED_COURSES.map((course) => (
            <FeaturedCourseCard key={course.pillar} course={course} />
          ))}
        </div>
      </div>
    </section>
  );
}
