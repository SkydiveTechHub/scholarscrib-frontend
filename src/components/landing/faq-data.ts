/**
 * Shared so the rendered accordion and the FAQPage structured data cannot
 * drift. Marking up copy that is not on the page is a rich-result violation.
 */
export const FAQS = [
  {
    question: "Is ScholarsCrib only for exam candidates?",
    answer:
      "No. ScholarsCrib is for SS1, SS2 and SS3 students and for anyone resitting WAEC, NECO or JAMB. Pick your class and term and you get lessons, quizzes, flashcards and a study plan for what your school is teaching now. WAEC, JAMB and NECO practice is there when you need it, including a full JAMB CBT simulation.",
  },
  {
    question: "Does it follow my school’s curriculum?",
    answer:
      "ScholarsCrib follows the Nigerian national curriculum, organised by class and term, so you can study each topic as your school reaches it. Lesson notes are still being completed subject by subject, so some subjects have more coverage than others.",
  },
  {
    question: "What does it cost?",
    answer:
      "New accounts get Standard free for the first month. After that you stay on Free (past questions with answers, class notes, 2 AI tutor requests a day) unless you upgrade. Standard is ₦3,000/month (explanations, study plan, 20 tutor requests). Premium is ₦10,000/month (AI explanations, subject analytics, classroom PDFs, 60 tutor requests). See /pricing for the full list.",
  },
  {
    question: "Can I study offline?",
    answer:
      "Not yet. ScholarsCrib needs an internet connection to load lessons and questions. It runs in your phone's browser, so there is no app to download, and you can add it to your home screen.",
  },
  {
    question: "Is there a parent, teacher or school account?",
    answer:
      "Not yet. ScholarsCrib is for individual students at the moment. Teacher and school portals are planned but not available, and the Contact page is the place to reach us about schools.",
  },
  {
    question: "How is ScholarsCrib different from just reading?",
    answer:
      "Reading tells you what to know; practice shows you what you actually know. ScholarsCrib pairs short lessons with past questions, timed mock exams, flashcards and progress tracking, and it uses your answers to decide what you should study next.",
  },
] as const;
