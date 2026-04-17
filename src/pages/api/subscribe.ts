// src/pages/api/subscribe.ts
// Endpoint SSR de Astro para manejar suscripciones
// Alcaldía de Galapa · Vacílate la Juventud

import type { APIRoute } from "astro";

export const prerender = false; // SSR

const STRAPI_URL   = import.meta.env.PUBLIC_STRAPI_URL ?? "http://localhost:1337";
const STRAPI_TOKEN = import.meta.env.STRAPI_API_TOKEN  ?? "";

export const POST: APIRoute = async ({ request }) => {
  // ── Encabezados CORS básicos ──────────────────────────
  const headers = new Headers({
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
  });

  // ── Parsear body ──────────────────────────────────────
  let body: { nombre?: string; email?: string };
  try {
    body = await request.json();
  } catch {
    return new Response(
      JSON.stringify({ success: false, message: "Cuerpo de petición inválido." }),
      { status: 400, headers }
    );
  }

  const nombre = body.nombre?.trim();
  const email  = body.email?.trim().toLowerCase();

  // ── Validación básica ─────────────────────────────────
  if (!nombre || nombre.length < 2) {
    return new Response(
      JSON.stringify({ success: false, message: "El nombre debe tener al menos 2 caracteres." }),
      { status: 422, headers }
    );
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return new Response(
      JSON.stringify({ success: false, message: "El correo electrónico no es válido." }),
      { status: 422, headers }
    );
  }

  // ── Verificar si ya existe el suscriptor ─────────────
  try {
    const checkRes = await fetch(
      `${STRAPI_URL}/api/suscriptores?filters[email][$eq]=${encodeURIComponent(email)}&fields=id,email`,
      {
        headers: {
          Authorization: `Bearer ${STRAPI_TOKEN}`,
        },
      }
    );

    if (checkRes.ok) {
      const checkData = await checkRes.json() as { data: { id: number }[] };
      if (checkData.data.length > 0) {
        return new Response(
          JSON.stringify({
            success: true,
            message: "¡Ya estás suscrito! Te avisaremos de cada novedad en Galapa.",
          }),
          { status: 200, headers }
        );
      }
    }
  } catch {
    // Si falla la verificación, intentamos crear igual
  }

  // ── Crear suscriptor en Strapi ────────────────────────
  const strapiRes = await fetch(`${STRAPI_URL}/api/suscriptores`, {
    method: "POST",
    headers: {
      "Content-Type":  "application/json",
      "Authorization": `Bearer ${STRAPI_TOKEN}`,
    },
    body: JSON.stringify({
      data: {
        nombre,
        email,
        activo: true,
        fecha_suscripcion: new Date().toISOString(),
      },
    }),
  });

  if (!strapiRes.ok) {
    const err = await strapiRes.text();
    console.error("Strapi error al crear suscriptor:", err);

    // Posible duplicado por constraint único de Strapi
    if (strapiRes.status === 400 && err.includes("unique")) {
      return new Response(
        JSON.stringify({
          success: true,
          message: "¡Ya estás suscrito! Te avisaremos de cada novedad en Galapa.",
        }),
        { status: 200, headers }
      );
    }

    return new Response(
      JSON.stringify({
        success: false,
        message: "No pudimos completar tu suscripción. Intenta de nuevo más tarde.",
      }),
      { status: 500, headers }
    );
  }

  // ── Respuesta exitosa ─────────────────────────────────
  return new Response(
    JSON.stringify({
      success: true,
      message: "¡Suscripción exitosa! Pronto recibirás las novedades de Galapa.",
    }),
    { status: 201, headers }
  );
};

// Preflight CORS
export const OPTIONS: APIRoute = async () => {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin":  "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
};
