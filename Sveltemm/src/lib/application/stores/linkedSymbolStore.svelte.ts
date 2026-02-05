class LinkedSymbolStore {
    symbol = $state<string>('BTC-PERPETUAL');

    constructor() {}

    setSymbol(s: string) {
        this.symbol = s;
    }
}

export const linkedSymbolStore = new LinkedSymbolStore();
