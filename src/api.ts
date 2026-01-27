// API service for fetching artwork data from Art Institute of Chicago API

import type { ApiResponse } from './types';

const API_BASE_URL = 'https://api.artic.edu/api/v1/artworks';
const PAGE_SIZE = 12;

export async function fetchArtworks(page: number): Promise<ApiResponse> {
    const response = await fetch(
        `${API_BASE_URL}?page=${page}&limit=${PAGE_SIZE}&fields=id,title,place_of_origin,artist_display,inscriptions,date_start,date_end`
    );

    if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
}

export { PAGE_SIZE };
