// Firestore rules tests. Run with: npm run test:rules
// (starts the Firestore emulator; needs Java 21+).
import { readFileSync } from 'node:fs';
import { test, before, after, beforeEach } from 'node:test';
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection } from 'firebase/firestore';

let env;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-class-tracker',
    firestore: { rules: readFileSync(new URL('../firebase.rules', import.meta.url), 'utf8') },
  });
});

after(async () => {
  await env?.cleanup();
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'users/coach'), { email: 'coach@example.com', role: 'admin' });
    await setDoc(doc(db, 'users/kid'), { email: 'kid@example.com', role: 'student' });
    await setDoc(doc(db, 'students/s1'), { name: 'Student One', notificationEmail: 'p@example.com' });
    await setDoc(doc(db, 'purchases/p1'), { studentId: 's1', classesPurchased: 10 });
    await setDoc(doc(db, 'attendances/a1'), { studentId: 's1' });
  });
});

const as = (uid) => env.authenticatedContext(uid).firestore();

test('admin can read and change student records', async () => {
  const db = as('coach');
  await assertSucceeds(getDocs(collection(db, 'students')));
  await assertSucceeds(getDoc(doc(db, 'purchases/p1')));
  await assertSucceeds(setDoc(doc(db, 'attendances/a2'), { studentId: 's1' }));
  await assertSucceeds(updateDoc(doc(db, 'students/s1'), { name: 'Renamed' }));
  await assertSucceeds(deleteDoc(doc(db, 'purchases/p1')));
});

test('a freshly signed-up account cannot see or change any student data', async () => {
  // Anyone can create an account on the Register page.
  const db = as('stranger');
  await assertFails(getDocs(collection(db, 'students')));
  await assertFails(getDoc(doc(db, 'purchases/p1')));
  await assertFails(getDocs(collection(db, 'attendances')));
  await assertFails(deleteDoc(doc(db, 'students/s1')));
  await assertFails(setDoc(doc(db, 'purchases/p9'), { studentId: 's1', classesPurchased: 99 }));
});

test('a student account cannot read other records or the user list', async () => {
  const db = as('kid');
  await assertFails(getDocs(collection(db, 'students')));
  await assertFails(getDocs(collection(db, 'users')));
  await assertFails(getDoc(doc(db, 'users/coach')));
  await assertSucceeds(getDoc(doc(db, 'users/kid')));
});

test('sign-up can only create a student profile for itself', async () => {
  const db = as('newbie');
  await assertFails(setDoc(doc(db, 'users/newbie'), { email: 'n@example.com', role: 'admin' }));
  await assertFails(setDoc(doc(db, 'users/someone-else'), { email: 'n@example.com', role: 'student' }));
  await assertSucceeds(setDoc(doc(db, 'users/newbie'), { email: 'n@example.com', role: 'student' }));
});

test('a student cannot promote itself to admin', async () => {
  const db = as('kid');
  await assertFails(updateDoc(doc(db, 'users/kid'), { role: 'admin' }));
  await assertSucceeds(updateDoc(doc(db, 'users/kid'), { displayName: 'Kid' }));
});

test('signed-out visitors get nothing', async () => {
  const db = env.unauthenticatedContext().firestore();
  await assertFails(getDocs(collection(db, 'students')));
  await assertFails(getDoc(doc(db, 'users/coach')));
});
