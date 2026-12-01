"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Calendar,
  Globe,
  LayoutGrid,
  Megaphone,
  Newspaper,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { STORY_TOPICS } from "@/lib/story-topics";
import type { BlogPostRow } from "@/lib/types";
import { LocalDate } from "./local-date";
import { fadeUp } from "./motion";

const TOPIC_ICONS: Record<string, LucideIcon> = {
  "Web3Ladies updates": Megaphone,
  "Program announcements": BookOpen,
  "Event recaps": Calendar,
  "Ecosystem insights": Globe,
  "Career stories": Briefcase,
  "AI x Web3 commentary": Sparkles,
  "Opportunities and resources": Newspaper,
};

const ALL = "All";
const TABS = [ALL, ...STORY_TOPICS];

export function NewsView({ posts = [] }: { posts?: BlogPostRow[] }) {
  const [tab, setTab] = useState<string>(ALL);
  const shown = tab === ALL ? posts : posts.filter((p) => p.category === tab);

  return (
    <div>
      {/* Hero */}
      <section className="pt-36 pb-20 lg:pt-44 lg:pb-28 px-6">
        <div className="container mx-auto max-w-4xl text-center space-y-8">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold leading-[1.1] tracking-tight text-foreground"
          >
            News, insights, and what&apos;s shaping the future
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed"
          >
            Stay connected to Web3Ladies updates, ecosystem trends, community stories, and
            practical insights across blockchain, AI, and the future of work.
          </motion.p>
        </div>
      </section>

      {/* What we cover — one tab per topic */}
      <section className="py-20 lg:py-28 px-6 bg-section-alt">
        <div className="container mx-auto max-w-6xl">
          <motion.h2
            {...fadeUp}
            className="text-3xl font-display font-bold text-foreground text-center mb-10"
          >
            What we cover
          </motion.h2>

          <div
            role="tablist"
            aria-label="Story topics"
            className="flex flex-wrap justify-center gap-2 mb-12"
          >
            {TABS.map((t) => {
              const Icon = TOPIC_ICONS[t] ?? LayoutGrid;
              const active = tab === t;
              return (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:border-primary/40",
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {t}
                </button>
              );
            })}
          </div>

          {shown.length === 0 ? (
            <div className="max-w-3xl mx-auto rounded-2xl border border-dashed border-border bg-card p-12 space-y-4 text-center">
              <Newspaper className="w-10 h-10 text-muted-foreground mx-auto" />
              <h3 className="font-display font-semibold text-lg text-foreground">
                {tab === ALL ? "Stories and insights coming soon" : `${tab} coming soon`}
              </h3>
              <p className="text-sm text-muted-foreground">
                We do not just want our community to participate in the future. We want them
                to understand it, shape it, and stay ahead of it.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {shown.map((p) => (
                <Link
                  key={p.id}
                  href={`/news/${p.slug}`}
                  className="group rounded-2xl border border-border bg-card p-6 flex flex-col gap-3 hover:border-primary/30 hover:shadow-md transition-all"
                >
                  <span className="self-start text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full">
                    {p.category}
                  </span>
                  <h3 className="font-display font-semibold text-lg text-foreground leading-snug group-hover:text-primary transition-colors">
                    {p.title}
                  </h3>
                  {p.excerpt && (
                    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                      {p.excerpt}
                    </p>
                  )}
                  <div className="mt-auto pt-3 flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      {p.author_name ? `${p.author_name} · ` : ""}
                      {p.published_at && (
                        <LocalDate
                          iso={p.published_at}
                          options={{ month: "short", day: "numeric", year: "numeric" }}
                        />
                      )}
                    </span>
                    <ArrowRight className="w-4 h-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Subscribe */}
      <section className="py-20 lg:py-28 px-6 bg-section-alt">
        <div className="container mx-auto max-w-xl text-center space-y-6">
          <motion.div {...fadeUp} className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-foreground">
              Get updates that actually help you grow
            </h2>
            <p className="text-sm text-muted-foreground">
              Subscribe for program updates, event announcements, ecosystem insights, and
              community opportunities.
            </p>
            <form onSubmit={(e) => e.preventDefault()} className="flex gap-2 max-w-md mx-auto">
              <Input type="email" placeholder="Enter your email" className="rounded-full" />
              <Button type="submit" className="rounded-full px-6">
                Subscribe
              </Button>
            </form>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
