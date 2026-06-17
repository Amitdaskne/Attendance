/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  username: string;
  password?: string; // Kept simple as requested, but we support changing/showing it in admin
  role: 'admin' | 'employee';
  displayName: string;
  imageUrl: string;
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  imageUrl: string;
  date: string; // YYYY-MM-DD
  tapInTime: string | null; // HH:mm:ss
  tapOutTime: string | null; // HH:mm:ss
  status: 'In Office' | 'Checked Out' | 'Pending';
  workedDuration?: string; // e.g. "8h 30m"
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
}
