import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';

import { Body, Card, Loading, Screen, Title } from '@/components';
import { api } from '@/lib/api';

export default function Courses() {
  const { data, isPending, error } = useQuery({
    queryKey: ['courses'],
    queryFn: () => api.entities.Course.filter({ status: 'published' }),
  });

  return (
    <Screen>
      <Title>Courses</Title>
      {isPending ? (
        <Loading />
      ) : error ? (
        <Body muted>Could not load courses. {error.message}</Body>
      ) : data.items.length === 0 ? (
        <Body muted>No published courses yet.</Body>
      ) : (
        data.items.map((course) => (
          <Card
            key={course.id}
            onPress={() => router.push({ pathname: '/course/[id]', params: { id: course.id } })}
          >
            <Body style={{ fontWeight: '600' }}>{course.title}</Body>
            {course.summary ? (
              <Body muted numberOfLines={2}>
                {course.summary}
              </Body>
            ) : null}
          </Card>
        ))
      )}
    </Screen>
  );
}
