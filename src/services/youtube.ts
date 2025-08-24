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
  if (!process.env.YOUTUBE_API_KEY) {
    console.warn("YouTube API Key not found. Returning a placeholder URL.");
    const encodedQuery = encodeURIComponent(`${query} recipe`);
    return `https://www.youtube.com/results?search_query=${encodedQuery}`;
  }

  try {
    const response = await youtube.search.list({
      part: ['snippet'],
      q: `${query} recipe`,
      type: ['video'],
      videoEmbeddable: 'true',
      maxResults: 1,
    });

    const items = response.data.items;
    if (items && items.length > 0 && items[0].id?.videoId) {
      return `https://www.youtube.com/watch?v=${items[0].id.videoId}`;
    }

    console.warn(`No YouTube video found for query: ${query}`);
    // Fallback to a search results page if no video is found
    const encodedQuery = encodeURIComponent(`${query} recipe`);
    return `https://www.youtube.com/results?search_query=${encodedQuery}`;
  } catch (error) {
    console.error('Error searching YouTube:', error);
    // Fallback to a search results page on error
    const encodedQuery = encodeURIComponent(`${query} recipe`);
    return `https://www.youtube.com/results?search_query=${encodedQuery}`;
  }
}
