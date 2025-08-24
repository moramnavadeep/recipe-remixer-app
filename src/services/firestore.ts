"use server";

import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp, query, where, orderBy, getDocs } from "firebase/firestore";

export async function saveActivity(userId: string, activity: { type: string; data: any }) {
  if (!userId) {
    console.error("User ID is missing, cannot save activity.");
    return;
  }
  try {
    const activityCollection = collection(db, `users/${userId}/activity`);
    await addDoc(activityCollection, {
      ...activity,
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error writing activity to Firestore: ", error);
    throw new Error("Could not save user activity.");
  }
}

export async function getActivity(userId: string) {
  if (!userId) {
    console.error("User ID is missing, cannot get activity.");
    return [];
  }
  try {
    const activityCollection = collection(db, `users/${userId}/activity`);
    const q = query(activityCollection, orderBy("timestamp", "desc"));
    const querySnapshot = await getDocs(q);
    const activities = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return activities;
  } catch (error) {
    console.error("Error fetching activity from Firestore: ", error);
    throw new Error("Could not fetch user activity.");
  }
}
