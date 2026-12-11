import type { AnswerKey, ApplicationAnswers } from "./application-schema";

export type Question = {
  key: AnswerKey;
  label: string;
  title: string;
  help?: string;
  optional?: boolean;
  type?: string;
  multiline?: boolean;
  autocomplete?: string;
  maxLength?: number;
};

const questions: Question[] = [
  {
    key: "name",
    label: "Full name",
    title: "Let’s start with your name.",
    autocomplete: "name",
    maxLength: 200,
  },
  {
    key: "email",
    label: "Email address",
    title: "Where can we reach you?",
    help: "We’ll use this email for your confirmation and any next steps.",
    type: "email",
    autocomplete: "email",
    maxLength: 254,
  },
  {
    key: "phone",
    label: "Phone number",
    title: "Would you like to share a phone number?",
    optional: true,
    type: "tel",
    autocomplete: "tel",
    maxLength: 30,
  },
  {
    key: "location",
    label: "City and country",
    title: "Where are you based?",
    autocomplete: "off",
    maxLength: 200,
  },
  {
    key: "educationStatus",
    label: "Current status",
    title: "What are you doing currently?",
    type: "select",
  },
  {
    key: "institution",
    label: "College or university",
    title: "Where do you study, or where did you graduate?",
    maxLength: 200,
  },
  {
    key: "qualification",
    label: "Qualification and specialization",
    title: "Tell us about your qualification.",
    help: "For example, B.Tech in Computer Science, a diploma, or your relevant training.",
    maxLength: 200,
  },
  {
    key: "graduationYear",
    label: "Graduation year",
    title: "What is your graduation year?",
    help: "Your completed or expected year.",
    type: "year",
    maxLength: 4,
  },
  {
    key: "skills",
    label: "Relevant skills",
    title: "What skills would you bring?",
    multiline: true,
    maxLength: 2000,
  },
  {
    key: "experience",
    label: "Projects or experience",
    title: "Anything you’ve built or worked on?",
    help: "A class project, personal experiment or previous role all count.",
    optional: true,
    multiline: true,
    maxLength: 3000,
  },
  {
    key: "motivation",
    label: "Why this opportunity",
    title: "What interests you about this opportunity?",
    multiline: true,
    maxLength: 3000,
  },
  {
    key: "startDate",
    label: "Availability to start",
    title: "When could you start?",
    help: "A date or a short answer such as Immediately or After my exams.",
    maxLength: 200,
  },
  {
    key: "hours",
    label: "Hours per week",
    title: "How many hours a week can you commit?",
    help: "Enter a number between 1 and 80.",
    type: "hours",
    maxLength: 2,
  },
  {
    key: "github",
    label: "GitHub profile",
    title: "Do you have a GitHub profile?",
    help: "Share your full profile URL, or choose I don’t have one.",
    optional: true,
    type: "url",
    maxLength: 500,
  },
  {
    key: "linkedin",
    label: "LinkedIn profile",
    title: "Do you have a LinkedIn profile?",
    help: "This is separate from your GitHub and portfolio links.",
    optional: true,
    type: "url",
    maxLength: 500,
  },
  {
    key: "portfolio",
    label: "Portfolio website",
    title: "Do you have a portfolio website?",
    help: "Share your full website URL, or choose I don’t have one.",
    optional: true,
    type: "url",
    maxLength: 500,
  },
];

export function applicationQuestions(
  answers: Pick<ApplicationAnswers, "educationStatus">,
) {
  return questions.filter(
    (q) =>
      answers.educationStatus !== "other" ||
      !["institution", "graduationYear"].includes(q.key),
  );
}
