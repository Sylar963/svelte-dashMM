# Gemini Instructions - Frontend Focus & Project Context

You are an AI assistant focusing on **Frontend Development** for the **Thalex Modular Trading Dashboard (Sveltemm)**. This project is a high-performance, premium dashboard designed for monitoring and managing complex trading strategies across multiple exchanges.

## Project Overview
The dashboard provides real-time market data visualization, portfolio management, and strategy simulation. It is built to handle high-frequency data updates with a focus on visual excellence and technical precision.

## Core Stack & Architecture
- **Framework**: SvelteKit 2.0 / Svelte 5 (utilizing **Runes** for state management: `$state`, `$derived`, `$effect`).
- **Language**: TypeScript (Strict mode enabled).
- **Styling**: Vanilla CSS with PostCSS (focused on performance and custom glassmorphism).
- **Architecture**: **Clean Architecture** (Layered):
  - `lib/core/domain`: Entities and Repository Interfaces (e.g., `OhlcvData`, `PortfolioSummary`).
  - `lib/application/services & stores`: Business logic orchestration and Svelte 5 state management.
  - `lib/infrastructure/api & websocket`: Concrete implementations for fetching data from the Python backend.
  - `lib/presentation/components & features`: Atomic UI elements and complex widgets like `TradingChart`.

## Key Features
- **Advanced Charting**: `TradingChart.svelte` using Lightweight Charts (or D3-based LayerChart). Supports Candlestick, Tick, and Volume modes with custom indicators like **VAMP**.
- **Portfolio Management**: Real-time tracking of Equity, PnL, and Positions across multiple venues (Thalex, Bybit, Binance, Hyperliquid).
- **Venue Integration**: Unified interface for switching between different project IDs and exchange venues.
- **Simulation Engine**: Frontend controls for starting/stopping simulations and visualizing historical performance.
- **Bot Control**: Real-time bot parameter updates and status monitoring.

## Design Philosophy: "Glassmorphism"
- **Aesthetic**: Night-mode, translucent panels, subtle blurs (`backdrop-filter`), and vibrant "neon" accents (`#00ff88` for success, etc.).
- **Typography**: Modern, sans-serif fonts (e.g., Inter, Montserrat).
- **Responsiveness**: Pixel-perfect layout across desktop and high-resolution monitors.

## Development Rules
1.  **Strict Frontend Scope**: Responsibility is limited to the SvelteKit dashboard. Avoid modifying the Python backend (`Thalex_modular`) unless coordinating on API signatures.
2.  **API Coordination**: 
    - Verify parameter casing (e.g., `projectId` vs `project_id`) when data mismatches occur.
    - Treat the backend as the data source; if UI shows $0 or stale data, verify the request first, then document the backend discrepancy.
3.  **Svelte 5 Patterns**: Use Runes for all new state logic. Avoid legacy Svelte 4 store patterns where possible.
4.  **No Placeholder Data**: Implement real data wiring. Use `generate_image` tool for UI assets if needed, but not for core data display.

## Current Workspace Context
- **Workspace**: `/home/aladhimainwin/svelte-dashMM`
- **Main App Entry**: `/home/aladhimainwin/svelte-dashMM/Sveltemm`
- **Active Dev Area**: Refining `TradingChart` performance, stabilizing Bybit portfolio data, and enhancing simulation feedback loops.
