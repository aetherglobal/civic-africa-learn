async function request(path, { method = "GET", body } = {}) {
  const token = await window.Clerk?.session?.getToken();
  const headers = body instanceof FormData ? {} : { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(path, {
    method,
    headers,
    body: body instanceof FormData ? body : body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = data?.message;
    const err = new Error((Array.isArray(msg) ? msg.join(", ") : msg) || res.statusText);
    err.status = res.status;
    throw err;
  }
  return data;
}

const entity = (name) => {
  const base = `/api/entities/${name}`;
  const qs = (q, extra) => new URLSearchParams({ q: JSON.stringify(q || {}), ...extra });
  return {
    filter: (q, { sort, limit } = {}) =>
      request(`${base}?${qs(q, { ...(sort && { sort }), ...(limit && { limit: String(limit) }) })}`),
    count: async (q) => (await request(`${base}?${qs(q, { count: "1" })}`)).count,
    get: (id) => request(`${base}/${id}`),
    create: (data) => request(base, { method: "POST", body: data }),
    bulkCreate: (rows) => request(base, { method: "POST", body: rows }),
    update: (id, data) => request(`${base}/${id}`, { method: "PATCH", body: data }),
    delete: (id) => request(`${base}/${id}`, { method: "DELETE" }),
  };
};

export const api = {
  entities: Object.fromEntries(
    ["Course", "Module", "Lesson", "Quiz", "QuizAttempt", "Enrollment", "Certificate", "CourseRating"].map(
      (n) => [n, entity(n)],
    ),
  ),
  me: () => request("/api/me"),
  updateMe: (data) => request("/api/me", { method: "PATCH", body: data }),
  users: {
    list: () => request("/api/users"),
    setAccess: (id, access_level) => request(`/api/users/${id}`, { method: "PATCH", body: { access_level } }),
  },
  adminCourses: {
    list: () => request("/api/admin/courses"),
    get: (id) => request(`/api/admin/courses/${id}`),
    create: (tree) => request("/api/admin/courses", { method: "POST", body: tree }),
    update: (id, tree) => request(`/api/admin/courses/${id}`, { method: "PUT", body: tree }),
    delete: (id) => request(`/api/admin/courses/${id}`, { method: "DELETE" }),
  },
  rateCourse: (courseId, { rating, review }) =>
    request(`/api/courses/${courseId}/rating`, { method: "POST", body: { rating, review } }),
  myRating: (courseId) => request(`/api/courses/${courseId}/rating`),
  enroll: (courseId) => request(`/api/courses/${courseId}/enroll`, { method: "POST" }),
  completeLesson: (lessonId) => request(`/api/lessons/${lessonId}/complete`, { method: "POST" }),
  startQuiz: (courseId) => request(`/api/courses/${courseId}/quiz/attempts`, { method: "POST" }),
  submitQuiz: (attemptId, answers) =>
    request(`/api/quiz-attempts/${attemptId}/submit`, { method: "POST", body: { answers } }),
  sendContact: (data) => request("/api/contact", { method: "POST", body: data }),
  verifyCertificate: (code) => request(`/api/certificates/verify/${encodeURIComponent(code)}`),
  upload: (file) => {
    const body = new FormData();
    body.append("file", file);
    return request("/api/uploads", { method: "POST", body });
  },
};
