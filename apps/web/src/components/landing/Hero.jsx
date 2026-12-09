import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { useLearnerSummary, useNextLesson } from "@/hooks/useLearner";

const GREEN = "hsl(var(--mint))";
const DARK = "hsl(var(--pine))";

function Bands({ green, teal, className }) {
  return (
    <div aria-hidden className={className}>
      <div className="absolute inset-0" style={{ background: GREEN, clipPath: green }} />
      <div className="absolute inset-0" style={{ background: DARK, clipPath: teal }} />
    </div>
  );
}

function Doodles() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
      {/* Ballot tick: a loose hand-drawn box with a check, for voting */}
      <svg
        viewBox="0 0 56 56"
        className="absolute left-[36%] top-[14%] w-12 rotate-[-8deg] motion-safe:animate-[doodle-float_7s_ease-in-out_infinite]"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M10 14 C 20 11, 36 10, 46 12 C 47 24, 47 36, 45 46 C 33 47, 20 47, 11 45 C 9 34, 9 24, 10 14 Z"
          style={{ stroke: DARK }}
          strokeWidth="2"
          opacity="0.6"
        />
        <path d="M17 29 L 26 38 L 52 6" className="stroke-marigold" strokeWidth="3.5" />
      </svg>

      {/* Rising sun on the green band */}
      <svg
        viewBox="0 0 80 48"
        className="absolute left-[68%] top-[8%] w-20"
        fill="none"
        stroke="#fff"
        strokeLinecap="round"
      >
        <path d="M18 44 A 22 22 0 0 1 62 44" strokeWidth="2.5" />
        <g strokeWidth="2" opacity="0.85">
          <path d="M40 14 V 4" />
          <path d="M24 20 L 18 12" />
          <path d="M56 20 L 62 12" />
          <path d="M14 32 L 5 28" />
          <path d="M66 32 L 75 28" />
        </g>
      </svg>

      {/* Speech bubble: a citizen's voice */}
      <svg
        viewBox="0 0 64 52"
        className="absolute bottom-[16%] left-[34%] w-14 rotate-[6deg] motion-safe:animate-[doodle-float_8s_ease-in-out_1.5s_infinite]"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M8 8 C 24 5, 44 5, 58 8 C 60 18, 60 26, 57 34 C 46 36, 36 36, 28 36 L 16 46 L 18 36 C 14 35, 10 35, 7 34 C 5 26, 5 16, 8 8 Z"
          style={{ stroke: DARK }}
          strokeWidth="2"
          opacity="0.6"
        />
        <circle cx="22" cy="21" r="3" className="fill-coral" />
        <circle cx="33" cy="21" r="3" className="fill-marigold" />
        <circle cx="44" cy="21" r="3" className="fill-mint" />
      </svg>
    </div>
  );
}

function Pitch() {
  return (
    <>
      <h1 className="text-[2.6rem] font-medium leading-[1.15] tracking-[-0.01em] sm:text-[3.4rem]">
        Learn How Your{" "}
        <span className="relative inline-block">
          Country
          <svg
            aria-hidden
            viewBox="0 0 240 56"
            className="pointer-events-none absolute left-[-2%] top-[80%] w-[106%] overflow-visible"
          >
            <defs>
              <linearGradient id="hero-swirl" x1="0" x2="1">
                <stop offset="0" style={{ stopColor: GREEN, stopOpacity: 0.35 }} />
                <stop offset="0.35" style={{ stopColor: "hsl(var(--fern))" }} />
                <stop offset="1" style={{ stopColor: "hsl(var(--moss))" }} />
              </linearGradient>
            </defs>
            <path
              d="M4 22 C 50 12, 110 8, 160 14 C 196 18, 214 30, 204 42 C 194 54, 168 46, 180 30 C 190 17, 214 12, 236 10"
              pathLength="1"
              fill="none"
              stroke="url(#hero-swirl)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="motion-safe:animate-[swirl-draw_1.1s_cubic-bezier(0.65,0,0.35,1)_0.3s_both]"
              style={{ strokeDasharray: 1 }}
            />
          </svg>
        </span>{" "}
        Really Works
      </h1>
      <p className="mt-9 max-w-xl text-base leading-[1.9] text-mauve sm:text-lg">
        Africa Civic Commons offers free courses on mining, public money and local government. Short lessons
        work on slow connections, with audio where available. Learn at your own pace and earn a verified
        certificate.
      </p>
      <Link
        href="/courses"
        className="mt-10 inline-flex items-center rounded-xs bg-pine px-6 py-3 text-base font-medium text-white transition hover:bg-pine-hover"
      >
        Explore Courses
      </Link>
    </>
  );
}

// Signed-in learners with a course in progress get a resume card instead of the pitch.
function Resume({ enrollment, course, name }) {
  const { data } = useNextLesson(enrollment, course);
  const lesson = data?.lesson;
  const total = data?.total || 0;
  const done = Math.min(enrollment.completed_lesson_ids?.length || 0, total);
  const pct = total ? Math.round((done / total) * 100) : 0;
  const href =
    data && !lesson
      ? `/courses/${course.id}/quiz`
      : `/courses/${course.id}/learn${lesson ? `?lesson=${lesson.id}` : ""}`;

  return (
    <>
      <p className="text-base text-steel">Welcome back{name ? `, ${name.split(" ")[0]}` : ""}</p>
      <h1 className="mt-3 text-[2.6rem] font-medium leading-[1.1] tracking-[-0.01em] sm:text-[3.4rem]">
        Pick up where you left off
      </h1>
      <div className="mt-8 max-w-xl rounded-xs border border-line-soft bg-white p-6 shadow-[0_8px_24px_rgba(16,36,26,0.08)]">
        <p className="text-sm text-steel">Continue course</p>
        <h2 className="mt-2 text-xl font-medium tracking-tight text-ink">{course.title}</h2>
        {lesson && <p className="mt-1 text-base text-steel">Up next: {lesson.title}</p>}
        <div
          role="progressbar"
          aria-label="Lessons completed"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
          className="mt-5 h-1.5 bg-line-soft"
        >
          <div className="h-full bg-leaf transition-[width] duration-500" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-2 flex justify-between text-sm tabular-nums text-steel">
          <span>{pct}% complete</span>
          {total > 0 && (
            <span>
              {done}/{total} lessons
            </span>
          )}
        </div>
        <Link
          href={href}
          className="mt-5 inline-flex items-center rounded-xs bg-pine px-6 py-3 text-base font-medium text-white transition hover:bg-pine-hover"
        >
          {data && !lesson ? "Take the final quiz" : "Resume lesson"}
        </Link>
      </div>
      <Link href="/courses" className="mt-6 inline-block text-base font-medium text-pine hover:underline">
        Explore more courses
      </Link>
    </>
  );
}

export default function Hero() {
  const { isAuthenticated, user } = useAuth();
  const summary = useLearnerSummary();
  const enrollment = isAuthenticated ? summary.next : null;
  const course = enrollment && summary.byId[enrollment.course_id];

  return (
    <section className="relative overflow-hidden bg-white text-pine-ink">
      {/* Desktop: bands run the full height of the hero */}
      <Bands
        className="absolute inset-0 hidden lg:block"
        green="polygon(64% 0, 100% 0, 100% 100%, 38% 100%)"
        teal="polygon(88% 0, 100% 0, 100% 100%, 62.5% 100%)"
      />
      {!course && <Doodles />}

      <div className="relative mx-auto grid max-w-7xl px-5 pt-12 md:px-8 lg:min-h-[32rem] lg:grid-cols-2 lg:pt-0">
        <div className="self-center pb-8 lg:pb-0 lg:pr-10">
          {course ? <Resume enrollment={enrollment} course={course} name={user?.full_name} /> : <Pitch />}
        </div>

        {/* Right: learner */}
        <div className="relative -mx-5 h-[22rem] sm:h-[28rem] md:-mx-8 lg:static lg:mx-0 lg:h-auto">
          {/* Mobile: bands sit behind the photo only */}
          <Bands
            className="absolute inset-0 lg:hidden"
            green="polygon(30% 0, 100% 0, 100% 100%, 0 100%)"
            teal="polygon(78% 0, 100% 0, 100% 100%, 48% 100%)"
          />
          <img
            decoding="async"
            src="/media/hero-woman.webp"
            alt="A young woman in a green blazer, smiling"
            loading="eager"
            width={1000}
            height={1051}
            className="absolute bottom-0 left-1/2 z-10 h-[92%] w-auto -translate-x-1/2 object-cover lg:left-auto lg:right-[2%] lg:h-[85%] lg:translate-x-0"
          />
        </div>
      </div>
    </section>
  );
}
