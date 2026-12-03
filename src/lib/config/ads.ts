export const AD_CONFIG = {
  publisherId: 'ca-pub-XXXXXXXXXXXXXXXX',
  slots: {
    leftSkyscraper: 'XXXXXXXXXX',
    rightSkyscraper: 'XXXXXXXXXX',
    bottomBanner: 'XXXXXXXXXX',
  },
  get isConfigured() {
    return !this.publisherId.includes('XXXX');
  },
} as const;
