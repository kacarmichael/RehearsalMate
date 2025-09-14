# RehearsalMate (Working title, subject to change)

## Purpose

A tool to help arts directors plan and coordinate rehearsals and gatherings for their respective programs. 

## Use Cases

### Directors

Plan rehearsals, including things such as required attendance and subject matter (Ex. Actors A, B, and C called to practice Act 1 Scene 1 on September 12 at 4PM)

### Participants

Obtain information sent out by the director. Mark any conflicts to communicate back to director.

## Methodology

This app will follow a client/server topology. An external postgres database will be provided for operations, but the code should be structured to allow for plug-n-play with different databases.

The client will be comprised of a UX/UI that changes depending on the role of the user (e.g. director, crew, participant, admin)

The client should be usable across clients and platforms. Starting out, it could be a unified PWA before building specialized builds for certain platforms. 

Operations will be handled via a centralized REST API. 

## Deployment

Assume the database platform already exists, but do not assume the necessary database objects exist. 

For a PWA, deploy the API and web server via docker compose.


