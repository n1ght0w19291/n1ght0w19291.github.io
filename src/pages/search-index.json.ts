import { getSortedPosts } from '../lib/posts';
import { toSearchData } from '../lib/posts-core';

export async function GET() {
  return Response.json(toSearchData(await getSortedPosts()));
}
