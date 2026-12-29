const FRONTEND = [
  { title: "Frameworks & libraries", topics: ["React", "Next.js"] },
  { title: "Web fundamentals", topics: ["JavaScript", "TypeScript", "HTML", "CSS"] },
];
const BACKEND = [
  { title: "Server development", topics: ["Node.js", "Express.js", "REST APIs", "Python", "Java"] },
  { title: "Databases & caching", topics: ["SQL", "MongoDB", "PostgreSQL", "Redis"] },
];
const DESIGN = { title: "Architecture & algorithms", topics: ["System Design", "DSA"] };

export const ROLE_TOPICS = {
  Frontend: FRONTEND,
  Backend: [...BACKEND, DESIGN],
  "Full Stack": [...FRONTEND, ...BACKEND, DESIGN],
  "Data Science": [
    { title: "Data analysis", topics: ["Python", "SQL", "Statistics", "Experimentation"] },
    { title: "Models & applications", topics: ["Machine Learning", "AI", "LLM", "NLP", "Generative AI"] },
  ],
  Product: [
    { title: "Product decisions", topics: ["Product Sense", "Prioritization", "Product Metrics", "Experimentation"] },
    { title: "Technical foundations", topics: ["SQL", "System Design"] },
  ],
  HR: [
    { title: "People & culture", topics: ["Behavioral Interviews", "Conflict Resolution", "Recruitment", "Employee Engagement"] },
  ],
  DevOps: [
    { title: "Cloud & infrastructure", topics: ["AWS", "Docker", "Kubernetes"] },
    { title: "Delivery & reliability", topics: ["CI/CD", "Monitoring", "System Design"] },
  ],
  Mobile: [
    { title: "Platforms & frameworks", topics: ["Android", "iOS", "React Native", "Flutter"] },
    { title: "Application design", topics: ["Offline Storage", "REST APIs", "System Design"] },
  ],
};
