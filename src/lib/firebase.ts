/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "plucky-deployment-prwfn",
  appId: "1:315988299095:web:dbe8a56a105a0c42dac212",
  apiKey: "AIzaSyDF4YMyC0MXV6yINlKNgZ5UH2E-t_LzJ-4",
  authDomain: "plucky-deployment-prwfn.firebaseapp.com",
  storageBucket: "plucky-deployment-prwfn.firebasestorage.app",
  messagingSenderId: "315988299095"
};

const app = initializeApp(firebaseConfig);

// Use custom firestoreDatabaseId if specified, otherwise default
const databaseId = "ai-studio-3d2ef24d-6c98-46f7-8ccb-4d5b6ba9d00c";
export const db = getFirestore(app, databaseId);
