# TECHNICAL: Thalex Dashboard Implementation

This document provides actionable technical instructions to execute the Thalex Dashboard architecture plan with a focus on **Clean Architecture** and **Maintainability**.

## 1. Project Initialization
```bash
npx sv create ./
# Select: Skeleton project, TypeScript, ESLint, Prettier
```

## 2. Dependency Setup
```bash
npm install lucide-svelte date-fns axios layerchart d3
```

## 3. Directory Scaffolding (Clean Architecture)
Create the directory structure to support layered separation:

```bash
mkdir -p src/lib/core/domain src/lib/core/repositories \
         src/lib/application/services src/lib/application/stores \
         src/lib/infrastructure/api src/lib/infrastructure/websocket \
         src/lib/presentation/components src/lib/presentation/features \
         src/lib/styles src/lib/shared
```

## 4. Domain & Repository Definition
Define our business models and the interfaces that let us fetch them.

### [NEW] [models.ts](file:///home/aladhimainwin/svelte-dashMM/src/lib/core/domain/models.ts)
```typescript
export interface InstrumentInfo {
    symbol: string;
    type: 'future' | 'option' | 'spot';
}

export interface OhlcvData {
    time: number; // Unix timestamp
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
}

export interface TickerSnapshot {
    symbol: string;
    bid: number;
    ask: number;
    bid_size: number;
    ask_size: number;
    last: number;
    volume: number;
    timestamp: number;
}

export interface PortfolioSummary {
    equity: number;
    margin_used: number;
    margin_available: number;
    daily_pnl: number;
    unrealized_pnl: number;
}

// ... Additional interfaces for Positions, SimRuns etc.
```

### [NEW] [IMarketRepository.ts](file:///home/aladhimainwin/svelte-dashMM/src/lib/core/repositories/IMarketRepository.ts)
```typescript
import type { OhlcvData, TickerSnapshot } from '../domain/models';

export interface IMarketRepository {
    getHistory(symbol: string, start: number, end: number, resolution?: string): Promise<OhlcvData[]>;
    getTicker(symbol: string, limit?: number): Promise<TickerSnapshot[]>;
}
```

## 5. Infrastructure Implementation
Create the concrete implementation of the repository using Axios or WebSockets.

### [NEW] [ThalexMarketRepository.ts](file:///home/aladhimainwin/svelte-dashMM/src/lib/infrastructure/api/ThalexMarketRepository.ts)
```typescript
import type { IMarketRepository } from '$lib/core/repositories/IMarketRepository';
import axios from 'axios';

export class ThalexMarketRepository implements IMarketRepository {
    async getHistory(symbol: string, start: number, end: number, resolution = '1m') {
        const response = await axios.get(`/api/v1/market/history/${symbol}`, {
            params: { start, end, resolution }
        });
        return response.data;
    }
    
    async getTicker(symbol: string, limit = 1) {
        const response = await axios.get(`/api/v1/market/ticker/${symbol}`, {
            params: { limit }
        });
        return response.data;
    }
}
```

## 6. Application Layer (State Management)
Using Svelte 5 Runes to manage application state, decoupled from the UI.

### [NEW] [market.svelte.ts](file:///home/aladhimainwin/svelte-dashMM/src/lib/application/stores/market.svelte.ts)
```typescript
import { ThalexMarketRepository } from '$lib/infrastructure/api/ThalexMarketRepository';

// Inversion of Control: Use the interface type
const marketRepo = new ThalexMarketRepository(); 

export function createMarketStore() {
    let ticker = $state([]);
    
    return {
        get ticker() { return ticker; },
        async loadTicker(symbol: string) {
            ticker = await marketRepo.getTicker(symbol);
        }
    };
}
```

## 7. Design System
### [NEW] [tokens.css](file:///home/aladhimainwin/svelte-dashMM/src/lib/styles/tokens.css)
Standardize tokens for the glassmorphism theme.
```css
:root {
    --bg-deep: #0d0d0d;
    --glass-bg: rgba(255, 255, 255, 0.05);
    --glass-blur: 12px;
    --success-neon: #00ff88;
}
```
