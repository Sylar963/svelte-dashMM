export interface InstrumentInfo {
    symbol: string;
    type: 'future' | 'option' | 'spot';
}

export interface OhlcvData {
    time: number;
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

export interface PositionData {
    symbol: string;
    size: number;
    entry_price: number;
    mark_price: number;
    unrealized_pnl: number;
    delta: number;
    gamma: number;
    theta: number;
}

export interface PnlPoint {
    timestamp: number;
    pnl: number;
}

export interface SimRunSummary {
    run_id: string;
    status: string;
    start_time: number;
    end_time: number;
    sharpe: number;
    return: number;
    config: SimulationConfig;
}

export interface BotConfig {
    spread_factor: number;
    hedging_enabled: boolean;
    max_position: number;
    model_params: Record<string, number>;
}

export interface Execution {
    timestamp: number;
    symbol: string;
    side: 'buy' | 'sell';
    price: number;
    size: number;
    order_id: string;
    fee: number;
}

export type ChartMode = 'time' | 'volume' | 'tick';

export interface ChartConfig {
    mode: ChartMode;
    resolution: string;
    volumeThreshold: number;
    tickCount: number;
}

export interface VolumeBarData extends OhlcvData {
    trade_count: number;
    buy_volume: number;
    sell_volume: number;
    delta: number;
}

export interface TargetLevel {
    price: number;
    label: string;
    hit: boolean;
}

export interface ORBLevels {
    orh: number | null;
    orl: number | null;
    orm: number | null;
    day_dir: number;
    up_targets: TargetLevel[];
    down_targets: TargetLevel[];
    up_signal: boolean;
    down_signal: boolean;
    session_active: boolean;
}

export interface SignalData {
    timestamp: number;
    symbol: string;
    type: string;
    side?: 'buy' | 'sell';
    price?: number;
    metadata?: Record<string, any>;
}

export interface StrategyConfig {
    venue: string;
    gamma: number;
    volatility: number;
    position_limit: number;
    order_size: number;
    is_custom: boolean;
}

export interface SimulationConfig {
    symbol: string;
    venue: string;
    start_date: string;
    end_date: string;
    initial_balance: number;
}

export interface SimEdgeMetric {
    timestamp: number;
    edge: number;
}

export interface SimDecayMetric {
    window: string; // 5s, 30s, 60s
    decay: number;
}

export interface SimEquityPoint {
    timestamp: number;
    equity: number;
}

export interface SimFill {
    timestamp: number;
    price: number;
    size: number;
    side: 'buy' | 'sell';
}
