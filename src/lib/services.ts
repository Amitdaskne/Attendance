/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  deleteDoc,
  query,
  onSnapshot,
  orderBy
} from 'firebase/firestore';
import { db } from './firebase';
import { User, AttendanceRecord } from '../types';

// Collection references
const USERS_COLL = 'users';
const ATTENDANCE_COLL = 'attendance';
const CONFIG_COLL = 'config';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Seeds initial users if collection is empty
 */
export async function seedInitialDataIfEmpty(initialUsers: User[], initialAttendance: AttendanceRecord[]) {
  try {
    let usersSnap;
    try {
      usersSnap = await getDocs(collection(db, USERS_COLL));
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, USERS_COLL);
      return;
    }

    if (usersSnap && usersSnap.empty) {
      console.log('Seeding initial users to Firestore...');
      for (const u of initialUsers) {
        try {
          await setDoc(doc(db, USERS_COLL, u.id), u);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `${USERS_COLL}/${u.id}`);
        }
      }
    }

    let attSnap;
    try {
      attSnap = await getDocs(collection(db, ATTENDANCE_COLL));
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, ATTENDANCE_COLL);
      return;
    }

    if (attSnap && attSnap.empty) {
      console.log('Seeding initial attendance records to Firestore...');
      for (const a of initialAttendance) {
        try {
          await setDoc(doc(db, ATTENDANCE_COLL, a.id), a);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `${ATTENDANCE_COLL}/${a.id}`);
        }
      }
    }
  } catch (error) {
    console.error('Error seeding data:', error);
  }
}

/**
 * Subscribe to all users in Firestore
 */
export function subscribeUsers(callback: (users: User[]) => void) {
  const q = query(collection(db, USERS_COLL));
  return onSnapshot(q, (snapshot) => {
    const fetchedUsers: User[] = [];
    snapshot.forEach((docSnap) => {
      fetchedUsers.push(docSnap.data() as User);
    });
    callback(fetchedUsers);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, USERS_COLL);
  });
}

/**
 * Subscribe to all attendance records in Firestore
 */
export function subscribeAttendance(callback: (records: AttendanceRecord[]) => void) {
  const q = query(collection(db, ATTENDANCE_COLL), orderBy('date', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const records: AttendanceRecord[] = [];
    snapshot.forEach((docSnap) => {
      records.push(docSnap.data() as AttendanceRecord);
    });
    callback(records);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, ATTENDANCE_COLL);
  });
}

/**
 * Add or update a user profile
 */
export async function saveUserToFirestore(user: User) {
  try {
    await setDoc(doc(db, USERS_COLL, user.id), user);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${USERS_COLL}/${user.id}`);
  }
}

/**
 * Delete user profile from Firestore and optionally their attendance logs
 */
export async function deleteUserFromFirestore(userId: string) {
  try {
    await deleteDoc(doc(db, USERS_COLL, userId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${USERS_COLL}/${userId}`);
  }
}

/**
 * Save or update transaction record of attendance
 */
export async function saveAttendanceToFirestore(record: AttendanceRecord) {
  try {
    await setDoc(doc(db, ATTENDANCE_COLL, record.id), record);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${ATTENDANCE_COLL}/${record.id}`);
  }
}

/**
 * Manage Cloudinary Credentials
 */
export interface CloudinaryConfig {
  cloudName: string;
  uploadPreset: string;
}

export async function getCloudinaryConfig(): Promise<CloudinaryConfig | null> {
  try {
    const docSnap = await getDoc(doc(db, CONFIG_COLL, 'cloudinary'));
    if (docSnap.exists()) {
      return docSnap.data() as CloudinaryConfig;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${CONFIG_COLL}/cloudinary`);
  }
  return null;
}

export async function saveCloudinaryConfig(config: CloudinaryConfig) {
  try {
    await setDoc(doc(db, CONFIG_COLL, 'cloudinary'), config);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${CONFIG_COLL}/cloudinary`);
  }
}

/**
 * Uploads file to Cloudinary utilizing client-side unsigned upload preset
 */
export async function uploadToCloudinary(
  fileBase64OrBlob: string | Blob,
  config: CloudinaryConfig
): Promise<string> {
  const url = `https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`;
  const formData = new FormData();
  formData.append('file', fileBase64OrBlob);
  formData.append('upload_preset', config.uploadPreset);

  const res = await fetch(url, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Cloudinary error: ${errText || res.statusText}`);
  }

  const data = await res.json();
  return data.secure_url;
}
