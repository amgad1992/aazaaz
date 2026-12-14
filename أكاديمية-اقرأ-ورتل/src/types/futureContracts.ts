/**
 * Future Phase 4 (Daily.co Video) & Phase 5 (Quran Tracking) data contracts.
 * Reserved types only — do NOT implement Daily.co endpoints or Phase 5 Quran tracking UI yet.
 */

export const PLANNED_VIDEO_API_ENDPOINTS = {
  createRoom: 'POST /api/video/create-room',
  joinToken: 'POST /api/video/join-token',
  endRoom: 'POST /api/video/end-room',
  health: 'GET /api/video/health',
} as const;

export interface VideoCreateRoomRequest {
  lessonId: string;
  classroomId: string;
  classType: 'individual' | 'group';
  durationMinutes: number;
}

export interface VideoCreateRoomResponse {
  roomName: string;
  roomUrl: string;
  expiresAtIso: string;
}

export interface VideoJoinTokenRequest {
  roomName: string;
  lessonId: string;
}

export interface VideoJoinTokenResponse {
  token: string;
  roomUrl: string;
  role: 'teacher' | 'student' | 'admin';
}

export interface VideoEndRoomRequest {
  roomName: string;
  lessonId: string;
}

export interface VideoRoomRecord {
  id: string;
  lessonId: string;
  classroomId: string;
  teacherUid: string;
  studentUids: string[];
  providerRoomName: string;
  status: 'scheduled' | 'active' | 'ended';
  createdAt: string;
  updatedAt: string;
}

export interface VideoUsageRecord {
  id: string;
  roomId: string;
  lessonId: string;
  teacherUid: string;
  studentUid: string;
  durationSeconds: number;
  recordedAt: string;
}

export interface QuranBookmarkRecord {
  id: string;
  uid: string;
  surahNumber: number;
  ayahNumber: number;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuranRepetitionRecord {
  id: string;
  uid: string;
  teacherUid?: string;
  surahNumber: number;
  fromAyah: number;
  toAyah: number;
  repeatCount: number;
  updatedAt: string;
}

export interface QuranAssignmentRecord {
  id: string;
  studentUid: string;
  teacherUid: string;
  surahNumber: number;
  fromAyah: number;
  toAyah: number;
  targetType: 'memorization' | 'revision' | 'tajweed';
  status: 'assigned' | 'completed';
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}
