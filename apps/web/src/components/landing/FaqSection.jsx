import React from "react";
import Link from "next/link";

const FAQS = [
  {
    q: "Are the courses really free?",
    a: "Yes. Every course, quiz and certificate is free. You only need an account so we can save your progress.",
  },
  {
    q: "How do I earn a certificate?",
    a: "Finish a course's lessons, then pass its final quiz. Your certificate appears in your account straight away.",
  },
  {
    q: "What happens if I don't pass the quiz?",
    a: "Nothing is lost. Review the lessons you found hard and take the quiz again when you're ready.",
  },
  {
    q: "Can someone check that my certificate is real?",
    a: (
      <>
        Yes. Anyone can confirm a certificate on our{" "}
        <Link href="/verify" className="underline underline-offset-4 hover:text-forest">
          verification page
        </Link>
        , so you can share it with employers or your community.
      </>
    ),
  },
  {
    q: "Is a course certificate the same as the Y-PEG Fellowship certificate?",
    a: "No. A course certificate shows you completed one course. The Y-PEG Fellowship certificate is awarded separately by the Africa Center for Governance Studies to selected fellows who meet its requirements, such as plenary attendance and a community output.",
  },
  {
    q: "Which languages are the courses in?",
    a: "You choose your preferred language when you sign up. Lessons are being adapted to local languages and examples country by country.",
  },
  {
    q: "Who writes the courses?",
    a: "Courses are prepared with the Africa Center for Governance Studies, which approves every lesson before it is published. If you'd like to contribute material, use the contact form below.",
  },
];

export default function FaqSection() {
  return (
    <section id="faq" aria-labelledby="faq-heading" className="px-5 md:px-8">
      <div className="mx-auto max-w-3xl">
        <h2 id="faq-heading" className="section-heading text-ink">
          Questions &amp; answers
        </h2>

        <div className="mt-10 border-t border-line-soft md:mt-12">
          {FAQS.map(({ q, a }, i) => (
            <details key={q} open={i === 0} className="faq-item group border-b border-line-soft">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium text-ink transition-colors hover:text-forest md:py-6 md:text-xl [&::-webkit-details-marker]:hidden">
                {q}
                {/* Plus turns into a cross when open. */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-45"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                >
                  <path d="M8 2v12M2 8h12" />
                </svg>
              </summary>
              <p className="max-w-2xl pb-6 text-base leading-7 text-steel md:text-lg md:leading-8">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
