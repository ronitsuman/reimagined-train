const blockedCapabilities = new Set(["payment:execute", "price:change", "stock:write", "message:bulk-send", "medical:claim:publish"]);

export function evaluateActionPolicy(action, context = {}) {
  if (blockedCapabilities.has(action.id)) {
    return { allowed: false, approvalRequired: true, reason: "This action is blocked until a dedicated owner-approved integration and policy exist." };
  }
  if (action.approvalRequired) {
    return { allowed: true, approvalRequired: true, reason: "The registered action requires owner approval." };
  }
  if (context.requireApproval) {
    return { allowed: true, approvalRequired: true, reason: "The process policy requires owner approval." };
  }
  return { allowed: true, approvalRequired: false, reason: "The action is read-only or a safe draft operation." };
}
