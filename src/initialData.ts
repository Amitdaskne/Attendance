/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, AttendanceRecord } from './types';

// Premium high-quality avatar URLs from Unsplash
export const DEFAULT_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', // Female developer
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80', // Male design lead
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80', // Female HR lead
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80', // Male engineer
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80', // Female product advisor
];

export const INITIAL_USERS: User[] = [
  {
    id: 'u-admin',
    username: 'admin',
    password: 'password123',
    role: 'admin',
    displayName: 'Sophia Carter (Administrator)',
    imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-06-01T08:00:00Z',
  },
  {
    id: 'u-1',
    username: 'elena',
    password: 'password123',
    role: 'employee',
    displayName: 'Elena Rostova',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-06-10T09:15:00Z',
  },
  {
    id: 'u-2',
    username: 'marcus',
    password: 'password123',
    role: 'employee',
    displayName: 'Marcus Chen',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-06-11T10:30:00Z',
  },
  {
    id: 'u-3',
    username: 'sarah',
    password: 'password123',
    role: 'employee',
    displayName: 'Sarah Jenkins',
    imageUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-06-12T11:00:00Z',
  },
];

// Helper to generate dates for mock data
const getDateString = (daysAgo: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  // Today's records (Partially completed for simulation)
  {
    id: 'att-1-0',
    userId: 'u-1',
    username: 'elena',
    displayName: 'Elena Rostova',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    date: getDateString(0),
    tapInTime: '08:58:12',
    tapOutTime: null,
    status: 'In Office',
  },
  {
    id: 'att-2-0',
    userId: 'u-2',
    username: 'marcus',
    displayName: 'Marcus Chen',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    date: getDateString(0),
    tapInTime: '09:05:43',
    tapOutTime: '18:02:11',
    status: 'Checked Out',
    workedDuration: '8h 56m',
  },
  // Yesterday's records (All completed)
  {
    id: 'att-1-1',
    userId: 'u-1',
    username: 'elena',
    displayName: 'Elena Rostova',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    date: getDateString(1),
    tapInTime: '08:54:33',
    tapOutTime: '17:35:10',
    status: 'Checked Out',
    workedDuration: '8h 40m',
  },
  {
    id: 'att-2-1',
    userId: 'u-2',
    username: 'marcus',
    displayName: 'Marcus Chen',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    date: getDateString(1),
    tapInTime: '09:12:00',
    tapOutTime: '18:15:55',
    status: 'Checked Out',
    workedDuration: '9h 3m',
  },
  {
    id: 'att-3-1',
    userId: 'u-3',
    username: 'sarah',
    displayName: 'Sarah Jenkins',
    imageUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    date: getDateString(1),
    tapInTime: '08:45:19',
    tapOutTime: '17:00:00',
    status: 'Checked Out',
    workedDuration: '8h 14m',
  },
  // 2 Days ago records
  {
    id: 'att-1-2',
    userId: 'u-1',
    username: 'elena',
    displayName: 'Elena Rostova',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    date: getDateString(2),
    tapInTime: '08:50:11',
    tapOutTime: '17:45:30',
    status: 'Checked Out',
    workedDuration: '8h 55m',
  },
  {
    id: 'att-3-2',
    userId: 'u-3',
    username: 'sarah',
    displayName: 'Sarah Jenkins',
    imageUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    date: getDateString(2),
    tapInTime: '08:48:22',
    tapOutTime: '17:02:14',
    status: 'Checked Out',
    workedDuration: '8h 13m',
  },
  // 3 Days ago records
  {
    id: 'att-1-3',
    userId: 'u-1',
    username: 'elena',
    displayName: 'Elena Rostova',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    date: getDateString(3),
    tapInTime: '09:02:00',
    tapOutTime: '18:00:00',
    status: 'Checked Out',
    workedDuration: '8h 58m',
  },
  {
    id: 'att-2-3',
    userId: 'u-2',
    username: 'marcus',
    displayName: 'Marcus Chen',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    date: getDateString(3),
    tapInTime: '08:55:00',
    tapOutTime: '17:50:00',
    status: 'Checked Out',
    workedDuration: '8h 55m',
  },
];
