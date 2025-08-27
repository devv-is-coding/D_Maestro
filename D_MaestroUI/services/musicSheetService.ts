const API_BASE_URL = 'http://localhost:8080/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const musicSheetService = {
  async getMusicSheets() {
    const response = await fetch(`${API_BASE_URL}/music-sheets`, {
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch music sheets');
    }

    return response.json();
  },

  async getMusicSheet(id: number) {
    const response = await fetch(`${API_BASE_URL}/music-sheets/${id}`, {
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch music sheet');
    }

    return response.json();
  },

  async deleteMusicSheet(id: number) {
    const response = await fetch(`${API_BASE_URL}/music-sheets/${id}`, {
      method: 'DELETE',
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to delete music sheet');
    }

    return response.json();
  },
};