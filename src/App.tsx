/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { INITIAL_USERS, INITIAL_ATTENDANCE } from './initialData';
import { User, AttendanceRecord, ToastMessage } from './types';
import LoginScreen from './components/LoginScreen';
import UserDashboard from './components/UserDashboard';
import AdminPanel from './components/AdminPanel';
import NotificationToast from './components/NotificationToast';
import {
  seedInitialDataIfEmpty,
  subscribeUsers,
  subscribeAttendance,
  saveUserToFirestore,
  deleteUserFromFirestore,
  saveAttendanceToFirestore
} from './lib/services';

export default function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('chronosync_current_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing logged user', e);
      }
    }
    return null;
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // 1. Initial Seeding and Database Subscriptions
  useEffect(() => {
    async function initDb() {
      // Seed first if empty
      await seedInitialDataIfEmpty(INITIAL_USERS, INITIAL_ATTENDANCE);
      
      // Subscribe to real-time Users collection
      const unsubscribeUsers = subscribeUsers((fetchedUsers) => {
        setUsers(fetchedUsers);
      });

      // Subscribe to real-time Attendance collection
      const unsubscribeAttendance = subscribeAttendance((fetchedRecords) => {
        setAttendanceRecords(fetchedRecords);
        setLoading(false);
      });

      return () => {
        unsubscribeUsers();
        unsubscribeAttendance();
      };
    }

    initDb().catch((err) => {
      console.error('Failed to initialize Firestore connection:', err);
      // Fallback local assignments if network fails or rules are blocky
      setUsers(INITIAL_USERS);
      setAttendanceRecords(INITIAL_ATTENDANCE);
      setLoading(false);
    });
  }, []);

  // 2. Synchronize current active user session
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('chronosync_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('chronosync_current_user');
    }
  }, [currentUser]);

  // 3. Custom Premium Notification System (No Alert constraints)
  const showToast = (
    title: string,
    message: string,
    type: 'success' | 'error' | 'warning' | 'info' = 'info'
  ) => {
    const newToast: ToastMessage = {
      id: `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      type,
      title,
      message,
    };
    setToasts((prev) => [...prev, newToast]);

    // Auto dismiss after 5 seconds
    setTimeout(() => {
      dismissToast(newToast.id);
    }, 5000);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Helper: Format hours and minutes duration calculation
  const calculatePassedDuration = (startTimeStr: string, endTimeStr: string): string => {
    try {
      const [sh, sm, ss] = startTimeStr.split(':').map(Number);
      const [eh, em, es] = endTimeStr.split(':').map(Number);

      const startSecs = sh * 3600 + sm * 60 + (ss || 0);
      const endSecs = eh * 3600 + em * 60 + (es || 0);

      let diffSecs = endSecs - startSecs;
      if (diffSecs < 0) diffSecs = 0; // Guard

      const hours = Math.floor(diffSecs / 3600);
      const minutes = Math.floor((diffSecs % 3600) / 60);

      return `${hours}h ${minutes}m`;
    } catch (e) {
      return '0h 0m';
    }
  };

  // 4. Tap In Action Trigger with Firestore save
  const handleTapIn = async () => {
    if (!currentUser) return;

    const todayStr = new Date().toISOString().split('T')[0];
    const existingRec = attendanceRecords.find(
      (r) => r.userId === currentUser.id && r.date === todayStr
    );

    if (existingRec && existingRec.tapInTime) {
      showToast('Action Denied', 'Your 1-time TAP IN check has already been stamped for today.', 'warning');
      return;
    }

    const now = new Date();
    const timeFormatted = now.toTimeString().split(' ')[0]; // HH:mm:ss

    const newRecord: AttendanceRecord = {
      id: `att-${currentUser.id}-${todayStr}`,
      userId: currentUser.id,
      username: currentUser.username,
      displayName: currentUser.displayName,
      imageUrl: currentUser.imageUrl,
      date: todayStr,
      tapInTime: timeFormatted,
      tapOutTime: null,
      status: 'In Office',
    };

    try {
      await saveAttendanceToFirestore(newRecord);
      showToast(
        'Transaction Success',
        `Tapped In successfully at ${timeFormatted}. Welcome to your premium workspace!`,
        'success'
      );
    } catch (e) {
      console.error('Error tapping in:', e);
      showToast('Transaction Failed', 'Unable to write stamp to cloud. Please review rules/network.', 'error');
    }
  };

  // 5. Tap Out Action Trigger with Firestore save
  const handleTapOut = async () => {
    if (!currentUser) return;

    const todayStr = new Date().toISOString().split('T')[0];
    const todayRecord = attendanceRecords.find(
      (r) => r.userId === currentUser.id && r.date === todayStr
    );

    if (!todayRecord) {
      showToast('Stamps Error', 'No active Tap In registration file was detected for today.', 'error');
      return;
    }

    if (todayRecord.tapOutTime) {
      showToast('Action Locked', 'Your 1-time TAP OUT exit registration is already stamped and finalized.', 'warning');
      return;
    }

    const now = new Date();
    const timeFormatted = now.toTimeString().split(' ')[0]; // HH:mm:ss

    const updatedRecord: AttendanceRecord = {
      ...todayRecord,
      tapOutTime: timeFormatted,
      workedDuration: calculatePassedDuration(todayRecord.tapInTime || '09:00:00', timeFormatted),
      status: 'Checked Out',
    };

    try {
      await saveAttendanceToFirestore(updatedRecord);
      showToast(
        'Shift Complete',
        `Tapped Out successfully at ${timeFormatted}. Your shift record is finalized.`,
        'success'
      );
    } catch (e) {
      console.error('Error tapping out:', e);
      showToast('Transaction Failed', 'Unable to log exit stamp. Please try again.', 'error');
    }
  };

  // 6. Admin Panel User Creation (Supports "username password and image only" constraint)
  const handleAddNewUser = (
    username: string,
    password: string,
    displayName: string,
    imageUrl: string
  ): boolean => {
    // Check duplication locally first
    const taken = users.some((u) => u.username.toLowerCase() === username.toLowerCase());
    if (taken) {
      showToast('Username Taken', `The username @${username} is already registered.`, 'error');
      return false;
    }

    const newUser: User = {
      id: `u-${Date.now()}`,
      username: username.toLowerCase(),
      password,
      displayName,
      imageUrl,
      role: 'employee',
      createdAt: new Date().toISOString(),
    };

    saveUserToFirestore(newUser)
      .then(() => {
        showToast(
          'Roster Expanded',
          `Employee profile ${displayName} registered successfully to Cloud Firestore!`,
          'success'
        );
      })
      .catch((err) => {
        console.error('Error creating user:', err);
        showToast('Creation Failed', 'Failed to save employee profile to Firestore.', 'error');
      });

    return true;
  };

  // 7. Admin Panel User Deletion
  const handleDeleteUser = async (userId: string) => {
    try {
      await deleteUserFromFirestore(userId);
      showToast('Record Purged', 'User profile removed securely from Firestore.', 'success');
    } catch (e) {
      console.error('Error deleting user:', e);
      showToast('Purge Failed', 'Unable to complete user profile deletion.', 'error');
    }
  };

  // 8. Logout handling
  const handleLogout = () => {
    setCurrentUser(null);
    showToast('Logged Out', 'Your session of Chronosync has been closed safely.', 'info');
  };

  // 9. Sync updated currentUser data if we are logged in and the remote profile of employee/admin changes
  useEffect(() => {
    if (currentUser && users.length > 0) {
      const dbMatch = users.find((u) => u.id === currentUser.id);
      if (dbMatch && JSON.stringify(dbMatch) !== JSON.stringify(currentUser)) {
        setCurrentUser(dbMatch);
      }
    }
  }, [users]);

  return (
    <div id="app-root" className="min-h-screen bg-slate-950 font-sans antialiased text-slate-100 flex flex-col justify-between">
      
      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-slate-950 z-[100] flex flex-col items-center justify-center gap-3">
          <div className="h-10 w-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
          <span className="text-xs text-slate-400 font-mono tracking-widest uppercase">Initializing Secure Cloud...</span>
        </div>
      )}

      {/* Route Manager Panels */}
      {!loading && (
        <div className="flex-1 flex flex-col justify-between">
          {!currentUser ? (
            <LoginScreen
              onLoginSuccess={setCurrentUser}
              users={users}
              showToast={showToast}
            />
          ) : currentUser.role === 'admin' ? (
            <AdminPanel
              currentUser={currentUser}
              users={users}
              attendanceRecords={attendanceRecords}
              onAddUser={handleAddNewUser}
              onDeleteUser={handleDeleteUser}
              onLogout={handleLogout}
              showToast={showToast}
            />
          ) : (
            <UserDashboard
              currentUser={currentUser}
              attendanceRecords={attendanceRecords}
              onTapIn={handleTapIn}
              onTapOut={handleTapOut}
              onLogout={handleLogout}
            />
          )}
        </div>
      )}

      {/* Floating Global Custom Alerts System */}
      <NotificationToast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
