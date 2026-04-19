import { collection, addDoc, writeBatch, doc } from 'firebase/firestore';
import { db } from '../client';
import type { Visitor, NewVisitorForm } from '@/lib/types';

export const createVisitor = async (visitor: NewVisitorForm): Promise<Visitor> => {
  const visitorsRef = collection(db, 'visitors');
  const created_at = new Date().toISOString();

  // Strip empty telefono so it's not stored as ""
  const data: Record<string, unknown> = {
    nombre: visitor.nombre,
    estado_civil: visitor.estado_civil,
    como_se_entero: visitor.como_se_entero,
    created_at,
  };
  if (visitor.telefono) {
    data.telefono = visitor.telefono;
  }

  const docRef = await addDoc(visitorsRef, data);

  return {
    id: docRef.id,
    ...visitor,
    created_at,
  };
};

export const createVisitors = async (visitors: NewVisitorForm[]): Promise<Visitor[]> => {
  const batch = writeBatch(db);
  const results: Visitor[] = [];

  for (const visitor of visitors) {
    const docRef = doc(collection(db, 'visitors'));
    const created_at = new Date().toISOString();

    const data: Record<string, unknown> = {
      nombre: visitor.nombre,
      estado_civil: visitor.estado_civil,
      como_se_entero: visitor.como_se_entero,
      created_at,
    };
    if (visitor.telefono) {
      data.telefono = visitor.telefono;
    }

    batch.set(docRef, data);
    results.push({
      id: docRef.id,
      ...visitor,
      created_at,
    });
  }

  await batch.commit();
  return results;
};
