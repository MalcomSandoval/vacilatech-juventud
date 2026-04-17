// ============================================================
// TIPOS DE CONTENIDO — "Vacílate la Juventud" (Alcaldía de Galapa)
// ============================================================

export interface StrapiResponse<T> {
  data: T;
  meta: {
    pagination: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

export interface StrapiItem<T> {
  id: number;
  attributes: T;
}

// ─── CATEGORÍAS DE NOTICIAS ────────────────────────────────
export type NewsCategory = "Cultura" | "Deporte" | "Tecnología" | "Salud" | "Educación" | "General";

// ─── NOTICIA ───────────────────────────────────────────────
export interface NewsAttributes {
  titulo: string;
  extracto: string;
  contenido: string;
  categoria: NewsCategory;
  imagen: { data: StrapiItem<{ url: string; alternativeText: string | null }> };
  publicado_en: string; // ISO date
  es_nuevo: boolean;    // true si fue publicado en los últimos 3 días
  urgente: boolean;
  autor: string;
  reacciones_me_gusta: number;
  reacciones_fuego: number;
  slug: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}
export type News = StrapiItem<NewsAttributes>;

// ─── EVENTO (PÁRCHATE) ────────────────────────────────────
export interface EventAttributes {
  titulo: string;
  descripcion: string;
  fecha_inicio: string;   // ISO datetime
  fecha_fin: string;
  lugar: string;
  imagen: { data: StrapiItem<{ url: string; alternativeText: string | null }> };
  cupo_maximo: number | null;
  inscritos_count: number;
  categoria: "Cultural" | "Deportivo" | "Académico" | "Emprendimiento" | "Otro";
  es_urgente: boolean;
  link_inscripcion: string | null;
  slug: string;
  createdAt: string;
  publishedAt: string | null;
}
export type Event = StrapiItem<EventAttributes>;

// ─── OPORTUNIDAD (BECAS / EMPLEO) ─────────────────────────
export interface OpportunityAttributes {
  titulo: string;
  descripcion: string;
  tipo: "Beca" | "Empleo" | "Pasantía" | "Voluntariado";
  entidad_convocante: string;
  fecha_cierre: string;
  link_postulacion: string;
  requisitos: string;
  es_nueva: boolean;
  createdAt: string;
  publishedAt: string | null;
}
export type Opportunity = StrapiItem<OpportunityAttributes>;

// ─── EMPRENDIMIENTO ────────────────────────────────────────
export interface EntrepreneurshipAttributes {
  nombre: string;
  descripcion: string;
  categoria: "Gastronomía" | "Moda" | "Tecnología" | "Arte" | "Deporte" | "Servicios" | "Otro";
  logo: { data: StrapiItem<{ url: string; alternativeText: string | null }> };
  instagram: string | null;
  whatsapp: string | null;
  email: string | null;
  emprendedor: string;
  activo: boolean;
}
export type Entrepreneurship = StrapiItem<EntrepreneurshipAttributes>;

// ─── SUSCRIPTOR ────────────────────────────────────────────
export interface SubscriberAttributes {
  nombre: string;
  email: string;
  activo: boolean;
  fecha_suscripcion: string;
  preferencias: NewsCategory[];
}
export type Subscriber = StrapiItem<SubscriberAttributes>;

// ─── REACCIÓN ──────────────────────────────────────────────
export interface ReactionAttributes {
  tipo: "me_gusta" | "fuego";
  noticia: { data: StrapiItem<NewsAttributes> };
  usuario_email: string | null; // anónimo si null
  ip_fingerprint: string;
}
export type Reaction = StrapiItem<ReactionAttributes>;

// ─── ASISTENCIA A EVENTO ───────────────────────────────────
export interface AttendanceAttributes {
  evento: { data: StrapiItem<EventAttributes> };
  nombre: string;
  email: string;
  telefono: string | null;
  confirmada: boolean;
}
export type Attendance = StrapiItem<AttendanceAttributes>;
