import { AuthLayout } from "@/components/auth/auth-layout";
import { RegisterForm } from "@/components/auth/register-form";
import { createClient } from "@/lib/supabase/server";

export default async function RegisterPage() {
  const supabase = await createClient();
  const { data: departments } = await supabase
    .from("departments")
    .select("id,name")
    .order("name");

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Registrations are reviewed by an admin before you can sign in"
    >
      <RegisterForm departments={departments ?? []} />
    </AuthLayout>
  );
}
