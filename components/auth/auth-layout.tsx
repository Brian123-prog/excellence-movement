import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { MARKETING_PHOTOS } from "@/lib/marketing-photos";

export function AuthLayout({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex">
        <Image
          src={MARKETING_PHOTOS.auth}
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div className="em-gradient-bg absolute inset-0 opacity-80 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />

        <Link
          href="/"
          className="relative z-10 inline-flex items-center gap-2 rounded-lg bg-white p-1.5"
        >
          <Logo variant="mark" className="h-6 w-auto" />
        </Link>
        <div className="relative z-10 max-w-sm">
          <h2 className="font-display text-2xl leading-snug font-bold">
            Creating an excellent path to greatness through the help of God.
          </h2>
          <p className="mt-3 text-sm text-white/80">
            Tutorials, resources, and community — all in one calm, focused place.
          </p>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-8 flex justify-center lg:hidden">
            <Logo variant="full" className="h-10 w-auto" />
          </Link>
          <h1 className="font-display text-center text-xl font-bold">{title}</h1>
          {subtitle && (
            <p className="text-muted-foreground mt-1.5 text-center text-sm">{subtitle}</p>
          )}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
