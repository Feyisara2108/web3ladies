import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LocalDate } from "@/components/site/local-date";
import { getPublishedPost } from "@/lib/queries";

/** Light rendering of the admin's plain-text/Markdown content: headings, lists, paragraphs. */
function renderContent(content: string): ReactNode[] {
  return content
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block, i) => {
      const heading = block.match(/^(#{1,3})\s+(.*)$/);
      if (heading && !block.includes("\n")) {
        const cls = "font-display font-bold text-foreground mt-10 mb-4";
        return heading[1].length === 1 ? (
          <h2 key={i} className={`${cls} text-2xl`}>{heading[2]}</h2>
        ) : (
          <h3 key={i} className={`${cls} text-xl`}>{heading[2]}</h3>
        );
      }
      const lines = block.split("\n");
      if (lines.every((l) => /^[-*]\s+/.test(l))) {
        return (
          <ul key={i} className="list-disc pl-6 space-y-2 mb-6">
            {lines.map((l, j) => (
              <li key={j}>{l.replace(/^[-*]\s+/, "")}</li>
            ))}
          </ul>
        );
      }
      return (
        <p key={i} className="mb-6 whitespace-pre-line">
          {block}
        </p>
      );
    });
}

export default async function StoryPage({ params }: PageProps<"/news/[slug]">) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) notFound();

  return (
    <article className="pt-36 pb-20 lg:pt-44 lg:pb-28 px-6">
      <div className="container mx-auto max-w-3xl">
        <Link
          href="/news"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-10"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Stories &amp; Insights
        </Link>
        <span className="block w-fit text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full mb-5">
          {post.category}
        </span>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold leading-tight text-foreground">
          {post.title}
        </h1>
        <p className="mt-5 text-sm text-muted-foreground">
          {post.author_name ? `${post.author_name} · ` : ""}
          {post.published_at && (
            <LocalDate iso={post.published_at} options={{ month: "long", day: "numeric", year: "numeric" }} />
          )}
        </p>
        {post.excerpt && (
          <p className="mt-8 text-lg text-muted-foreground leading-relaxed">{post.excerpt}</p>
        )}
        <div className="mt-10 text-base leading-relaxed text-foreground/90">
          {post.content ? renderContent(post.content) : null}
        </div>
      </div>
    </article>
  );
}
