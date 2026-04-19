import { collection, addDoc, writeBatch, doc } from 'firebase/firestore';
import { db } from '../client';
import type { Visit, NewVisit } from '@/lib/types';

export const createVisit = async (visit: NewVisit): Promise<Visit> => {
  const visitsRef = collection(db, 'visits');
  const created_at = new Date().toISOString();
  const docRef = await addDoc(visitsRef, {
    ...visit,
    created_at,
  });

  return {
    id: docRef.id,
    ...visit,
    created_at,
  };
};

export const createVisits = async (visits: NewVisit[]): Promise<Visit[]> => {
  const batch = writeBatch(db);
  const results: Visit[] = [];

  for (const visit of visits) {
    const docRef = doc(collection(db, 'visits'));
    const created_at = new Date().toISOString();
    batch.set(docRef, {
      ...visit,
      created_at,
    });
    results.push({
      id: docRef.id,
      ...visit,
      created_at,
    });
  }

  await batch.commit();
  return results;
};
