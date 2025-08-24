'use server';
/**
 * @fileOverview Service for searching YouTube using the YouTube Data API.
 */
import { google } from 'googleapis';

const youtube = google.youtube({
  version: 'v3',
  auth: process.env.YOUTUBE_API_KEY,
});

export async function searchYoutube(query: string): Promise<string> {
  const searchQuery = `how to cook ${query} recipe`;
  const fallbackUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery)}`;

  if (!process.env.YOUTUBE_API_KEY) {
    console.warn("YouTube API Key not found. Returning a fallback search URL.");
    return fallbackUrl;
  }

  try {
    const searchResponse = await youtube.search.list({
      part: 'snippet',
      q: searchQuery,
      type: 'video',
      videoEmbeddable: 'true',
      videoSyndicated: 'true', // Only search for videos that can be played outside of YouTube
      maxResults: 5, // Get a few results to check
    });

    const searchItems = searchResponse.data.items;
    if (searchItems && searchItems.length > 0) {
      const videoIds = searchItems.map(item => item.id?.videoId).filter((id): id is string => !!id);

      if (videoIds.length > 0) {
        const videoDetailsResponse = await youtube.videos.list({
            part: 'status',
            id: videoIds,
        });

        const videoItems = videoDetailsResponse.data.items;
        if (videoItems) {
            for (const video of videoItems) {
                if (video.status?.privacyStatus === 'public' && video.status?.embeddable) {
                    return `https://www.youtube.com/watch?v=${video.id}`;
                }
            }
        }
      }
    }
    
    // If no suitable video was found in the loop
    console.warn(`No public, embeddable YouTube video found for query: "${query}". Falling back to search URL.`);
    return fallbackUrl;

  } catch (error) {
    console.error('Error searching YouTube:', error);
    // Fallback to a search results page on any error
    return fallbackUrl;
  }
}
