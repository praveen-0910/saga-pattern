# Saga Pattern: 3D Interactive Visualizer

A premium, interactive, 3D storytelling experience built with React and Framer Motion to explain the **Saga Pattern** for distributed transactions.

## 🚀 Live Demo
**[https://saga-pattern.netlify.app/](https://saga-pattern.netlify.app/)**

## Overview
This visualizer breaks down the massive problem of data consistency in microservices and demonstrates how the Saga Pattern (Orchestration) solves it using Compensating Transactions.

**Features:**
*   **Story-Driven Flow:** Walks users through the evolution from a Monolith to Microservices, the inevitable failure state, and the Saga solution.
*   **3D Isometric UI:** A sleek, glassmorphic 3D architecture grid with floating nodes.
*   **Animated Particles:** Vector SVG paths with real-time glowing particles using `framer-motion` to symbolize network requests and database commits.
*   **Compensating Commands:** Visualizes the "Undo" process by firing particles backwards from the Orchestrator to undo previous steps when a transaction fails.

## Tech Stack
*   React (Vite)
*   Framer Motion
*   Vanilla CSS (Custom 3D Isometric transforms)

## Run Locally
```bash
npm install
npm run dev
```
