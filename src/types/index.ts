export type RoleId = 
  | 'procurement'
  | 'vendor'
  | 'store'
  | 'indentor'
  | 'accounts'
  | 'compliance'
  | 'treasury';

export type PhaseId = 
  | 'phase1'
  | 'phase2'
  | 'phase3'
  | 'phase4'
  | 'phase5'
  | 'phase6';

export type GateId = 'D1' | 'D2' | 'D3' | 'D4';

export type GateDecision = 'YES' | 'NO' | 'PENDING';

export type ItemType = 'direct-charge' | 'store-stock';

export type POStatus = 'draft' | 'in-progress' | 'completed' | 'returned' | 'cancelled';

export interface Role {
  id: RoleId;
  name: string;
  color: string;
  icon: string;
  description: string;
  responsibilities: string[];
  gatesOwned: GateId[];
}

export interface Phase {
  id: PhaseId;
  name: string;
  description: string;
  gate?: GateId;
  gateQuestion?: string;
  roles: RoleId[];
  steps: Step[];
}

export interface Step {
  id: string;
  phaseId: PhaseId;
  roleId: RoleId;
  name: string;
  description: string;
  order: number;
  isGate?: boolean;
  gateId?: GateId;
}

export interface Gate {
  id: GateId;
  name: string;
  question: string;
  owner: RoleId;
  phaseId: PhaseId;
  yesPath: string;
  noPath: string;
  decision: GateDecision;
}

export interface POItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  type: ItemType;
  poQuantity: number;
  deliveredQuantity: number;
  acceptedQuantity: number;
  rejectedQuantity: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  vendorId: string;
  vendorName: string;
  date: string;
  items: POItem[];
  status: POStatus;
  currentPhase: PhaseId;
  currentGate?: GateId;
  gateDecisions: Record<GateId, GateDecision>;
  phaseHistory: PhaseHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface PhaseHistoryEntry {
  phaseId: PhaseId;
  gateId?: GateId;
  decision?: GateDecision;
  timestamp: string;
  actor: RoleId;
  notes?: string;
}

export interface SimulationState {
  po: PurchaseOrder | null;
  currentStep: number;
  selectedRole?: RoleId;
  viewMode: 'dashboard' | 'flowchart' | 'simulate' | 'tracker';
}

export interface FilterState {
  roles: RoleId[];
  phases: PhaseId[];
  searchQuery: string;
}

export const ROLES: Role[] = [
  {
    id: 'procurement',
    name: 'Procurement',
    color: 'role.procurement',
    icon: 'ShoppingCart',
    description: 'Issues PO (broadcast to 4 parties), manages faulty returns & replacements',
    responsibilities: [
      'Issue Purchase Orders to Vendor, Store, Indentor, and Accounts',
      'Manage faulty returns and coordinate replacements with Vendor',
      'Monitor overall PO lifecycle and escalate issues',
      'Authorize partial deliveries per PO terms',
    ],
    gatesOwned: [],
  },
  {
    id: 'vendor',
    name: 'Vendor',
    color: 'role.vendor',
    icon: 'Truck',
    description: 'Acknowledges PO, submits Delivery Challan, delivers items, submits invoices',
    responsibilities: [
      'Acknowledge PO receipt and confirm delivery timeline',
      'Submit Delivery Challan with shipment details',
      'Deliver items as per PO specifications',
      'Submit invoices for payment processing',
      'Handle returns and replacements for faulty items',
    ],
    gatesOwned: [],
  },
  {
    id: 'store',
    name: 'Store',
    color: 'role.store',
    icon: 'Package',
    description: 'Receives & evaluates goods, hands direct-charge items to Indentor, issues stock via DA, prepares RS, posts to ERP',
    responsibilities: [
      'Receive and evaluate incoming goods against Delivery Challan',
      'Route direct-charge items to Indentor immediately after D1',
      'Hold store-stock items pending inspection',
      'Issue stock only via signed Delivery Advice (DA)',
      'Prepare Receiving Statement (RS) after D2 pass',
      'Post all transactions to ERP system',
    ],
    gatesOwned: [],
  },
  {
    id: 'indentor',
    name: 'Indentor',
    color: 'role.indentor',
    icon: 'ClipboardCheck',
    description: 'Prepares site, verifies delivery, sends inspection report to Store, reports faulty items to Procurement. Owns gates D1 & D2.',
    responsibilities: [
      'Prepare site for delivery receipt',
      'Verify delivery matches PO specifications (D1 Gate)',
      'Conduct technical inspection of delivered items (D2 Gate)',
      'Send inspection report to Store',
      'Report faulty items (full/partial) to Procurement',
      'Own D1: "Delivered items match PO spec?"',
      'Own D2: "Inspection report passes PO terms?"',
    ],
    gatesOwned: ['D1', 'D2'],
  },
  {
    id: 'accounts',
    name: 'Accounts',
    color: 'role.accounts',
    icon: 'Calculator',
    description: 'Verifies invoices against PO & RS, performs 3-way match. Owns gate D3.',
    responsibilities: [
      'Receive and verify vendor invoices',
      'Perform 3-way match: PO vs Receiving Statement vs Invoice',
      'Zero tolerance for unapproved variances',
      'Own D3: "Invoice, RS and PO match?"',
      'Route approved invoices to Compliance',
      'Return mismatched invoices to Vendor',
    ],
    gatesOwned: ['D3'],
  },
  {
    id: 'compliance',
    name: 'Compliance',
    color: 'role.compliance',
    icon: 'ShieldCheck',
    description: 'Evaluates file against PO terms, tax calculations, policy & authority. Owns D4.',
    responsibilities: [
      'Evaluate complete file against PO terms and conditions',
      'Verify tax calculations and statutory compliance',
      'Check policy adherence and authority approvals',
      'Own D4: "Tax, policy and authority compliant?"',
      'Approve for payment release or return to Accounts',
    ],
    gatesOwned: ['D4'],
  },
  {
    id: 'treasury',
    name: 'Treasury',
    color: 'role.treasury',
    icon: 'CreditCard',
    description: 'Releases payment per policy.',
    responsibilities: [
      'Release payment per approved policy and authority',
      'Generate payment voucher',
      'Close PO upon successful payment',
      'Confirm vendor receipt of payment',
    ],
    gatesOwned: [],
  },
];

export const PHASES: Phase[] = [
  {
    id: 'phase1',
    name: 'PO Issuance & Delivery',
    description: 'PO copied to Vendor, Store, Indentor, Accounts',
    roles: ['procurement', 'vendor', 'store', 'indentor', 'accounts'],
    steps: [
      { id: 's1-1', phaseId: 'phase1', roleId: 'procurement', name: 'Issue PO', description: 'Create and broadcast PO to all parties', order: 1 },
      { id: 's1-2', phaseId: 'phase1', roleId: 'vendor', name: 'Acknowledge PO', description: 'Vendor confirms receipt and delivery schedule', order: 2 },
      { id: 's1-3', phaseId: 'phase1', roleId: 'vendor', name: 'Submit Delivery Challan', description: 'Vendor sends challan with shipment details', order: 3 },
      { id: 's1-4', phaseId: 'phase1', roleId: 'store', name: 'Receive Goods', description: 'Store receives and performs initial evaluation', order: 4 },
      { id: 's1-5', phaseId: 'phase1', roleId: 'store', name: 'Route Items', description: 'Direct-charge → Indentor; Store-stock → Hold', order: 5 },
    ],
  },
  {
    id: 'phase2',
    name: 'Initial Evaluation & D1',
    description: 'D1: Does delivery match PO spec? YES → route by item type; NO → report to Procurement',
    gate: 'D1',
    gateQuestion: 'Delivered items match PO spec?',
    roles: ['indentor', 'store', 'procurement'],
    steps: [
      { id: 's2-1', phaseId: 'phase2', roleId: 'indentor', name: 'Prepare Site', description: 'Indentor prepares site for delivery verification', order: 1 },
      { id: 's2-2', phaseId: 'phase2', roleId: 'indentor', name: 'Verify Delivery (D1)', description: 'Check if delivered items match PO specifications', order: 2, isGate: true, gateId: 'D1' },
      { id: 's2-3', phaseId: 'phase2', roleId: 'indentor', name: 'D1: YES Path', description: 'Route by item type (Direct-charge/Store-stock)', order: 3 },
      { id: 's2-4', phaseId: 'phase2', roleId: 'indentor', name: 'D1: NO Path', description: 'Report faulty to Procurement → Faulty Return', order: 4 },
    ],
  },
  {
    id: 'phase3',
    name: 'Handover & Technical Inspection & D2',
    description: 'D2: Inspection report passes PO terms? YES → Receiving Statement; NO → report to Procurement',
    gate: 'D2',
    gateQuestion: 'Inspection report passes PO terms?',
    roles: ['indentor', 'store', 'procurement'],
    steps: [
      { id: 's3-1', phaseId: 'phase3', roleId: 'store', name: 'Handover to Indentor', description: 'Store hands direct-charge items to Indentor', order: 1 },
      { id: 's3-2', phaseId: 'phase3', roleId: 'indentor', name: 'Technical Inspection', description: 'Indentor performs detailed technical inspection', order: 2 },
      { id: 's3-3', phaseId: 'phase3', roleId: 'indentor', name: 'Inspection Report (D2)', description: 'Submit inspection report to Store for D2 gate', order: 3, isGate: true, gateId: 'D2' },
      { id: 's3-4', phaseId: 'phase3', roleId: 'indentor', name: 'D2: YES Path', description: 'Proceed to Receiving Statement preparation', order: 4 },
      { id: 's3-5', phaseId: 'phase3', roleId: 'indentor', name: 'D2: NO Path', description: 'Report faulty to Procurement → Faulty Return', order: 5 },
    ],
  },
  {
    id: 'phase4',
    name: 'Receiving & ERP Posting',
    description: 'Store stock / direct charge routing',
    roles: ['store', 'indentor'],
    steps: [
      { id: 's4-1', phaseId: 'phase4', roleId: 'store', name: 'Prepare Receiving Statement', description: 'Store creates RS for accepted items', order: 1 },
      { id: 's4-2', phaseId: 'phase4', roleId: 'store', name: 'Issue via DA (Store Stock)', description: 'Store stock items issued only via signed Delivery Advice', order: 2 },
      { id: 's4-3', phaseId: 'phase4', roleId: 'store', name: 'Post to ERP', description: 'All transactions posted to ERP system', order: 3 },
      { id: 's4-4', phaseId: 'phase4', roleId: 'indentor', name: 'Receive Direct-Charge Items', description: 'Indentor receives and uses direct-charge items', order: 4 },
    ],
  },
  {
    id: 'phase5',
    name: 'Invoice & Audit & D3',
    description: 'D3: 3-way match PO vs RS vs Invoice. YES → send to Compliance; NO → back to Vendor',
    gate: 'D3',
    gateQuestion: 'Invoice, RS and PO match? (Zero tolerance for unapproved variances)',
    roles: ['vendor', 'accounts', 'store'],
    steps: [
      { id: 's5-1', phaseId: 'phase5', roleId: 'vendor', name: 'Submit Invoice', description: 'Vendor submits invoice for payment', order: 1 },
      { id: 's5-2', phaseId: 'phase5', roleId: 'accounts', name: '3-Way Match (D3)', description: 'Match PO, Receiving Statement, and Invoice', order: 2, isGate: true, gateId: 'D3' },
      { id: 's5-3', phaseId: 'phase5', roleId: 'accounts', name: 'D3: YES Path', description: 'Send complete file to Compliance', order: 3 },
      { id: 's5-4', phaseId: 'phase5', roleId: 'accounts', name: 'D3: NO Path', description: 'Return invoice to Vendor for correction', order: 4 },
    ],
  },
  {
    id: 'phase6',
    name: 'Compliance & Pay & D4',
    description: 'D4: Tax, policy & authority compliant? YES → release payment; NO → back to Accounts',
    gate: 'D4',
    gateQuestion: 'Tax, policy and authority compliant?',
    roles: ['compliance', 'treasury', 'accounts'],
    steps: [
      { id: 's6-1', phaseId: 'phase6', roleId: 'compliance', name: 'Compliance Review (D4)', description: 'Evaluate tax, policy, and authority compliance', order: 1, isGate: true, gateId: 'D4' },
      { id: 's6-2', phaseId: 'phase6', roleId: 'compliance', name: 'D4: YES Path', description: 'Approve for payment release', order: 2 },
      { id: 's6-3', phaseId: 'phase6', roleId: 'compliance', name: 'D4: NO Path', description: 'Return to Accounts with findings', order: 3 },
      { id: 's6-4', phaseId: 'phase6', roleId: 'treasury', name: 'Release Payment', description: 'Treasury releases payment per policy', order: 4 },
      { id: 's6-5', phaseId: 'phase6', roleId: 'treasury', name: 'Close PO', description: 'Generate voucher and close PO lifecycle', order: 5 },
    ],
  },
];

export const GATES: Gate[] = [
  {
    id: 'D1',
    name: 'Gate D1 - Initial Evaluation',
    question: 'Delivered items match PO spec?',
    owner: 'indentor',
    phaseId: 'phase2',
    yesPath: 'Route by item type (Direct-charge → Indentor, Store-stock → Store)',
    noPath: 'Report to Procurement → Faulty Return Process',
    decision: 'PENDING',
  },
  {
    id: 'D2',
    name: 'Gate D2 - Technical Inspection',
    question: 'Inspection report passes PO terms?',
    owner: 'indentor',
    phaseId: 'phase3',
    yesPath: 'Proceed to Receiving Statement (Phase 4)',
    noPath: 'Report to Procurement → Faulty Return Process',
    decision: 'PENDING',
  },
  {
    id: 'D3',
    name: 'Gate D3 - 3-Way Match',
    question: 'Invoice, RS and PO match? (Zero tolerance for unapproved variances)',
    owner: 'accounts',
    phaseId: 'phase5',
    yesPath: 'Send complete file to Compliance (Phase 6)',
    noPath: 'Return invoice to Vendor for correction',
    decision: 'PENDING',
  },
  {
    id: 'D4',
    name: 'Gate D4 - Compliance Review',
    question: 'Tax, policy and authority compliant?',
    owner: 'compliance',
    phaseId: 'phase6',
    yesPath: 'Approve for payment release by Treasury',
    noPath: 'Return to Accounts with compliance findings',
    decision: 'PENDING',
  },
];

export const LEGEND_ITEMS = [
  { label: 'Handoff', color: 'bg-gray-500', icon: 'ArrowRight' },
  { label: 'Approved / YES', color: 'bg-green-500', icon: 'CheckCircle' },
  { label: 'Rejection / Return', color: 'bg-red-500', icon: 'XCircle' },
  { label: 'Reference / Partial', color: 'bg-amber-500', icon: 'AlertTriangle' },
];

export const TIMINGS = [
  { label: 'Initial Evaluation', value: '≤ 4 hours' },
  { label: 'Contact Indentor', value: 'Immediate' },
  { label: 'D1 Decision', value: '1 business day' },
];

export const KEY_RULES = [
  'Partial deliveries allowed only if PO terms explicitly authorize them',
  'Process ends when vendor receives payment and voucher is closed',
  'No stock leaves store without signed Delivery Advice (DA)',
  'Zero tolerance for unapproved variances at D3 (3-way match)',
  'Direct-charge items never held as stock - handed to Indentor after D1',
  'Store stock items held pending inspection, issued only via signed DA',
];