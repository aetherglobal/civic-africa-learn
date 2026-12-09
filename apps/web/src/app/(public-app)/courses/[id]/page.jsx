import CourseDetail from "@/views/CourseDetail";
import { courseImage } from "@/lib/civic";
import { getPublicCourse } from "@/lib/server-api";

export async function generateMetadata({ params }) {
  const course = await getPublicCourse((await params).id);
  if (!course) return { title: "Course — Africa Civic Commons" };
  const title = `${course.title} — Africa Civic Commons`;
  const description = course.summary || course.objective || undefined;
  return {
    title,
    description,
    alternates: { canonical: `/courses/${course.id}` },
    openGraph: { title, description, type: "article", images: [courseImage(course)] },
  };
}

export default CourseDetail;
