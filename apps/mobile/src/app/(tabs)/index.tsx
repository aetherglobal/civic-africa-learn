import { useUser } from '@clerk/expo';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';

import { Body, Card, Loading, Screen, Title } from '@/components';
import { api } from '@/lib/api';

export default function Home() {
  const { user } = useUser();
  const enrollments = useQuery({
    queryKey: ['enrollments', 'active'],
    queryFn: () => api.entities.Enrollment.filter({ status: 'active' }, { sort: '-updated_date' }),
  });
  const courses = useQuery({
    queryKey: ['courses'],
    queryFn: () => api.entities.Course.filter({ status: 'published' }),
  });

  const byId = new Map(courses.data?.items.map((course) => [course.id, course]));
  const inProgress = (enrollments.data?.items ?? []).flatMap((e) => {
    const course = byId.get(e.course_id);
    return course ? [{ enrollment: e, course }] : [];
  });

  return (
    <Screen>
      <Title>Hello{user?.firstName ? `, ${user.firstName}` : ''}</Title>
      <Body muted>Pick up where you left off.</Body>
      {enrollments.isPending || courses.isPending ? (
        <Loading />
      ) : enrollments.error || courses.error ? (
        <Body muted>Could not load your courses. {(enrollments.error ?? courses.error)?.message}</Body>
      ) : inProgress.length === 0 ? (
        <Body muted>No courses in progress yet. Browse the Courses tab to start one.</Body>
      ) : (
        inProgress.map(({ enrollment, course }) => (
          <Card
            key={enrollment.id}
            onPress={() => router.push({ pathname: '/course/[id]', params: { id: course.id } })}
          >
            <Body style={{ fontWeight: '600' }}>{course.title}</Body>
            <Body muted>{enrollment.completed_lesson_ids.length} lessons completed</Body>
          </Card>
        ))
      )}
    </Screen>
  );
}
