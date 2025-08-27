const API_BASE_URL = 'http://localhost:8080/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const practiceService = {
  async submitPractice(formData: FormData) {
    const response = await fetch(`${API_BASE_URL}/practices`, {
      method: 'POST',
      headers: {
        ...getAuthHeader(),
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Practice submission failed');
    }

    return response.json();
  },

  async getPractices() {
    const response = await fetch(`${API_BASE_URL}/practices`, {
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch practices');
    }

    return response.json();
  },

  async getPractice(id: number) {
    const response = await fetch(`${API_BASE_URL}/practices/${id}`, {
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch practice');
    }

    return response.json();
  },
};