# ADR 0001 : Monolithe modulaire en monorepo

- Statut : accepté (registre des arbitrages, section 1)
- Date : 2026-11-28

## Contexte

MVP à livrer rapidement par une petite équipe, avec des transactions fortes entre produits, mouvements, alertes et audit.

## Options

1. Microservices.
2. Monolithe modulaire, frontend séparé.

## Décision

Option 2 : une API Express unique organisée en modules métier, un frontend React séparé, un package `shared` limité aux éléments réellement partagés (validation, décimales, formatage, codes d'erreur), en npm Workspaces.

## Justification

Transactions locales PostgreSQL simples et sûres, exploitation simplifiée, évolution possible vers des services si un besoin démontré apparaît.
