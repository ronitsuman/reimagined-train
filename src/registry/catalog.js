export const agents = [
  { id: "orchestrator", name: "Process Orchestrator", purpose: "Validates and coordinates registered process steps.", capabilities: ["plan", "route", "explain"], permissions: ["process:run"] },
  { id: "sales", name: "Sales Agent", purpose: "Supports lead, follow-up and order workflows.", capabilities: ["lead:qualify", "followup:draft", "order:prepare"], permissions: ["sales:read", "sales:draft"] },
  { id: "inventory", name: "Inventory Agent", purpose: "Checks stock and prepares inventory operations.", capabilities: ["stock:check", "stock:movement:prepare"], permissions: ["inventory:read", "inventory:draft"] },
  { id: "audit", name: "Audit Agent", purpose: "Summarizes recorded execution evidence.", capabilities: ["audit:explain"], permissions: ["audit:read"] }
];

export const processes = [
  {
    id: "sales-order-intake",
    name: "Sales order intake",
    description: "Validate an incoming order and prepare it for owner-approved fulfilment.",
    objective: "Create a traceable, reviewable order-intake result without silently changing stock or taking payment.",
    trigger: "A website, WhatsApp or staff member submits an order request.",
    owner: "business-owner",
    agentId: "sales",
    inputSchema: { required: ["customerId", "items"] },
    subprocesses: [
      { id: "validate-customer", name: "Validate customer", description: "Check customer identity and required contact details.", actions: ["customer.validate"] },
      { id: "check-stock", name: "Check stock", description: "Check requested quantities against available inventory.", actions: ["inventory.check"] },
      { id: "prepare-order", name: "Prepare order draft", description: "Create a draft summary for owner review; do not confirm or dispatch.", actions: ["order.prepare"] }
    ],
    approvalRequired: true,
    successCriteria: ["Customer input is valid", "Every requested item has sufficient stock", "A draft order is prepared for approval"]
  }
];

export const actions = [
  { id: "customer.validate", description: "Validate required customer input.", risk: "low", approvalRequired: false },
  { id: "inventory.check", description: "Read stock availability only.", risk: "low", approvalRequired: false },
  { id: "order.prepare", description: "Prepare a non-final order draft.", risk: "medium", approvalRequired: true }
];
