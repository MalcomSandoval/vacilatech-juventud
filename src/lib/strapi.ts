/**
 * strapi.ts — Cliente centralizado para consumir la API de Strapi
 * Vacílate la Juventud · Alcaldía de Galapa
 */

import type {
  StrapiResponse,
  News,
  Event,
  Opportunity,
  Entrepreneurship,
} from "../types";

const STRAPI_URL = import.meta.env.PUBLIC_STRAPI_URL ?? "http://localhost:1337";
const STRAPI_TOKEN = import.meta.env.STRAPI_API_TOKEN ?? "";

// ─── FETCH BASE ────────────────────────────────────────────
async function strapiGet<T>(
  endpoint: string,
  params: Record<string, string> = {}
): Promise<T> {
  const url = new URL(`${STRAPI_URL}/api/${endpoint}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${STRAPI_TOKEN}`,
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    throw new Error(`Strapi error ${res.status}: ${await res.text()}`);
  }

  return res.json();
}

// ─── NOTICIAS ──────────────────────────────────────────────
export async function getNoticias(
  categoria?: string,
  page = 1,
  pageSize = 9
): Promise<StrapiResponse<News[]>> {
  const params: Record<string, string> = {
    "pagination[page]": String(page),
    "pagination[pageSize]": String(pageSize),
    "populate[imagen][fields]": "url,alternativeText",
    "sort": "publishedAt:desc",
  };

  if (categoria && categoria !== "Todas") {
    params["filters[categoria][$eq]"] = categoria;
  }

  return strapiGet<StrapiResponse<News[]>>("noticias", params);
}

export async function getNoticiaBySlug(slug: string): Promise<StrapiResponse<News[]>> {
  return strapiGet<StrapiResponse<News[]>>("noticias", {
    "filters[slug][$eq]": slug,
    "populate[imagen][fields]": "url,alternativeText",
  });
}

// ─── EVENTOS (PÁRCHATE) ────────────────────────────────────
export async function getEventos(
  categoria?: string
): Promise<StrapiResponse<Event[]>> {
  const params: Record<string, string> = {
    "populate[imagen][fields]": "url,alternativeText",
    "sort": "fecha_inicio:asc",
  };

  if (categoria && categoria !== "Todos") {
    params["filters[categoria][$eq]"] = categoria;
  }

  // Solo eventos futuros
  const today = new Date().toISOString();
  params["filters[fecha_inicio][$gte]"] = today;

  return strapiGet<StrapiResponse<Event[]>>("eventos", params);
}

// ─── OPORTUNIDADES ─────────────────────────────────────────
export async function getOportunidades(): Promise<StrapiResponse<Opportunity[]>> {
  const today = new Date().toISOString().split("T")[0];
  return strapiGet<StrapiResponse<Opportunity[]>>("oportunidades", {
    "filters[fecha_cierre][$gte]": today,
    "sort": "fecha_cierre:asc",
  });
}

// ─── EMPRENDIMIENTOS ───────────────────────────────────────
export async function getEmprendimientos(): Promise<StrapiResponse<Entrepreneurship[]>> {
  return strapiGet<StrapiResponse<Entrepreneurship[]>>("emprendimientos", {
    "filters[activo][$eq]": "true",
    "populate[logo][fields]": "url,alternativeText",
    "sort": "nombre:asc",
  });
}

// ─── MUTACIONES (desde cliente) ────────────────────────────
export async function postReaccion(
  noticiaId: number,
  tipo: "me_gusta" | "fuego",
  ipFingerprint: string
): Promise<{ data: { id: number } }> {
  const res = await fetch(`${STRAPI_URL}/api/reacciones`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      data: {
        noticia: noticiaId,
        tipo,
        ip_fingerprint: ipFingerprint,
      },
    }),
  });
  if (!res.ok) throw new Error(`Error reacción: ${res.status}`);
  return res.json();
}

export async function deleteReaccion(reaccionId: number): Promise<void> {
  await fetch(`${STRAPI_URL}/api/reacciones/${reaccionId}`, { method: "DELETE" });
}

export async function postSuscriptor(
  nombre: string,
  email: string
): Promise<{ data: { id: number } }> {
  const res = await fetch(`${STRAPI_URL}/api/suscriptores`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      data: {
        nombre,
        email,
        activo: true,
        fecha_suscripcion: new Date().toISOString(),
      },
    }),
  });
  if (!res.ok) throw new Error(`Error suscripción: ${res.status}`);
  return res.json();
}

export async function postAsistencia(
  eventoId: number,
  nombre: string,
  email: string,
  telefono?: string
): Promise<{ data: { id: number } }> {
  const res = await fetch(`${STRAPI_URL}/api/asistencias`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      data: {
        evento: eventoId,
        nombre,
        email,
        telefono: telefono ?? null,
        confirmada: true,
      },
    }),
  });
  if (!res.ok) throw new Error(`Error asistencia: ${res.status}`);
  return res.json();
}

// ─── BUILD URL de imágenes ─────────────────────────────────
export function getStrapiImageUrl(relativePath: string): string {
  if (!relativePath) return "/images/placeholder.webp";
  if (relativePath.startsWith("http")) return relativePath;
  return `${STRAPI_URL}${relativePath}`;
}
