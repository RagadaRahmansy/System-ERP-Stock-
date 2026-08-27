export interface InventoryItem {
  batchNumber: string;
  name: string;
  category: string;
  currentQty: number;
  uom: string;
  expDate: string;
  qcStatus: string;
  safetyStockAlert: boolean;
}
