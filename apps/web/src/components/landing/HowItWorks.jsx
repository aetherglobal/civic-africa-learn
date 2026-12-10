import React from "react";

// Custom line icons, drawn on a 40px grid with a 1.5 stroke to match each other.
const iconProps = {
  viewBox: "0 0 40 40",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: "h-10 w-10",
  "aria-hidden": true,
};

function SignUpIcon() {
  return (
    <svg {...iconProps}>
      <rect x="11" y="4" width="18" height="32" rx="3.5" />
      <path d="M17.5 8h5" />
      <circle cx="20" cy="17" r="3.5" />
      <path d="M14.5 27.5c.9-3 3-4.5 5.5-4.5s4.6 1.5 5.5 4.5" />
      <path d="M31 13h6M34 10v6" />
    </svg>
  );
}

function LearnIcon() {
  return (
    <svg {...iconProps}>
      <rect x="3" y="7" width="22" height="16" rx="2.5" />
      <path d="M12 12.2v5.6l4.8-2.8z" />
      <path d="M7 31h14M7 35h9" />
      <path d="M29 9h8M29 14h8M29 19h5" />
    </svg>
  );
}

function AssessIcon() {
  return (
    <svg {...iconProps}>
      <path d="M14 6h-4a2.5 2.5 0 0 0-2.5 2.5v25A2.5 2.5 0 0 0 10 36h12" />
      <path d="M26 6h4a2.5 2.5 0 0 1 2.5 2.5V20" />
      <rect x="14" y="3.5" width="12" height="5" rx="1.5" />
      <path d="M12.5 16l2 2 3.5-3.5M21 16.5h6" />
      <path d="M12.5 25l2 2 3.5-3.5M21 25.5h4" />
      <path d="M36 29.5a6 6 0 1 1-1.8-4.3" />
      <path d="M36 23.5v3.5h-3.5" />
    </svg>
  );
}

function CertifyIcon() {
  return (
    <svg {...iconProps}>
      <rect x="3" y="6" width="26" height="20" rx="2.5" />
      <path d="M8 12h12M8 16.5h8M8 21h6" />
      <circle cx="30" cy="24" r="6" />
      <path d="M27.5 24l1.8 1.8 3.2-3.3" />
      <path d="M26.5 29l-1.5 7 5-2.5 5 2.5-1.5-7" />
    </svg>
  );
}

function DiscussIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h17A2.5 2.5 0 0 1 26 8.5v10a2.5 2.5 0 0 1-2.5 2.5H13l-5.5 4.5V21h-1A2.5 2.5 0 0 1 4 18.5z" />
      <path d="M9.5 11.5h11M9.5 15.5h7" />
      <path d="M30 14h3.5a2.5 2.5 0 0 1 2.5 2.5v10a2.5 2.5 0 0 1-2.5 2.5h-1v4.5L27 29h-8.5a2.5 2.5 0 0 1-2.5-2.5V25" />
    </svg>
  );
}

const STEPS = [
  {
    Icon: SignUpIcon,
    title: "Join the commons in a minute",
    text: "Create a free account and choose your preferred language.",
  },
  {
    Icon: LearnIcon,
    title: "Learn at your own pace",
    text: "Short lessons with readable notes that work on slow connections, with audio where available. Pick up on any device.",
  },
  {
    Icon: AssessIcon,
    title: "Pass the final quiz",
    text: "Check what you've learned. Not there yet? Review and try again.",
  },
  {
    Icon: CertifyIcon,
    title: "Earn a verifiable certificate",
    text: "Download a certificate with a unique verification code.",
  },
  {
    Icon: DiscussIcon,
    title: "Discuss with your course group",
    text: "A private, moderated discussion for learners enrolled in the same course. Post, reply and report anything that breaks the rules.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how"
      className="mx-3 scroll-mt-4 rounded-xs bg-forest-deep px-5 py-20 text-white md:mx-4 md:px-8 md:py-28"
    >
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-volt">How it works</p>
          <h2 className="section-heading mt-4">
            Designed to teach
            <br />
            at community scale
          </h2>
          <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-white/60">
            A structured path from first sign-up to a certificate you can show — built for phones, patchy
            connections and every literacy level.
          </p>
        </div>

        <ol className="mt-16 grid gap-x-16 gap-y-12 sm:grid-cols-2 md:mt-20">
          {STEPS.map(({ Icon, title, text }, i) => (
            <li key={title}>
              <div className="flex items-start justify-between text-volt">
                <Icon />
                <span className="text-xs tabular-nums text-white/40">0{i + 1}</span>
              </div>
              <h3 className="mt-6 text-xl font-medium tracking-tight md:text-2xl">{title}</h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/60">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
