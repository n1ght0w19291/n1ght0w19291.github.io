import rss from '@astrojs/rss';
import { getTopLevelPosts } from '../lib/posts';
import { rssItems } from '../lib/posts-core';
import { SITE_CONFIG, SITE_TITLE, SITE_DESCRIPTION } from '../config/site';

export function getStaticPaths() {
  return SITE_CONFIG.rss ? [{ params: { rss: 'rss.xml' } }] : [];
}

export async function GET(context) {
  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: context.site,
    items: rssItems(await getTopLevelPosts()),
  });
}
