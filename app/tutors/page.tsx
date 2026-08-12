import { Mail, GraduationCap, BookOpen } from "lucide-react";
import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Meet the Tutors" };

const PLACEHOLDER_COUNT = 6;

export default async function TutorsPage() {
  const supabase = await createClient();
  const { data: tutors } = await supabase
    .from("tutor_profiles")
    .select("profile_id, bio, subjects, years_experience, qualifications, contact_email, social_links, profiles(full_name, avatar_url)")
    .order("created_at", { ascending: false });

  const hasRealTutors = (tutors?.length ?? 0) > 0;

  return (
    <div className="min-h-dvh">
      <Navbar />
      <main className="px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-primary text-sm font-semibold">Meet the Tutors</p>
            <h1 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
              Taught by people who show their work
            </h1>
            {!hasRealTutors && (
              <p className="text-muted-foreground mt-3 text-sm">
                Tutor profiles below are placeholders — real profiles appear here once tutors are
                approved and complete their profile.
              </p>
            )}
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {hasRealTutors
              ? tutors!.map((tutor) => (
                  <TutorCard
                    key={tutor.profile_id}
                    name={
                      ((Array.isArray(tutor.profiles) ? tutor.profiles[0] : tutor.profiles) as {
                        full_name: string;
                      } | null)?.full_name ?? "Tutor"
                    }
                    subjects={tutor.subjects}
                    bio={tutor.bio}
                    yearsExperience={tutor.years_experience}
                    qualifications={tutor.qualifications}
                    contactEmail={tutor.contact_email}
                  />
                ))
              : Array.from({ length: PLACEHOLDER_COUNT }).map((_, i) => (
                  <TutorCard key={i} placeholder />
                ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function TutorCard({
  placeholder,
  name,
  subjects,
  bio,
  yearsExperience,
  qualifications,
  contactEmail,
}: {
  placeholder?: boolean;
  name?: string;
  subjects?: string[];
  bio?: string | null;
  yearsExperience?: number | null;
  qualifications?: string[];
  contactEmail?: string | null;
}) {
  const displayName = placeholder ? "Tutor name" : name;
  const displaySubjects = placeholder ? ["Subject area"] : (subjects?.length ? subjects : ["Subject area"]);

  return (
    <div className="border-border bg-card rounded-xl border p-6 shadow-sm">
      <div className="em-gradient-bg flex h-16 w-16 items-center justify-center rounded-full text-lg font-semibold text-white">
        {displayName
          ?.split(" ")
          .map((p) => p[0])
          .slice(0, 2)
          .join("")
          .toUpperCase()}
      </div>
      <h3 className="font-display mt-4 text-base font-semibold">{displayName}</h3>
      <p className="text-muted-foreground mt-1 flex items-center gap-1.5 text-sm">
        <GraduationCap size={14} /> {displaySubjects.join(", ")}
      </p>

      <p className="text-muted-foreground mt-3 text-sm">
        {placeholder
          ? "Biography and qualifications will appear here once this tutor's profile is complete."
          : (bio ?? "No biography added yet.")}
      </p>

      {!placeholder && (yearsExperience || qualifications?.length) && (
        <p className="text-muted-foreground mt-3 flex items-center gap-1.5 text-xs">
          <BookOpen size={12} />
          {yearsExperience ? `${yearsExperience} yrs experience` : ""}
          {yearsExperience && qualifications?.length ? " · " : ""}
          {qualifications?.length ? qualifications.join(", ") : ""}
        </p>
      )}

      {!placeholder && contactEmail && (
        <a
          href={`mailto:${contactEmail}`}
          className="text-primary mt-4 flex items-center gap-1.5 text-xs font-medium"
        >
          <Mail size={12} /> {contactEmail}
        </a>
      )}
    </div>
  );
}
