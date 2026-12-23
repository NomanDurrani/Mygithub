import { PurchaseOrder, SimulationState, POStatus, PhaseId, GateId, GateDecision, POItem, RoleId } from '@/types';

const STORAGE_KEYS = {
  PO_DATA: 'po-to-payment-po-data',
  SIMULATION_STATE: 'po-to-payment-simulation-state',
  THEME: 'po-to-payment-theme',
} as const;

export function savePO(po: PurchaseOrder): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.PO_DATA, JSON.stringify(po));
  } catch (error) {
    console.error('Failed to save PO:', error);
  }
}

export function loadPO(): PurchaseOrder | null {
  if (typeof window === 'undefined') return null;
  try {
    const data = localStorage.getItem(STORAGE_KEYS.PO_DATA);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Failed to load PO:', error);
    return null;
  }
}

export function clearPO(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEYS.PO_DATA);
}

export function saveSimulationState(state: SimulationState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.SIMULATION_STATE, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save simulation state:', error);
  }
}

export function loadSimulationState(): SimulationState | null {
  if (typeof window === 'undefined') return null;
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SIMULATION_STATE);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Failed to load simulation state:', error);
    return null;
  }
}

export function clearSimulationState(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEYS.SIMULATION_STATE);
}

export function saveTheme(theme: 'light' | 'dark'): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.THEME, theme);
}

export function loadTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return (localStorage.getItem(STORAGE_KEYS.THEME) as 'light' | 'dark') || 'light';
}

export function createInitialPO(poNumber: string = `PO-${Date.now()}`): PurchaseOrder {
  const now = new Date().toISOString();
  return {
    id: `po-${Date.now()}`,
    poNumber,
    vendorId: 'vendor-001',
    vendorName: 'Acme Supplies Ltd.',
    date: now.split('T')[0],
    items: [
      {
        id: 'item-1',
        name: 'Industrial Valves (DN50)',
        quantity: 100,
        unit: 'PCS',
        type: 'store-stock',
        poQuantity: 100,
        deliveredQuantity: 0,
        acceptedQuantity: 0,
        rejectedQuantity: 0,
      },
      {
        id: 'item-2',
        name: 'Pressure Gauges',
        quantity: 50,
        unit: 'PCS',
        type: 'direct-charge',
        poQuantity: 50,
        deliveredQuantity: 0,
        acceptedQuantity: 0,
        rejectedQuantity: 0,
      },
      {
        id: 'item-3',
        name: 'Flange Gaskets Set',
        quantity: 200,
        unit: 'SET',
        type: 'store-stock',
        poQuantity: 200,
        deliveredQuantity: 0,
        acceptedQuantity: 0,
        rejectedQuantity: 0,
      },
    ],
    status: 'draft',
    currentPhase: 'phase1',
    gateDecisions: {
      D1: 'PENDING',
      D2: 'PENDING',
      D3: 'PENDING',
      D4: 'PENDING',
    },
    phaseHistory: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function updatePOPhase(po: PurchaseOrder, phaseId: PhaseId, gateId?: GateId, decision?: GateDecision, actor?: RoleId, notes?: string): PurchaseOrder {
  const updatedPO = { ...po };
  updatedPO.currentPhase = phaseId;
  updatedPO.updatedAt = new Date().toISOString();
  
  if (gateId && decision) {
    updatedPO.gateDecisions[gateId] = decision;
  }
  
  updatedPO.phaseHistory.push({
    phaseId,
    gateId,
    decision,
    timestamp: new Date().toISOString(),
    actor: actor || 'system',
    notes,
  });
  
  // Update status based on phase
  if (phaseId === 'phase6' && gateId === 'D4' && decision === 'YES') {
    updatedPO.status = 'completed';
  } else if ((gateId === 'D1' || gateId === 'D2') && decision === 'NO') {
    updatedPO.status = 'returned';
  } else if (phaseId !== 'phase1') {
    updatedPO.status = 'in-progress';
  }
  
  return updatedPO;
}

export function updatePOItemQuantity(po: PurchaseOrder, itemId: string, deliveredQty: number, acceptedQty: number, rejectedQty: number): PurchaseOrder {
  const updatedPO = { ...po };
  updatedPO.items = updatedPO.items.map(item => {
    if (item.id === itemId) {
      return {
        ...item,
        deliveredQuantity: deliveredQty,
        acceptedQuantity: acceptedQty,
        rejectedQuantity: rejectedQty,
      };
    }
    return item;
  });
  updatedPO.updatedAt = new Date().toISOString();
  return updatedPO;
}