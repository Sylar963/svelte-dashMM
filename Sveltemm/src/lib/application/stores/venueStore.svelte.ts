export type Venue = 'All' | 'Thalex' | 'Bybit' | 'Binance' | 'Hyperliquid';

class VenueStore {
    selected = $state<Venue>('All');

    constructor() {}

    setVenue(venue: Venue) {
        this.selected = venue;
    }
}

export const venueStore = new VenueStore();
