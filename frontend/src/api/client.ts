import axios from 'axios';
import type { AnalysisResult, Reel, TrapDemoResult } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL: `${API_BASE}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

export const getHealth = async () => {
  const response = await apiClient.get('/health');
  return response.data;
};

export const getDemoReels = async (): Promise<{ reels: Reel[]; count: number }> => {
  const response = await apiClient.get('/demo/reels');
  return response.data;
};

export const getPresets = async (): Promise<Record<string, { name: string; description: string; reels: Reel[] }>> => {
  const response = await apiClient.get('/presets');
  return response.data;
};

export const analyzeAndRecommend = async (
  reels: Reel[],
  studentId: string = 'demo_student'
): Promise<AnalysisResult> => {
  const response = await apiClient.post('/analyze-and-recommend', {
    reels,
    student_id: studentId,
  });
  return response.data;
};

export const getTrapDemo = async (): Promise<TrapDemoResult> => {
  const response = await apiClient.get('/demo/trap');
  return response.data;
};
