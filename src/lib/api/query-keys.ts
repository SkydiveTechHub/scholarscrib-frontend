/**
 * Query keys for every cached read. Invalidate through these so a mutation
 * and the queries it stales always agree on the key, e.g.
 * `queryClient.invalidateQueries({ queryKey: queryKeys.user.all })`.
 * Each domain's `all` is a prefix of its narrower keys, so invalidating it
 * refreshes the whole domain.
 */
export const queryKeys = {
  session: {
    all: ["session"] as const,
  },
  curriculum: {
    all: ["curriculum"] as const,
    subject: (subjectSlug: string) =>
      [...queryKeys.curriculum.all, "subject", subjectSlug] as const,
  },
  user: {
    all: ["user"] as const,
    profile: () => [...queryKeys.user.all, "profile"] as const,
  },
  subjects: {
    all: ["subjects"] as const,
  },
  questions: {
    all: ["questions"] as const,
    pastPapers: () => [...queryKeys.questions.all, "past-papers"] as const,
    explanation: (questionId: string) =>
      [...queryKeys.questions.all, "explanation", questionId] as const,
    catalogueSubjects: (exam: string) =>
      [...queryKeys.questions.all, "catalogue", "subjects", exam] as const,
    catalogueSubjectYears: (subject: string, exam: string) =>
      [...queryKeys.questions.all, "catalogue", "years", subject, exam] as const,
  },
  assessments: {
    all: ["assessments"] as const,
    mockExamBoards: () => [...queryKeys.assessments.all, "mock-exam", "boards"] as const,
    pastPaperHistory: (exam: string, subject: string) =>
      [...queryKeys.assessments.all, "past-paper", "history", exam, subject] as const,
    jambHistory: (subjectIds: string) =>
      [...queryKeys.assessments.all, "jamb-cbt", "history", subjectIds] as const,
    mockExamOptions: (examType: string | null = null) =>
      [...queryKeys.assessments.all, "mock-exam", "options", examType ?? "all"] as const,
  },
  flashcards: {
    all: ["flashcards"] as const,
    preview: (lessonId: string) => [...queryKeys.flashcards.all, "preview", lessonId] as const,
  },
  studyPlan: {
    all: ["study-plan"] as const,
  },
  tutor: {
    all: ["tutor"] as const,
    thread: (contextKey: string) =>
      [...queryKeys.tutor.all, "thread", contextKey] as const,
    history: () => [...queryKeys.tutor.all, "history"] as const,
    memories: () => [...queryKeys.tutor.all, "memories"] as const,
  },
  library: {
    all: ["library"] as const,
    subject: (subjectId: string) => [...queryKeys.library.all, subjectId] as const,
  },
  announcements: {
    all: ["announcements"] as const,
  },
  billing: {
    all: ["billing"] as const,
    plans: () => [...queryKeys.billing.all, "plans"] as const,
  },
  notifications: {
    all: ["notifications"] as const,
    unreadCount: () => [...queryKeys.notifications.all, "unread-count"] as const,
    list: () => [...queryKeys.notifications.all, "list"] as const,
  },
  /** Student-facing center membership reads (`/api/centers/*`). */
  centers: {
    all: ["centers"] as const,
    mine: () => [...queryKeys.centers.all, "mine"] as const,
    invitePreview: (code: string) =>
      [...queryKeys.centers.all, "invite", code] as const,
    assigned: () => [...queryKeys.centers.all, "assigned"] as const,
    assignment: (assignmentId: string) =>
      [...queryKeys.centers.all, "assignment", assignmentId] as const,
    recommendations: () =>
      [...queryKeys.centers.all, "recommendations"] as const,
  },
  /** Tutor-facing center console reads (`/center/api/*`). */
  center: {
    all: ["center"] as const,
    session: () => [...queryKeys.center.all, "session"] as const,
    list: () => [...queryKeys.center.all, "list"] as const,
    detail: (centerId: string) =>
      [...queryKeys.center.all, "detail", centerId] as const,
    roster: (centerId: string) =>
      [...queryKeys.center.all, "roster", centerId] as const,
    groups: (centerId: string) =>
      [...queryKeys.center.all, "groups", centerId] as const,
    invites: (centerId: string) =>
      [...queryKeys.center.all, "invites", centerId] as const,
    assignments: (centerId: string) =>
      [...queryKeys.center.all, "assignments", centerId] as const,
    mockExamOptions: (centerId: string, examType: string | null) =>
      [
        ...queryKeys.center.all,
        "mock-exam-options",
        centerId,
        examType ?? "all",
      ] as const,
    assignment: (assignmentId: string) =>
      [...queryKeys.center.all, "assignment", assignmentId] as const,
    assignmentOverview: (assignmentId: string) =>
      [...queryKeys.center.all, "assignment-overview", assignmentId] as const,
    assignmentStudents: (assignmentId: string) =>
      [...queryKeys.center.all, "assignment-students", assignmentId] as const,
    assignmentItems: (assignmentId: string) =>
      [...queryKeys.center.all, "assignment-items", assignmentId] as const,
    studentResults: (centerId: string, studentId: string) =>
      [...queryKeys.center.all, "student-results", centerId, studentId] as const,
    recommendations: (centerId: string) =>
      [...queryKeys.center.all, "recommendations", centerId] as const,
    billing: (centerId: string) =>
      [...queryKeys.center.all, "billing", centerId] as const,
    tokens: (centerId: string) =>
      [...queryKeys.center.all, "tokens", centerId] as const,
    tokenPacks: (centerId: string) =>
      [...queryKeys.center.all, "token-packs", centerId] as const,
    /** Owner wallet (M7) — balance, ledger, and withdraw history. */
    wallet: () => [...queryKeys.center.all, "wallet"] as const,
    facilitators: (centerId: string) =>
      [...queryKeys.center.all, "facilitators", centerId] as const,
    facilitatorInvite: (code: string) =>
      [...queryKeys.center.all, "facilitator-invite", code] as const,
    tutorSession: () => [...queryKeys.center.all, "session"] as const,
  },
  admin: {
    all: ["admin"] as const,
    questions: (params?: Record<string, unknown>) =>
      [...queryKeys.admin.all, "questions", params ?? {}] as const,
    questionUsage: (questionId: string) =>
      [...queryKeys.admin.all, "questions", "usage", questionId] as const,
    /** Under the admin question prefix, so any question write marks it stale. */
    questionCoverage: () => [...queryKeys.admin.all, "questions", "coverage"] as const,
    coverageOverview: () =>
      [...queryKeys.admin.all, "questions", "coverage-questions", "overview"] as const,
    coverageQuestions: (params?: Record<string, string>) =>
      [...queryKeys.admin.all, "questions", "coverage-questions", params ?? {}] as const,
    lessonTopic: (topicId: string) => [...queryKeys.admin.all, "lessons", topicId] as const,
    materials: () => [...queryKeys.admin.all, "materials"] as const,
    students: () => [...queryKeys.admin.all, "students"] as const,
    admins: () => [...queryKeys.admin.all, "admins"] as const,
    subjects: () => [...queryKeys.admin.all, "subjects"] as const,
    curriculums: (subjectId: string) =>
      [...queryKeys.admin.all, "curriculums", subjectId] as const,
    curriculumTopics: (curriculumId: string) =>
      [...queryKeys.admin.all, "curriculum-topics", curriculumId] as const,
    academicTerms: () => [...queryKeys.admin.all, "academic-terms"] as const,
    announcements: () => [...queryKeys.admin.all, "announcements"] as const,
    billingCatalog: () => [...queryKeys.admin.all, "billing-catalog"] as const,
    tutors: (params?: Record<string, unknown>) =>
      [...queryKeys.admin.all, "centers", "tutors", params ?? {}] as const,
    tutor: (userId: string) =>
      [...queryKeys.admin.all, "centers", "tutors", "detail", userId] as const,
    centerReports: (params?: Record<string, unknown>) =>
      [...queryKeys.admin.all, "centers", "reports", params ?? {}] as const,
    centerAccessAudit: (params?: Record<string, unknown>) =>
      [...queryKeys.admin.all, "centers", "audit", params ?? {}] as const,
    centerWithdrawals: (params?: Record<string, unknown>) =>
      [...queryKeys.admin.all, "centers", "withdrawals", params ?? {}] as const,
  },
} as const;
