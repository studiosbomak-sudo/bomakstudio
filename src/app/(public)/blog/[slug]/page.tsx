import Image from "next/image";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { getBlogBySlug } from "@/lib/content";
import { formatDate } from "@/lib/format-date";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);
  return {
    title: post?.title ?? "Post",
    description: post?.excerpt ?? undefined,
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);
  if (!post) notFound();

  return (
    <article className="pb-24 pt-28 md:pt-36">
      {post.cover_url && (
        <div className="relative mx-auto h-[50vh] max-w-7xl overflow-hidden px-5 md:px-8">
          <div className="relative h-full w-full overflow-hidden">
            <Image
              src={post.cover_url}
              alt={post.title}
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
          </div>
        </div>
      )}
      <div className="mx-auto max-w-3xl px-5 py-12 md:px-8">
        <Reveal>
          <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
            {post.published_at
              ? formatDate(post.published_at)
              : ""}
          </p>
          <h1 className="mt-3 font-display text-5xl md:text-6xl">{post.title}</h1>
          <div className="prose-bomak mt-10 whitespace-pre-line text-lg leading-relaxed text-foreground/90">
            {post.content}
          </div>
        </Reveal>
      </div>
    </article>
  );
}
