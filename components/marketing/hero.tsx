"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MARKETING_PHOTOS } from "@/lib/marketing-photos";

const BACKDROP_PHOTOS = [
  { src: MARKETING_PHOTOS.hero1, className: "-top-10 -left-16 h-[26rem] w-[30rem] rotate-[-4deg]" },
  { src: MARKETING_PHOTOS.hero2, className: "top-1/4 -right-20 h-[24rem] w-[28rem] rotate-[5deg]" },
  { src: MARKETING_PHOTOS.hero3, className: "-bottom-16 left-1/4 h-[22rem] w-[26rem] rotate-[3deg]" },
  { src: MARKETING_PHOTOS.hero4, className: "top-1/3 left-1/2 h-[20rem] w-[24rem] rotate-[-6deg]" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden px-6 pt-20 pb-24 sm:pt-28 sm:pb-32">
      {/* Blurred photo collage backdrop — real campus photography, softly
          blurred so it reads as texture/atmosphere rather than competing
          with the text on top of it. */}
      <div className="absolute inset-0 -z-20">
        {BACKDROP_PHOTOS.map((photo, i) => (
          <div
            key={i}
            className={`absolute overflow-hidden rounded-[3rem] opacity-[0.35] blur-2xl ${photo.className}`}
          >
            <Image src={photo.src} alt="" fill sizes="30rem" className="object-cover" />
          </div>
        ))}
      </div>
      <div className="from-background via-background/95 to-background absolute inset-0 -z-10 bg-gradient-to-b" />

      <div className="relative mx-auto max-w-3xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="border-border bg-card/90 text-muted-foreground inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium shadow-sm backdrop-blur-sm">
            <span className="bg-success h-1.5 w-1.5 rounded-full" />
            Admissions open · Approvals reviewed daily
          </span>

          <h1 className="font-display mt-6 text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl">
            Creating an <span className="em-gradient-text">excellent path</span> to greatness
            through the help of God.
          </h1>

          <p className="text-muted-foreground mx-auto mt-6 max-w-xl text-base sm:text-lg">
            Excellence Movement brings tutorials, resources, practice tests, and a real
            community together in one calm, focused place — for students and tutors alike.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg">
              <Link href="/register">
                Register <ArrowRight size={16} />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/login">Login</Link>
            </Button>
            <Button asChild variant="ghost" size="lg">
              <Link href="/tutors">
                <Compass size={16} /> Explore Resources
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
