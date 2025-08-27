import axios from 'axios';

export const apiClient = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Audio Files API
export const audioFilesAPI = {
  getAll: () => apiClient.get('/audio-files'),
  upload: (formData: FormData) => apiClient.post('/audio-files', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

// Music Sheets API
export const musicSheetsAPI = {
  getAll: () => apiClient.get('/music-sheets'),
  getById: (id: string) => apiClient.get(`/music-sheets/${id}`),
};

// Practice API
export const practiceAPI = {
  upload: (formData: FormData) => apiClient.post('/practices', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};  

// Transposition API
export const transpositionAPI = {
  transpose: (data: { music_sheet_id: number; instrument: string; target_key?: string }) => 
    apiClient.post('/transpositions', data),
};