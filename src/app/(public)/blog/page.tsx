import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getBlogPosts } from "@/lib/content";
import { formatDate } from "@/lib/format-date";

export const metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await getBlogPosts();

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 md:px-8 md:pt-36">
      <Reveal>
        <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Notes</p>
        <h1 className="mt-3 font-display text-5xl md:text-7xl">Journal</h1>
      </Reveal>

      <div className="mt-14 grid gap-10 md:grid-cols-2">
        {posts.map((post, i) => (
          <Reveal key={post.id} delay={i * 0.08} className="h-full">
            <Card className="h-full overflow-hidden">
              <Link href={`/blog/${post.slug}`} className="group block">
                {post.cover_url && (
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={post.cover_url}
                      alt={post.title}
                      fill
                      className="object-cover transition duration-700 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  </div>
                )}
                <CardHeader>
                  {post.published_at && (
                    <Badge variant="outline">
                      {formatDate(post.published_at)}
                    </Badge>
                  )}
                  <CardTitle className="font-display text-3xl">{post.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{post.excerpt}</p>
                </CardContent>
              </Link>
            </Card>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
