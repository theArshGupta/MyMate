// Each pair is a question and its answer.
export const TECH_QUESTIONS = {
  "Next.js": [
    ["When would you use a Client Component?", "Use one for state, event handlers or browser APIs. Keep data access on the server and pass the interactive component only the serializable values it needs."],
    ["What is the difference between static and request-time rendering?", "A static page can be generated ahead of a visit and reused. Request-time rendering builds the response for an incoming request, which is useful when the content depends on the signed-in user."],
    ["What can cause a hydration mismatch?", "The HTML produced on the server differs from the first client render. A clock, random value or browser-only setting can cause this. Start with identical data, then update browser-specific values after mounting."],
    ["How would you keep a slow recommendations panel from blocking a product page?", "Render the product first. Wrap the slow panel in a Suspense boundary with a placeholder, then stream in the recommendations when they are ready."],
  ],
  AI: [
    ["How do AI, machine learning and deep learning relate?", "AI includes systems that solve tasks such as planning or perception. Machine learning is a subset that learns from data. Deep learning uses neural networks with multiple layers."],
    ["When would a rule-based system be preferable to a learned model?", "Use rules for explicit, stable conditions such as checking required form fields. A model is more useful when the decision depends on complex patterns and representative training data exists."],
    ["How would you evaluate a support chatbot?", "Build a test set of common and difficult requests. Check correctness, whether claims are supported, escalation decisions, latency and cost. Review failures by topic rather than relying only on an average score."],
    ["Why might an AI system perform worse after launch?", "Inputs or user behavior may change, or production preprocessing may differ from training. Compare distributions and error rates across time and user groups, then test the suspected cause."],
  ],
  LLM: [
    ["What does a language model predict?", "An autoregressive language model predicts a distribution over the next token given earlier tokens. Repeatedly selecting a token and adding it to the context produces a response."],
    ["What is a context window?", "It is the token budget the model can process together. Instructions, conversation history and retrieved passages consume that budget, so reserve room for the response."],
    ["How does retrieval-augmented generation differ from fine-tuning?", "Retrieval supplies relevant documents at request time without changing model weights. Fine-tuning updates weights using examples. Retrieval suits frequently changing facts, while fine-tuning can improve a repeated task or output style."],
    ["How would you diagnose an unsupported answer in a document assistant?", "Inspect the retrieved passages first. If the evidence is missing, test retrieval quality. If the evidence is present, check whether the answer follows it and whether the assistant abstains when evidence is insufficient."],
  ],
  "Machine Learning": [
    ["How do you recognize overfitting?", "Training performance improves while validation performance stops improving or worsens. Try a simpler model, regularization or early stopping, and check the data split."],
    ["When can accuracy be misleading?", "If only one percent of events are positive, always predicting negative achieves 99% accuracy but finds no positives. Compare precision and recall at a threshold chosen for the task."],
  ],
  NLP: [
    ["What does tokenization do?", "It converts text into smaller units such as words or subwords and maps them to IDs. Subwords allow a limited vocabulary to represent unfamiliar words."],
    ["Why use embeddings for semantic search?", "Embeddings map related meanings to nearby vectors, so queries can match passages that use different words. Test retrieval against labeled queries and combine it with keyword search for exact identifiers."],
  ],
  "Generative AI": [
    ["How is a generative model different from a classifier?", "A classifier assigns an input to a category. A generative model learns patterns in data and can produce new samples such as text, images or audio."],
    ["What does temperature change during sampling?", "Temperature changes how concentrated the next-token probabilities are. Lower values favor likely tokens; higher values increase variety. Lower temperature does not guarantee factual correctness."],
  ],
  React: [
    ["Why are stable keys important in a list?", "Keys tell React which sibling represents the same item across renders. An array index can attach local state to the wrong row after sorting or insertion."],
    ["When should you avoid an effect?", "If a value can be calculated from props or state, compute it during rendering. Effects are for synchronizing with external systems such as subscriptions."],
  ],
  TypeScript: [
    ["How do unknown and any differ?", "An unknown value must be narrowed before most operations. The any type bypasses these checks, allowing unsafe assumptions to propagate."],
    ["What is a discriminated union?", "Each variant shares a property with a distinct literal value. Checking that property lets TypeScript infer the other fields available on that variant."],
  ],
  HTML: [
    ["Why use a button instead of a clickable div?", "A native button provides keyboard activation, focus behavior and an accessible role without extra scripting."],
    ["How do you associate a label with an input?", "Match the label’s for attribute to the input’s id, or nest the input inside the label. This gives the control a name and makes the label clickable."],
  ],
  CSS: [
    ["When would you choose Grid over Flexbox?", "Grid aligns items across rows and columns. Flexbox works well for a single axis, such as distributing links along a navigation bar."],
    ["What does border-box change?", "The declared width and height include padding and borders. With content-box, padding and borders are added outside the declared dimensions."],
  ],
  "Node.js": [
    ["Why can CPU-heavy work delay unrelated requests?", "A long synchronous computation occupies the event loop, so ready callbacks must wait. Move heavy computation to a worker or a separate job service."],
    ["What is backpressure in a stream?", "A consumer cannot keep up with its producer. When a writable stream returns false from write, pause production until drain or use a pipeline that handles it."],
  ],
  "Express.js": [
    ["Why does middleware order matter?", "Express visits matching handlers in registration order. A body parser must run before a handler that reads the parsed body, and a final fallback belongs after the routes."],
    ["What does next do?", "Calling next passes control to the next matching handler. Passing an error sends control to error-handling middleware instead."],
  ],
  Python: [
    ["How do lists and tuples differ?", "Lists allow element assignment and resizing. Tuples have a fixed sequence of references, although a referenced object can itself be mutable."],
    ["When is a generator useful?", "A generator yields one result at a time and resumes on demand. This lets you process a large file without storing all its rows in memory."],
  ],
  Java: [
    ["What is the difference between == and equals for objects?", "The == operator compares references. The equals method can express logical equality, such as two strings containing the same characters."],
    ["Why use an interface?", "An interface describes a contract that different implementations can fulfill. Consumers can depend on the contract and swap implementations without changing their own logic."],
  ],
  "C++": [
    ["What is RAII?", "A resource is tied to the lifetime of an object. The destructor releases it when the object leaves scope, including during exception handling."],
    ["When would you use a unique pointer?", "Use it when one owner is responsible for an object. Moving the pointer transfers ownership; destroying the owner releases the object."],
  ],
  SQL: [
    ["How does WHERE differ from HAVING?", "WHERE filters rows before grouping. HAVING filters the resulting groups, for example keeping only customers with more than five orders."],
    ["What does a left join preserve?", "Every row on the left appears at least once. When no right-hand row matches, the right-hand columns are null."],
  ],
  MongoDB: [
    ["When should you embed rather than reference documents?", "Embed bounded data that is usually read and updated together. Use references when data is shared, independently updated or can grow without a practical limit."],
    ["What is the trade-off of adding an index?", "An index can reduce documents examined by a query, but takes storage and adds maintenance work on writes. Compare execution plans before and after adding it."],
  ],
  PostgreSQL: [
    ["What is a transaction?", "A transaction groups operations so they commit together or roll back together. For example, a transfer can pair a debit with a credit."],
    ["How would you inspect a slow query?", "Start with EXPLAIN to inspect the plan. In a safe test environment, EXPLAIN ANALYZE runs the statement and reports actual timings and row counts."],
  ],
  Redis: [
    ["What is cache-aside?", "Read the cache first. On a miss, fetch from the primary data store and populate the cache. Plan how writes invalidate stale entries."],
    ["Why set a time to live?", "Expiration limits how long a cached value can remain stale and helps reclaim space. Choose it according to how often the data changes."],
  ],
  Docker: [
    ["How is an image different from a container?", "An image is a packaged filesystem and configuration. A container is an instance of an image with its own runtime state and writable layer."],
    ["Why use a multi-stage build?", "Compile in a stage that contains build tools, then copy only the runtime artifacts into the final image. This keeps unnecessary build dependencies out of production."],
  ],
  Kubernetes: [
    ["How does a Service differ from a Deployment?", "A Deployment manages replicas and rollouts of pods. A Service provides a stable network endpoint for a changing group of pods."],
    ["How do readiness and liveness probes differ?", "Readiness determines whether a pod should receive traffic. Repeated liveness failures can cause the container to restart."],
  ],
  AWS: [
    ["When would you choose object storage over block storage?", "Object storage suits files accessed by key, such as images or backups. Block storage suits a mounted disk that needs low-level updates, such as a database volume."],
    ["Why deploy across availability zones?", "Separating replicas across zones helps an application continue serving traffic during a zone outage, provided its dependencies and remaining capacity can handle the load."],
  ],
  "System Design": [
    ["How would you prevent two users from booking the same slot?", "Enforce a unique constraint on interviewer and slot in the database. Check the result of the write and offer another time if a competing booking wins."],
    ["What makes a request idempotent?", "Repeating the same operation has the same intended effect as performing it once. A booking service can store a request key and return the original result on retries."],
  ],
  DSA: [
    ["When can you use binary search?", "The search space must be ordered or have a monotonic condition. Each comparison eliminates about half the remaining candidates."],
    ["When would you use breadth-first search?", "Use it to find the fewest edges between nodes in an unweighted graph. A queue processes nodes by distance and a visited set avoids repeated work."],
  ],
};
