const API_BASE_URL = 'http://localhost:8080/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const transpositionService = {
  async createTransposition(data: {
    music_sheet_id: number;
    instrument: string;
    key?: string;
    octave_shift?: number;
  }) {
    const response = await fetch(`${API_BASE_URL}/transpositions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Transposition failed');
    }

    return response.json();
  },

  async getTranspositions(musicSheetId?: number) {
    const url = musicSheetId 
      ? `${API_BASE_URL}/transpositions?music_sheet_id=${musicSheetId}`
      : `${API_BASE_URL}/transpositions`;
    
    const response = await fetch(url, {
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch transpositions');
    }

    return response.json();
  },

  async getTransposition(id: number) {
    const response = await fetch(`${API_BASE_URL}/transpositions/${id}`, {
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch transposition');
    }

    return response.json();
  },

  async deleteTransposition(id: number) {
    const response = await fetch(`${API_BASE_URL}/transpositions/${id}`, {
      method: 'DELETE',
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to delete transposition');
    }

    return response.json();
  },
};