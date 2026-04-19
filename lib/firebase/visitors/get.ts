import {
  collection,
  getDocs,
  getDoc,
  doc,
  orderBy,
  query,
} from 'firebase/firestore';
import { db } from '../client';
import type { Visitor } from '@/lib/types';

export const getAllVisitors = async (): Promise<Visitor[]> => {
  console.log('Getting visitors');
  const visitorsRef = collection(db, 'visitors');
  const q = query(visitorsRef, orderBy('nombre', 'asc'));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  })) as Visitor[];
};

export const getVisitorById = async (id: string): Promise<Visitor> => {
  const docRef = doc(db, 'visitors', id);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    throw new Error(`Visitor with id ${id} not found`);
  }

  return { id: docSnap.id, ...docSnap.data() } as Visitor;
};
