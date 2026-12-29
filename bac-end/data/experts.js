export const ROLES = [
  "Frontend",
  "Backend",
  "Full Stack",
  "Data Science",
  "Product",
  "HR",
  "DevOps",
  "Mobile",
];
export const COMPANIES = [
  "Google",
  "Microsoft",
  "Amazon",
  "Meta",
  "Uber",
  "Flipkart",
  "Adobe",
  "Netflix",
];
export const EXPERTS = [
  [
    "Manasvi singhal",
    47,
    900,
    [0, 2, 7],
    "React, accessibility and UI architecture",
  ],
  [
    "Vatsal narayan sevak pandey",
    12,
    600,
    [1, 2, 6],
    "APIs, databases and distributed systems",
  ],
  ["Yash Agrawal", 11, 800, [1, 2, 4], "Scalable services and product decisions"],
  ["Sapna chaudhary", 32, 650, [3, 4], "SQL, experiments and product metrics"],
  [
    "Aman Johri",
    53,
    950,
    [1, 6, 7],
    "Reliability, mobile systems and deployment",
  ],
  ["Akansha mishra", 44, 500, [4, 5], "Business cases and behavioural interviews"],
  ["Vikram Das", 59, 750, [0, 2, 7], "JavaScript, design systems and apps"],
  ["Tara Singh", 5, 700, [3, 5], "Team communication and data storytelling"],
];

export const SAMPLES = EXPERTS.map(([name, image, fee, skills, topic], id) => ({
  id,
  name,
  image,
  fee,
  skills,
  topic,
  company: COMPANIES[id],
  years: id + 4,
  alumni: Boolean(id % 2),
  hours: [10, 14, 17, 19],
  sample: true,
}));
