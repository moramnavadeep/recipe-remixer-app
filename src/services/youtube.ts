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
  const encodedQuery = encodeURIComponent(searchQuery);

  if (!process.env.YOUTUBE_API_KEY) {
    console.warn("YouTube API Key not found. Returning a placeholder search URL.");
    return `https://www.youtube.com/results?search_query=${encodedQuery}`;
  }

  try {
    const response = await youtube.search.list({
      part: ['snippet'],
      q: searchQuery,
      type: ['video'],
      videoEmbeddable: 'true',
      videoDefinition: 'high',
      maxResults: 1,
    });

    const items = response.data.items;
    if (items && items.length > 0 && items[0].id?.videoId) {
      return `https://www.youtube.com/watch?v=${items[0].id.videoId}`;
    }

    console.warn(`No relevant YouTube video found for query: ${query}. Falling back to search URL.`);
    return `https://www.youtube.com/results?search_query=${encodedQuery}`;
  } catch (error) {
    console.error('Error searching YouTube:', error);
    // Fallback to a search results page on error
    return `https://www.youtube.com/results?search_query=${encodedQuery}`;
  }
}
