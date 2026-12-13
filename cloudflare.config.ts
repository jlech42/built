export default {
  worker: {
    name: 'builtbyhumans-hello',
    compatibilityDate: '2025-12-01',
    // Preserve published .html URLs. The root rewrite lives in website/public/_redirects.
    assets: { htmlHandling: 'none' },
  },
}
