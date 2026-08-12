/**
 * DEMO DATA — temporary, safe to remove later.
 *
 * Populates the app with realistic-looking (but clearly fake) students,
 * tutors, and activity across every dashboard-facing feature, so you can
 * see how the dashboards will actually look and behave once real people
 * start using the platform.
 *
 * Every demo account uses an @excellencemovement.demo email address —
 * that's the marker used by scripts/clear-demo-data.ts to find and
 * remove everything this script creates, cleanly, whenever you're ready.
 *
 * Usage:
 *   npx tsx scripts/seed-demo-data.ts
 *
 * Requires SUPABASE_SERVICE_ROLE_KEY + NEXT_PUBLIC_SUPABASE_URL in env.
 * Safe to re-run: skips any demo account that already exists.
 */
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const admin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const DEMO_PASSWORD = "DemoPass123!";

const STUDENTS = [
  { email: "chidinma.okafor@excellencemovement.demo", name: "Chidinma Okafor", level: "300", dept: "SCI" },
  { email: "tunde.bakare@excellencemovement.demo", name: "Tunde Bakare", level: "200", dept: "SCI" },
  { email: "amara.nwosu@excellencemovement.demo", name: "Amara Nwosu", level: "400", dept: "ART" },
  { email: "kwame.asante@excellencemovement.demo", name: "Kwame Asante", level: "100", dept: "COM" },
  { email: "fatima.abubakar@excellencemovement.demo", name: "Fatima Abubakar", level: "300", dept: "COM" },
];

const TUTORS = [
  {
    email: "dr.adeyemi@excellencemovement.demo",
    name: "Dr. Ngozi Adeyemi",
    bio: "Ten years teaching secondary and pre-university mathematics, with a focus on building genuine problem-solving confidence rather than memorized steps.",
    subjects: ["Mathematics", "Further Mathematics"],
    years: 10,
  },
  {
    email: "mr.osei@excellencemovement.demo",
    name: "Samuel Osei",
    bio: "Physics and Chemistry tutor who believes the best way to understand a concept is to see it break in a real experiment first.",
    subjects: ["Physics", "Chemistry"],
    years: 6,
  },
  {
    email: "mrs.chukwu@excellencemovement.demo",
    name: "Ijeoma Chukwu",
    bio: "English Language and Literature tutor, previously an examiner, focused on getting students writing with clarity and confidence.",
    subjects: ["English Language", "Literature"],
    years: 8,
  },
];

async function getOrgAndDepartments() {
  const { data: org } = await admin
    .from("organizations")
    .select("id")
    .eq("slug", "excellence-movement")
    .single();
  if (!org) throw new Error("Organization not found — run `supabase db push --include-seed` first.");

  const { data: departments } = await admin
    .from("departments")
    .select("id, code")
    .eq("organization_id", org.id);
  const deptByCode = new Map((departments ?? []).map((d) => [d.code, d.id]));

  return { orgId: org.id as string, deptByCode };
}

async function findExistingUserId(email: string): Promise<string | null> {
  const { data } = await admin.auth.admin.listUsers();
  return data.users.find((u) => u.email === email)?.id ?? null;
}

async function createDemoUser(
  email: string,
  fullName: string,
  role: "student" | "tutor",
  extra: Record<string, unknown>,
) {
  const existing = await findExistingUserId(email);
  if (existing) {
    console.log(`  skip (exists): ${email}`);
    return existing;
  }

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: DEMO_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: fullName, role, ...extra },
  });
  if (error || !data.user) {
    console.error(`  FAILED: ${email} — ${error?.message}`);
    return null;
  }

  // Demo accounts are approved immediately — the point is to see the
  // dashboards, not re-walk the approval flow you've already tested.
  await admin
    .from("profiles")
    .update({ status: "approved", approved_at: new Date().toISOString() })
    .eq("id", data.user.id);

  console.log(`  created: ${email}`);
  return data.user.id;
}

async function main() {
  console.log("Resolving organization...");
  const { orgId, deptByCode } = await getOrgAndDepartments();

  console.log("\nCreating demo courses...");
  const courseDefs = [
    { name: "General Mathematics", code: "MTH101", dept: "SCI" },
    { name: "Physics", code: "PHY101", dept: "SCI" },
    { name: "English Language", code: "ENG101", dept: "ART" },
    { name: "Financial Accounting", code: "ACC101", dept: "COM" },
  ];
  const courseIds: Record<string, string> = {};
  for (const c of courseDefs) {
    const { data: existing } = await admin
      .from("courses")
      .select("id")
      .eq("organization_id", orgId)
      .eq("code", c.code)
      .maybeSingle();
    if (existing) {
      courseIds[c.code] = existing.id;
      continue;
    }
    const { data } = await admin
      .from("courses")
      .insert({
        organization_id: orgId,
        department_id: deptByCode.get(c.dept),
        name: c.name,
        code: c.code,
      })
      .select("id")
      .single();
    if (data) courseIds[c.code] = data.id;
  }
  console.log(`  ${Object.keys(courseIds).length} courses ready`);

  console.log("\nCreating demo students...");
  const studentIds: string[] = [];
  for (const s of STUDENTS) {
    const id = await createDemoUser(s.email, s.name, "student", {
      phone: "0800" + Math.floor(1000000 + Math.random() * 8999999),
      department_id: deptByCode.get(s.dept),
      level: s.level,
    });
    if (id) studentIds.push(id);
  }

  console.log("\nCreating demo tutors...");
  const tutorIds: string[] = [];
  for (const t of TUTORS) {
    const id = await createDemoUser(t.email, t.name, "tutor", {
      phone: "0800" + Math.floor(1000000 + Math.random() * 8999999),
    });
    if (id) {
      tutorIds.push(id);
      await admin.from("tutor_profiles").upsert({
        profile_id: id,
        bio: t.bio,
        subjects: t.subjects,
        years_experience: t.years,
        qualifications: ["B.Sc. Education"],
        contact_email: t.email,
      });
    }
  }

  if (studentIds.length === 0 || tutorIds.length === 0) {
    console.log("\nNo new students/tutors created (likely already seeded) — still populating content.");
  }

  const existingStudents = await admin
    .from("profiles")
    .select("id")
    .eq("role", "student")
    .ilike("email", "%@excellencemovement.demo");
  const existingTutors = await admin
    .from("profiles")
    .select("id")
    .eq("role", "tutor")
    .ilike("email", "%@excellencemovement.demo");

  const allStudents = studentIds.length ? studentIds : (existingStudents.data?.map((r) => r.id) ?? []);
  const allTutors = tutorIds.length ? tutorIds : (existingTutors.data?.map((r) => r.id) ?? []);

  if (allStudents.length === 0 || allTutors.length === 0) {
    console.log("\nNo demo students or tutors available — stopping before content seeding.");
    return;
  }

  const [tutor1, tutor2] = allTutors;

  console.log("\nCreating announcements...");
  await admin.from("announcements").insert([
    {
      organization_id: orgId,
      author_id: tutor1,
      title: "Welcome to the new term",
      content:
        "Excited to have everyone back. Check the timetable for updated tutorial times, and reach out if you have questions about course registration.",
      category: "general",
    },
    {
      organization_id: orgId,
      author_id: tutor2,
      title: "Mock CBT this Friday",
      content:
        "We're running a mock CBT this Friday covering the first two chapters. Treat it like the real thing — timed, no notes.",
      category: "academic",
    },
  ]);

  console.log("Creating resources...");
  await admin.from("resources").insert([
    {
      organization_id: orgId,
      uploader_id: tutor1,
      course_id: courseIds.MTH101,
      title: "Quadratic Equations — Worked Examples",
      description:
        "Step-by-step worked examples covering factorization, completing the square, and the quadratic formula.",
      subject: "Mathematics",
      file_type: "pdf",
      file_url: "https://example.com/demo/quadratic-equations.pdf",
      tags: ["algebra", "past-questions"],
      view_count: 34,
      download_count: 21,
    },
    {
      organization_id: orgId,
      uploader_id: tutor2,
      course_id: courseIds.PHY101,
      title: "Laws of Motion — Summary Notes",
      description: "Condensed notes on Newton's three laws with common exam-style questions.",
      subject: "Physics",
      file_type: "pdf",
      file_url: "https://example.com/demo/laws-of-motion.pdf",
      tags: ["mechanics"],
      view_count: 19,
      download_count: 12,
    },
  ]);

  console.log("Creating an assignment with submissions...");
  const { data: assignment } = await admin
    .from("assignments")
    .insert({
      organization_id: orgId,
      tutor_id: tutor1,
      course_id: courseIds.MTH101,
      title: "Problem Set 3 — Quadratics",
      instructions: "Solve questions 1–10 from the worked-examples handout. Show all working.",
      due_at: new Date(Date.now() + 5 * 86400000).toISOString(),
      max_score: 100,
    })
    .select("id")
    .single();

  if (assignment) {
    await admin.from("assignment_submissions").insert([
      {
        assignment_id: assignment.id,
        student_id: allStudents[0],
        file_url: "https://example.com/demo/submission-1.pdf",
        status: "graded",
        score: 88,
        feedback: "Strong work — watch your sign errors in question 7.",
        graded_by: tutor1,
        graded_at: new Date().toISOString(),
      },
      {
        assignment_id: assignment.id,
        student_id: allStudents[1] ?? allStudents[0],
        file_url: "https://example.com/demo/submission-2.pdf",
        status: "submitted",
      },
    ]);
  }

  console.log("Creating a CBT with graded attempts...");
  const { data: cbt } = await admin
    .from("cbts")
    .insert({
      organization_id: orgId,
      tutor_id: tutor2,
      course_id: courseIds.PHY101,
      title: "Mechanics Mock CBT",
      description: "Covers Newton's laws, momentum, and basic kinematics.",
      duration_minutes: 30,
    })
    .select("id")
    .single();

  if (cbt) {
    const { data: questions } = await admin
      .from("cbt_questions")
      .insert([
        {
          cbt_id: cbt.id,
          type: "multiple_choice",
          prompt: "What is Newton's second law expressed as a formula?",
          options: [
            { id: "a", text: "F = ma" },
            { id: "b", text: "F = mv" },
            { id: "c", text: "F = m/a" },
          ],
          correct_answer: "a",
          points: 10,
          position: 0,
        },
        {
          cbt_id: cbt.id,
          type: "true_false",
          prompt: "Momentum is a scalar quantity.",
          options: [],
          correct_answer: "false",
          points: 10,
          position: 1,
        },
      ])
      .select("id");

    for (const [i, studentId] of allStudents.slice(0, 2).entries()) {
      const { data: attempt } = await admin
        .from("cbt_attempts")
        .insert({ cbt_id: cbt.id, student_id: studentId, submitted_at: new Date().toISOString() })
        .select("id")
        .single();
      if (attempt && questions) {
        await admin.from("cbt_answers").insert(
          questions.map((q, qi) => ({
            attempt_id: attempt.id,
            question_id: q.id,
            answer: i === 0 ? (qi === 0 ? "a" : "false") : "b",
          })),
        );
        await admin.rpc("grade_cbt_attempt", { p_attempt_id: attempt.id });
      }
    }
  }

  console.log("Creating today's daily quiz with attempts (awards leaderboard points)...");
  const today = new Date().toISOString().slice(0, 10);
  const { data: quiz } = await admin
    .from("daily_quizzes")
    .upsert(
      { organization_id: orgId, quiz_date: today, title: "Daily Quiz", created_by: tutor1 },
      { onConflict: "organization_id,quiz_date" },
    )
    .select("id")
    .single();

  if (quiz) {
    await admin.from("daily_quiz_questions").insert({
      quiz_id: quiz.id,
      type: "multiple_choice",
      prompt: "What is the capital of Nigeria?",
      options: [
        { id: "a", text: "Lagos" },
        { id: "b", text: "Abuja" },
      ],
      correct_answer: "b",
      points: 10,
      position: 0,
    });
    for (const [i, studentId] of allStudents.entries()) {
      await admin
        .from("daily_quiz_attempts")
        .upsert(
          { quiz_id: quiz.id, student_id: studentId, score: 10 - (i % 3) },
          { onConflict: "quiz_id,student_id" },
        );
    }
  }

  console.log("Creating community posts, comments, and likes...");
  const { data: post1 } = await admin
    .from("community_posts")
    .insert({
      organization_id: orgId,
      author_id: allStudents[0],
      content:
        "Anyone else find the quadratic formula easier than completing the square? Looking for a study partner for Friday's mock CBT.",
    })
    .select("id")
    .single();
  if (post1) {
    await admin.from("community_comments").insert({
      post_id: post1.id,
      author_id: allStudents[1] ?? allStudents[0],
      content: "I'll join — let's meet after the tutorial on Wednesday.",
    });
    await admin
      .from("community_likes")
      .insert({ post_id: post1.id, profile_id: allStudents[2] ?? allStudents[0] });
  }

  console.log(
    "\n(Skipping demo chat messages — conversations can only be created by a real signed-in " +
      "session per the RLS design in 0028_chat.sql. Log in as a demo student and message a " +
      "tutor from the UI to see chat in action.)",
  );

  console.log("\nDone. Demo login credentials (all use the same password):");
  console.log(`  Password: ${DEMO_PASSWORD}`);
  console.log("  Students:");
  STUDENTS.forEach((s) => console.log(`    ${s.email}`));
  console.log("  Tutors:");
  TUTORS.forEach((t) => console.log(`    ${t.email}`));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
