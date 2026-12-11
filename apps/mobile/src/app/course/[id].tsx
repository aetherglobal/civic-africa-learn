import { useQuery } from '@tanstack/react-query';
import { Stack, useLocalSearchParams } from 'expo-router';

import { Body, Card, ErrorText, Screen, Title } from '@/components';
import { api } from '@/lib/api';
import { Bone, CardsSkeleton, Skeleton } from '@/loading';

export default function CourseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const course = useQuery({ queryKey: ['course', id], queryFn: () => api.entities.Course.get(id) });
  const lessons = useQuery({
    queryKey: ['lessons', id],
    queryFn: () => api.entities.Lesson.filter({ course_id: id }, { sort: 'order', limit: 500 }),
  });

  return (
    <Screen underHeader>
      <Stack.Screen options={{ title: course.data?.title ?? '' }} />
      {course.isPending ? (
        <>
          <Skeleton>
            <Bone width="70%" height={30} />
            <Bone height={16} />
            <Bone width="80%" height={16} />
          </Skeleton>
          <CardsSkeleton />
        </>
      ) : course.error ? (
        <ErrorText>Could not load this course. {course.error.message}</ErrorText>
      ) : (
        <>
          <Title>{course.data.title}</Title>
          {course.data.summary ? <Body muted>{course.data.summary}</Body> : null}
          <Body style={{ fontWeight: '600', marginTop: 8 }}>Lessons</Body>
          {lessons.isPending ? (
            <CardsSkeleton />
          ) : lessons.error ? (
            <ErrorText>{lessons.error.message}</ErrorText>
          ) : lessons.data.items.length === 0 ? (
            <Body muted>No lessons yet.</Body>
          ) : (
            lessons.data.items.map((lesson, i) => (
              <Card key={lesson.id}>
                <Body>
                  {i + 1}. {lesson.title}
                </Body>
                <Body muted>{lesson.duration_minutes} min</Body>
              </Card>
            ))
          )}
        </>
      )}
    </Screen>
  );
}
