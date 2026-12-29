export const INTERVIEW_QUESTIONS = {
  React: [{
    question: "Why does a component render twice?",
    answer: "Check development strict mode, parent updates and changing props. Measure before optimising.",
  }],
  "REST APIs": [{
    question: "How would you prevent duplicate orders?",
    answer: "Describe idempotency keys, database constraints and retries.",
  }, {
    question: "When would you return 201 instead of 200?",
    answer: "Return 201 when the request creates a resource. Include its location so the client can retrieve it.",
  }],
  "System Design": [{
    question: "How would you design a booking app?",
    answer: "Trace a reservation from slot selection to confirmation. Explain concurrent requests.",
  }],
  "Machine Learning": [{
    question: "How do you test a new ranking model?",
    answer: "Define a baseline, ranking metric and online guardrails.",
  }],
  "Product Metrics": [{
    question: "Why did conversion fall?",
    answer: "Segment the funnel by device, source and version before proposing changes.",
  }, {
    question: "How would you measure repeat usage?",
    answer: "Group users by the week they first used the product and measure how many perform the core action again in later weeks.",
  }],
  "Conflict Resolution": [{
    question: "How do you handle a hiring conflict?",
    answer: "Explain how you document the conflict and bring in an independent reviewer.",
  }, {
    question: "How would you resolve a disagreement between teammates?",
    answer: "Hear both perspectives, identify the shared goal and agree on a specific next step. Follow up to check whether it worked.",
  }],
  "CI/CD": [{
    question: "How would you roll back a release?",
    answer: "Identify failure metrics, the last stable version and database compatibility.",
  }, {
    question: "What separates continuous delivery from continuous deployment?",
    answer: "Continuous delivery keeps changes ready to release, often with a manual approval. Continuous deployment automatically releases changes that pass the pipeline.",
  }],
  "Offline Storage": [{
    question: "How would you support offline use?",
    answer: "Discuss caching, queued writes and conflict resolution.",
  }, {
    question: "How would you resolve conflicting offline edits?",
    answer: "Store a version with each edit and compare it with the server version on sync. Merge independent changes and ask the user to resolve incompatible ones.",
  }],
  Statistics: [{
    question: "When is the median more useful than the mean?",
    answer: "For a skewed distribution such as salaries, a few very large values can pull the mean far above a typical observation. The median is less sensitive to these extremes.",
  }],
  Experimentation: [{
    question: "How would you test a new signup flow?",
    answer: "Randomly assign users to the original or new flow. Define completion rate and guardrails before starting, then compare outcomes over the planned test period.",
  }],
  "Product Sense": [{
    question: "How would you improve a mock interview platform for first-time users?",
    answer: "Interview new users about their goals, identify the biggest obstacle before booking and test one change against a clear metric such as completed first sessions.",
  }],
  Prioritization: [{
    question: "How would you choose between two feature requests?",
    answer: "Compare reach, expected impact, confidence and effort. Check dependencies and explain which user outcome justifies the trade-off.",
  }],
  "Behavioral Interviews": [{
    question: "Tell me about a time you missed a deadline.",
    answer: "Describe the original commitment, what changed, how you communicated the risk and what you did differently on your next project.",
  }],
  Recruitment: [{
    question: "How would you make interviews more consistent?",
    answer: "Define job-related competencies, ask comparable questions and have interviewers score evidence independently before discussing the candidate.",
  }],
  "Employee Engagement": [{
    question: "What would you do after a low engagement survey score?",
    answer: "Look for patterns without identifying individuals. Ask teams about the causes, select a concrete change and follow up with a short survey.",
  }],
  Monitoring: [{
    question: "Which signals would you monitor for a booking API?",
    answer: "Track request volume, error rate, latency percentiles and resource saturation. Also measure completed bookings to detect failures that still return successful responses.",
  }],
  Android: [{
    question: "What happens during an Android configuration change?",
    answer: "The system can recreate the activity. Keep screen data in a ViewModel and save the small amount of state needed to restore the interface after process death.",
  }],
  iOS: [{
    question: "How can a closure cause a retain cycle?",
    answer: "If an object stores a closure that strongly captures the same object, neither can be released. Use a weak capture when the closure should not keep its owner alive.",
  }],
  "React Native": [{
    question: "How would you improve a long scrolling list?",
    answer: "Use FlatList to render a window of rows, give items stable keys and profile expensive row renders before adding memoization.",
  }],
  Flutter: [{
    question: "When would you use a StatefulWidget?",
    answer: "Use one when the widget needs local state that changes over its lifetime, such as an expanded panel. Keep that mutable data in the associated State object.",
  }],
};

