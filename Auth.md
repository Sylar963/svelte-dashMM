# Thalex Dashboard: SvelteKit Architecture Plan

This plan outlines the setup for a high-performance, premium dashboard to monitor and manage the Thalex trading bot.

## Design Philosophy
We will use a **"Glassmorphism"** night-mode aesthetic with vibrant accent colors. 

### Clean Architecture Principles
To ensure long-term maintainability, the project will follow a layered architecture:
1. **Domain Layer (Core):** Pure business logic and interfaces (Trades, Positions, Greeks). No dependencies on frameworks or UI.
2. **Application Layer (Services):** Orchestrates data flow between Domain and Infrastructure. Handles state management (Stores).
3. **Infrastructure Layer (Adapters):** Concrete implementations of API clients, WebSockets, and storage.
4. **Presentation Layer (UI):** Svelte components and SvelteKit routes.

**State Management:** Using Svelte 5 "Runes" for reactive, predictable state management.

## Proposed Tech Stack

### Core
| Category | Recommended Tool | Rationale |
| :--- | :--- | :--- |
| **Framework** | SvelteKit 2.0 | Latest version, stable, and uses the modern `@sveltejs/kit` structure. |
| **Language** | TypeScript | Crucial for managing complex trading types and API responses. |
| **Styling** | Vanilla CSS + PostCSS | High-performance, no abstraction overhead for pixel-perfect glassmorphism. |

### Key Libraries
- **Charting:** `LayerChart` (D3-based for Svelte) - Best for PNL curves and custom indicators.
- **Icons:** `lucide-svelte` - Standard, beautiful icon set.
- **State Management:** Svelte Native Stores (or Runes if using Svelte 5).
- **Date Handling:** `date-fns` - Handling timestamps from Thalex/Backtester.
- **Networking:** `Axios` + `EventSource` (for Server-Sent Events/WebSockets).
- **Persistence:** `Zustand` (Svelte version) or `LocalStorage` for user preferences.

## API Requirements (Backend Contract)
The backend (Thalex Modular API) exposes the following endpoints. All timestamps are floating-point Unix timestamps.

### 1. Market Data
| Endpoint | Method | Params | Response Data |
| :--- | :--- | :--- | :--- |
| `/api/v1/market/instruments` | GET | None | List of `{ symbol, type }` (e.g. `BTC-PERPETUAL`, `future`). |
| `/api/v1/market/history/{symbol}` | GET | `start`, `end`, `resolution` (default `1m`) | List of OHLCV: `{ time, open, high, low, close, volume }`. |
| `/api/v1/market/ticker/{symbol}` | GET | `limit` (default `1`) | List of Snapshots: `{ symbol, bid, ask, bid_size, ask_size, last, volume, timestamp }`. |

### 2. Portfolio & Performance
| Endpoint | Method | Description | Response Data |
| :--- | :--- | :--- | :--- |
| `/api/v1/portfolio/summary` | GET | Global account state. | `{ equity, margin_used, margin_available, daily_pnl, unrealized_pnl }` |
| `/api/v1/portfolio/positions` | GET | Active positions. | List of `{ symbol, size, entry_price, mark_price, unrealized_pnl, delta, gamma, theta }` |
| `/api/v1/portfolio/history` | GET | Historical realized PNL. | List of `{ timestamp, pnl }` |

### 3. Simulation Control
| Endpoint | Method | Description | inputs/Outputs |
| :--- | :--- | :--- | :--- |
| `/api/v1/simulation/runs` | GET | List previous runs. | List of `{ run_id, status, start_time, end_time, sharpe, return }` |
| `/api/v1/simulation/start` | POST | Trigger backtest. | Body: `{ start_date, end_date, strategy_config: { ... } }` |

### 4. Configuration
| Endpoint | Method | Description | Data Structure |
| :--- | :--- | :--- | :--- |
| `/api/v1/config` | GET | Get bot params. | `{ spread_factor, hedging_enabled, max_position, model_params }` |
| `/api/v1/config` | PATCH | Update bot params. | Body: `{ spread_factor?, hedging_enabled?, ... }` |

## Deployment Strategy
**Recommendation:**
- **Frontend (SvelteKit):** Deploy on **Vercel**. It offers the best native support for SvelteKit, automatic deployments from Git, and a global edge network.
- **Backend (Python/FastAPI):**
    - **Option A (Simpler/Cloud):** **Railway** or **Render**. These platforms easily host Python services (Dockerized or direct) and support long-running processes (which a trading bot likely needs).
    - **Option B (Control/Cost):** **DigitalOcean Droplet** or **AWS EC2**. Gives you full control over the environment, which is often preferred for high-freq or stable trading bots.
- **Connection:** verify `CORS` settings on the backend to allow your Vercel domain (e.g., `https://your-app.vercel.app`).


## Proposed Directory Structure
```text
src/
├── lib/
│   ├── core/             # Domain Layer: Entities and Repository Interfaces
│   │   ├── domain/       # Business models (Trade, Position)
│   │   └── repositories/ # Interfaces for data access
│   ├── application/      # Application Layer: Services and Use Cases
│   │   ├── services/     # Logic handlers (PNL calculator, Bot controller)
│   │   └── stores/       # Application state (Runes/Stores)
│   ├── infrastructure/   # Infrastructure Layer: Concrete implementations
│   │   ├── api/          # Axios/Rest adapters
│   │   ├── websocket/    # Thalex WS implementation
│   │   └── storage/      # LocalStorage/Persistence adapters
│   ├── presentation/     # Presentation Layer: UI Components
│   │   ├── components/   # Atomic UI elements (Buttons, Glass panels)
│   │   └── features/     # Complex UI widgets (PNL Chart, OrderBook)
│   └── shared/           # Cross-cutting concerns (Constants, Helpers)
├── routes/               # SvelteKit Routing (UI Entrypoints)
└── app.html
```

## Verification Plan
- **Manual Verification:** 
    - Verify responsive glassmorphism layout on Mobile/Desktop.
    - Test real-time data flow with mock WebSocket connections.
    - Ensure 60fps performance on complex PNL charts.
