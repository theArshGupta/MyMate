export function questionSlug(topic) {
  return topic.toLowerCase().replaceAll(" ", "-").replaceAll(".", "").replaceAll("+", "plus").replaceAll("/", "-");
}

export function questionPath(topic, role) {
  const base = role ? "/interview-questions/" + questionSlug(role) : "/interview-questions";
  return base + "/" + questionSlug(topic);
}

export function questionTopics(roles) {
  return [...new Set(["JavaScript", ...roles])];
}

export function questionCategories(roles) {
  return [
    { title: "AI & machine learning", topics: ["AI", "LLM", "Generative AI", "Machine Learning", "NLP"] },
    { title: "Web development", topics: ["JavaScript", "Next.js", "React", "TypeScript", "HTML", "CSS", "Node.js", "Express.js", "REST APIs"] },
    { title: "Programming languages", topics: ["Python", "Java", "C++"] },
    { title: "Databases", topics: ["SQL", "MongoDB", "PostgreSQL", "Redis"] },
    { title: "Cloud & infrastructure", topics: ["AWS", "Docker", "Kubernetes", "CI/CD", "Monitoring"] },
    { title: "Computer science", topics: ["DSA", "System Design"] },
    { title: "Mobile development", topics: ["Android", "iOS", "React Native", "Flutter", "Offline Storage"] },
    { title: "Product & analytics", topics: ["Product Sense", "Prioritization", "Product Metrics", "Experimentation", "Statistics"] },
    { title: "People & culture", topics: ["Behavioral Interviews", "Conflict Resolution", "Recruitment", "Employee Engagement"] },
    { title: "Interview roles", topics: roles },
  ];
}
