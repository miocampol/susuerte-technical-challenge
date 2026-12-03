# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite (JavaScript), plain CSS with tokens, no UI library. vite-plugin-pwa for offline, Vitest for logic tests. Chosen by the user; it lives in `entrega-B/`.

## Users

Customers of Susuerte S.A. (Caldas, Colombia), of all ages and many from small municipalities. Most visit from a phone, sometimes on a slow connection. They come to (1) learn everything they can do at a Susuerte point, (2) find the nearest point, or (3) apply to become an ally / commercial advisor.

Secondary audience: Susuerte's development team, who grade this page as an internship technical test (Ruta B) and then discuss it with the author. They judge it as if it shipped, so visible craft and technique count.

## Product Purpose

A single page, "Servicios y puntos de venta", for Susuerte's marketing team. It shows the service portfolio, lets visitors search points of sale by municipality without reloading, and collects ally applications through a validated form. Success: a visitor finds a service or a point within seconds, or submits a valid application.

## Positioning

It is Susuerte's own network: chance, lotteries, Baloto, giros, payments, recargas, SOAT and more, at neighborhood points across Caldas. The page ties "what can I do" directly to "where can I do it, and is it open now".

## Operating Context

Phones on mobile data in small towns. People often check while on the move, deciding which point to walk to. The ally form is filled out on a phone.

## Capabilities and Constraints

- Data comes from `servicios.json` (9 services, categories: Juegos, Pagos y recaudos, Servicios financieros, Seguros; a `nuevo` flag) and `puntos-de-venta.json` (10 fictitious points: municipio, dirección, horario string, list of service ids). The data is fetched at runtime.
- Required sections (brief): header with menu (Servicios · Puntos de venta · Sé nuestro aliado; hamburger on mobile), hero with the exact copy, services with a category filter and a "Nuevo" tag, points with search/selector by municipality, the ally form, and a footer with the responsible-gambling notice and "© 2026 Susuerte S.A.".
- Form rules: all fields required; cédula 6–10 digits; valid email; celular 10 digits starting with 3; municipality from a list; local comercial sí/no; mandatory data-processing consent (Ley 1581 de 2012). Errors show next to each field without reloading. On success: a confirmation and a cleared form. No server submission.
- Value-adds chosen by the user: service→points cross-filter, an "Abierto ahora" status computed from the horario, offline/PWA, and "Cómo llegar" + share.
- The page must be lightweight and have large touch targets.

## Brand Commitments

- Colors from the brief: Azul Susuerte `#1D3A8F` (main), Amarillo Susuerte `#F5C400` (accent), backgrounds `#FFFFFF` / `#F4F6FB`, text `#222222`.
- Typography: a legible Google Font (the brief suggests Poppins or Nunito).
- The official Susuerte logo and Lucky (the rabbit mascot), taken from susuerte.com as the brief allows.
- Voice: friendly, local Colombian Spanish, short direct CTAs ("Juega ya", "Paga ya"). Taglines seen on the real site: "Siempre te da más", "Facilitamos tu vida".
- The page must look like part of Susuerte's own product family (susuerte.com, servicios.susuerte.com). Binding, per the user.
- To avoid: casino/flashy energy, cold corporate/bank feel, generic template look, and anything too heavy or busy for low-end phones.

## Evidence on Hand

- Brief and data: `/home/mangelo/Documentos/Prueba_tecnica_susuerte/prueba-tecnica-practicantes/caso-web/` (brief.md, servicios.json, puntos-de-venta.json).
- Logo and Lucky images from susuerte.com, saved in `entrega-B/public/img/`.
- Points, addresses and phone numbers are fictitious. No real testimonials, stats, or ally benefits figures exist, so none may be invented.

## Product Principles

1. Answer the two questions (what / where) faster than any other page could.
2. Phone-first and data-light: every byte and every tap has to earn its place.
3. Friendly and trustworthy: Susuerte's warmth, with responsible gambling always visible.
4. Every interaction works without reloading and degrades gracefully offline.

## Accessibility & Inclusion

All ages, including older adults: large text and touch targets, AA contrast, real labels, errors announced next to fields, full keyboard support, and respect for reduced motion.
