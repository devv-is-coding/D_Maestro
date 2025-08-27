const API_BASE_URL = 'http://localhost:8080/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const audioFileService = {
  async getAudioFiles() {
    const response = await fetch(`${API_BASE_URL}/audio-files`, {
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch audio files');
    }

    return response.json();
  },

  async uploadAudio(formData: FormData) {
    const response = await fetch(`${API_BASE_URL}/audio-files`, {
      method: 'POST',
      headers: {
        ...getAuthHeader(),
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Upload failed');
    }

    return response.json();
  },

  async getAudioFile(id: number) {
    const response = await fetch(`${API_BASE_URL}/audio-files/${id}`, {
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch audio file');
    }

    return response.json();
  },

  async deleteAudioFile(id: number) {
    const response = await fetch(`${API_BASE_URL}/audio-files/${id}`, {
      method: 'DELETE',
      headers: {
        ...getAuthHeader(),
      },
    });

    if (!response.ok) {
      throw new Error('Failed to delete audio file');
    }

    return response.json();
  },
};