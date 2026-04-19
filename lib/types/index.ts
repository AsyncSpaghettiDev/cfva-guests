export interface Visitor {
  id: string;
  nombre: string;
  estado_civil: 'soltero' | 'casado';
  telefono?: string;
  como_se_entero: string;
  created_at?: string;
}

export interface Visit {
  id: string;
  visitor_id: string;
  visit_date: string;
  created_at?: string;
  visitors?: Visitor;
}

export interface NewVisitorForm {
  nombre: string;
  estado_civil: 'soltero' | 'casado';
  telefono: string;
  como_se_entero: string;
}

export interface NewVisit {
  visitor_id: string;
  visit_date: string;
}
