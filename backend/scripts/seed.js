import bcrypt from "bcrypt";
import payouts from "../data/payout.repository.js";
import mongoose from "mongoose";
import { config } from "../config/env.js";
import { pathToFileURL } from "node:url";
import { connect, close, transaction } from "../config/db.js";
import { check } from "../utils/error.js";
import users from "../data/user.repository.js";
import profiles from "../data/mentor-profile.repository.js";
import services from "../data/service.repository.js";
import schedules from "../data/availability.repository.js";
import reviews from "../data/review.repository.js";
import bookings from "../data/booking.repository.js";
import notifications from "../data/notification.repository.js";
import payments from "../data/payment.repository.js";
import { record } from "../services/ledger.service.js";
import { split } from "../services/booking.service.js";
import { categories } from "../utils/profile.js";
import "../config/app.js";
const experts = [
  [
    "Rahul Sharma",
    "Razorpay",
    "Senior Software Engineer",
    8,
    "Technology",
    "Java,React,Spring Boot",
    "Backend development",
    12,
    0,
    1000,
  ],
  [
    "Aisha Khan",
    "Microsoft",
    "Engineering Manager",
    10,
    "Technology",
    "System design,Java,Azure",
    "Distributed systems",
    47,
    6,
    1400,
  ],
  [
    "Karan Mehta",
    "Flipkart",
    "Frontend Lead",
    7,
    "Technology",
    "React,JavaScript,TypeScript",
    "Frontend development",
    11,
    1,
    800,
  ],
  [
    "Neha Rao",
    "Freshworks",
    "Senior Product Manager",
    9,
    "Product",
    "Product management,Strategy,MBA",
    "Product discovery",
    44,
    4,
    900,
  ],
  [
    "Aditya Jain",
    "Amazon",
    "Software Engineer II",
    5,
    "Technology",
    "DSA,C++,Algorithms",
    "Problem solving",
    32,
    5,
    600,
  ],
  [
    "Meera Joshi",
    "Deloitte",
    "HR Business Partner",
    11,
    "Human resources",
    "HR,Hiring,Communication",
    "Interview preparation",
    5,
    8,
    750,
  ],
  [
    "Vikram Das",
    "Atlassian",
    "Staff Engineer",
    12,
    "Technology",
    "Node.js,MongoDB,AWS",
    "Backend architecture",
    53,
    7,
    1500,
  ],
  [
    "Riya Gupta",
    "Swiggy",
    "Growth Lead",
    6,
    "Marketing",
    "Marketing,SEO,Analytics",
    "Growth marketing",
    59,
    2,
    550,
  ],
  [
    "Ishaan Roy",
    "KPMG",
    "Management Consultant",
    7,
    "Consulting",
    "MBA,Case studies,Strategy",
    "Business school admissions",
    null,
    9,
    950,
  ],
  [
    "Ananya Nair",
    "Adobe",
    "Design Manager",
    10,
    "Design",
    "UX,Figma,Research",
    "Portfolio reviews",
    null,
    7,
    1250,
  ],
  [
    "Dev Malhotra",
    "Axis Bank",
    "Financial Analyst",
    6,
    "Finance",
    "Finance,Excel,SQL",
    "Career guidance",
    null,
    10,
    450,
  ],
  [
    "Sana Ali",
    "Zoho",
    "Career Coach",
    8,
    "Education",
    "Coaching,Communication,Leadership",
    "Career transitions",
    null,
    3,
    500,
  ],
];
const fixed = (prefix, i) =>
  prefix + i.toString(16).padStart(24 - prefix.length, "0");
const password = process.env.DEMO_PASSWORD || "MyMate-demo-2026";
export async function seed() {
  check(
    mongoose.connection.name === "mymate_demo" ||
      (process.env.VITEST && mongoose.connection.name === "mymate_test"),
    "Seed only allowed in mymate_demo",
  );
  if (config.uri && !process.env.VITEST)
    check(
      process.env.DEMO_PASSWORD?.length >= 12,
      "Set a unique DEMO_PASSWORD for external databases",
    );
  const passwordHash = await bcrypt.hash(password, 12);
  await transaction(async (s) => {
    const save = (repo, _id, fields) =>
      repo.update({ _id }, { $set: fields }, s, true);
    async function account(i, name, avatar) {
      const alias = name.split(" ")[0].toLowerCase();
      const override =
        !process.env.VITEST &&
        ["arsh", "rahul"].includes(alias) &&
        process.env["DEMO_" + alias.toUpperCase() + "_EMAIL"];
      if (override)
        check(
          process.env.DEMO_PASSWORD?.length >= 12,
          "Choose a private demo password first",
        );
      const email = override
        ? override.trim().toLowerCase()
        : alias + "@mymate.test";
      const _id = fixed("aa", i);
      const existing = await users.one({ _id }, s);
      check(
        !existing || (existing.demo && existing.email === email),
        "Demo identity conflict",
      );
      return save(users, _id, {
        email,
        name,
        passwordHash,
        demo: true,
        avatar,
      });
    }
    const arsh = await account(100, "Arsh Kapoor");
    for (const [
      i,
      [
        name,
        company,
        designation,
        years,
        industry,
        tech,
        focus,
        img,
        kind,
        price,
      ],
    ] of experts.entries()) {
      const photo = img ? "/" + img + ".jpg" : "";
      const u = await account(i, name, photo);
      const skills = tech.split(","),
        types = [kind, kind === 2 ? 4 : 2, kind === 3 ? 10 : 3].map(
          (k) => categories[k],
        );
      const p = await save(profiles, fixed("bb", i), {
        user: u._id,
        name,
        company,
        designation,
        years,
        industry,
        skills,
        specializations: [focus],
        languages: ["English", "Hindi"],
        bio:
          "I work on " +
          focus.toLowerCase() +
          " at " +
          company +
          ". Bring a question or a project and we’ll work through it together, then pick one practical next step.",
        photo,
        categories: types,
        published: true,
        demo: true,
      });
      const mentor = p._id;
      await save(schedules, fixed("cc", i), {
        mentor,
        zone: "Asia/Kolkata",
        advance: 21,
        notice: 60,
        weekly: [1, 2, 3, 4, 5, 6, 7].map((day) => ({
          day,
          start: day >= 6 ? "10:00" : "17:00",
          end: day >= 6 ? "14:00" : "21:00",
        })),
      });
      for (const [j, category] of types.entries()) {
        const title =
          j === 0
            ? i === 0
              ? "Java mock interview"
              : skills[0] + " · " + category
            : category + " for " + industry.toLowerCase();
        const service = await save(services, fixed("dd", i * 10 + j), {
          mentor,
          title,
          category,
          description:
            "Get individual feedback on " +
            focus.toLowerCase() +
            " with a focus on " +
            skills.slice(0, 2).join(" and ") +
            ".",
          duration: [60, 30, 45][j],
          price: price * [100, 60, 80][j],
          currency: "INR",
          skills,
          agenda:
            "Set a goal, work through a realistic example and agree on next steps.",
          prerequisites: "Bring your questions.",
          active: true,
        });
        if (j === 0) continue;
        const who = i === 0 ? fixed("aa", 1) : arsh._id;
        const learnerName = i === 0 ? experts[1][0] : arsh.name;
        const end = new Date(Date.now() - (32 * j + i) * 86400000);
        const booking = fixed("ee", 10 * i + j);
        const b = await save(bookings, booking, {
          mentor,
          host: u._id,
          learner: who,
          hostName: name,
          learnerName,
          title,
          category,
          duration: service.duration,
          service: service._id,
          price: service.price,
          currency: "INR",
          commission: split(service.price),
          status: "COMPLETED",
          start: new Date(+end - service.duration * 60000),
          end,
          reviewed: true,
          demo: true,
          settled: true,
        });
        await save(payments, fixed("ef", 10 * i + j), {
          booking,
          learner: who,
          amount: b.price,
          currency: "INR",
          paymentId: "sim_" + booking,
          status: "CAPTURED",
          mode: "simulation",
        });
        await save(payouts, fixed("ac", 10 * i + j), {
          mentor,
          bookings: [booking],
          amount: b.price - b.commission,
          status: "SIMULATED",
        });
        await save(reviews, fixed("ff", 10 * i + j), {
          booking,
          mentor,
          user: who,
          name: learnerName,
          feedback:
            j === 1
              ? "We worked through my next career move and made a clear plan."
              : "I left with concrete changes to make before my next application.",
          rating: j === 1 || i % 3 === 0 ? 5 : 4,
          demo: true,
        });
        await save(notifications, fixed("ab", 10 * i + j), {
          booking,
          user: j === 1 ? u._id : who,
          label: j === 1 ? "New review received" : "Session completed",
          title,
          key: "demo-" + booking,
          read: false,
        });
        if (!(await existingEntry(booking, s)))
          for (const kind of ["CAPTURE", "COMPLETION", "SETTLEMENT"])
            await record(b, kind, "simulation", s);
      }
    }
  });
}
import ledger from "../data/ledger-entry.repository.js";
const existingEntry = (booking, s) => ledger.one({ booking }, s);
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    await connect();
    await seed();
    console.log(
      "Refreshed 12 demo mentors and 36 services. Other IDs preserved.",
    );
  } finally {
    await close();
  }
}
