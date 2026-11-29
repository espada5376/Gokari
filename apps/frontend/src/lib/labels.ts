export const MOVEMENT_LABELS = {
  ENTRY: 'Entrée',
  EXIT: 'Sortie',
  ADJUSTMENT: 'Ajustement',
} as const;

export const RESOLUTION_LABELS: Record<string, string> = {
  STOCK_ABOVE_THRESHOLD: 'Stock remonté au-dessus du seuil',
  THRESHOLD_REMOVED: 'Seuil supprimé',
  PRODUCT_ARCHIVED: 'Produit archivé',
  PRODUCT_DELETED: 'Produit supprimé',
};
