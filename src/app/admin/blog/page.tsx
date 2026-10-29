import { AdminBlogForm } from "@/components/admin/AdminBlogForm";
import { getBlogPosts } from "@/lib/content";

export const metadata = { title: "Admin · Blog" };

export default async function AdminBlogPage() {
  const posts = await getBlogPosts();

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Content
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">Blog</h1>
        <p className="mt-3 text-muted-foreground">Write journal posts in markdown.</p>
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        <AdminBlogForm />
        <div className="space-y-3">
          {posts.map((post) => (
            <div
              key={post.id}
              className="rounded-xl border border-border bg-card px-4 py-3 transition hover:border-primary/40"
            >
              <p className="font-medium text-foreground">{post.title}</p>
              <p className="text-xs text-muted-foreground">/{post.slug}</p>
            </div>
          ))}
          {posts.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
              No posts yet.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
