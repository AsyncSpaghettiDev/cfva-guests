import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
  getDoc,
  doc,
} from 'firebase/firestore';
import { db } from '../client';
import type { Visit, Visitor } from '@/lib/types';

/**
 * Fetches a visit's associated visitor data.
 * Firestore doesn't support relational joins, so we fetch each visitor doc.
 */
async function hydrateVisitWithVisitor(visit: Visit): Promise<Visit> {
  try {
    const visitorDoc = await getDoc(doc(db, 'visitors', visit.visitor_id));
    if (visitorDoc.exists()) {
      visit.visitors = { id: visitorDoc.id, ...visitorDoc.data() } as Visitor;
    }
  } catch (err) {
    console.error('Error fetching visitor for visit:', err);
  }
  return visit;
}

export const getTodayVisits = async (): Promise<Visit[]> => {
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

  const visitsRef = collection(db, 'visits');
  const q = query(
    visitsRef,
    where('visit_date', '>=', startOfDay.toISOString()),
    where('visit_date', '<', endOfDay.toISOString()),
    orderBy('visit_date', 'desc')
  );

  const snapshot = await getDocs(q);
  const visits = snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  })) as Visit[];

  // Hydrate each visit with its visitor data
  const hydratedVisits = await Promise.all(visits.map(hydrateVisitWithVisitor));
  return hydratedVisits;
};

export const getAllVisits = async (): Promise<Visit[]> => {
  const visitsRef = collection(db, 'visits');
  const q = query(visitsRef, orderBy('visit_date', 'desc'));

  const snapshot = await getDocs(q);
  const visits = snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  })) as Visit[];

  const hydratedVisits = await Promise.all(visits.map(hydrateVisitWithVisitor));
  return hydratedVisits;
};
