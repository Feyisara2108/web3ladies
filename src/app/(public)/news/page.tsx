import { NewsView } from "@/components/site/news-view";
import { getPublishedPosts } from "@/lib/queries";

export default async function NewsPage() {
  const posts = await getPublishedPosts();
  return <NewsView posts={posts} />;
}
