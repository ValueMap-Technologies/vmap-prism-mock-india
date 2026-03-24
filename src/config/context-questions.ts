// ==========================================
// Business context questions per dashboard page
// Used by ContextBar component
// ==========================================

export const PAGE_CONTEXT: Record<string, { question: string }> = {
  // Segment Head
  '/dashboard/segment': {
    question: 'How is the SME segment performing across profitability, risk, and wallet dimensions?',
  },

  // Product Group Manager
  '/dashboard/group': {
    question: 'Which product groups are driving or dragging portfolio profitability?',
  },
  '/dashboard/group/profitability': {
    question: 'Where in the revenue-to-profit waterfall is value being created or lost?',
  },
  '/dashboard/group/commitments': {
    question: 'Are clients meeting their commitment obligations across product groups?',
  },

  // Product Manager
  '/dashboard/product-manager': {
    question: 'How is this product performing across the SME portfolio?',
  },
  '/dashboard/product-manager/profitability': {
    question: 'Where in the cost stack is margin being created or eroded?',
  },
  '/dashboard/product-manager/pricing': {
    question: 'Are our rates competitive and margin-accretive relative to benchmarks?',
  },
  '/dashboard/product-manager/seasonal': {
    question: 'Which seasonal patterns drive revenue cycles and how can we capitalize on them?',
  },
  '/dashboard/product-manager/dynamic-pricing': {
    question: 'Which clients are mispriced relative to their risk and sensitivity profile?',
  },
  '/dashboard/product-manager/ai-insights': {
    question: 'What do ML models reveal about churn risk, revenue trajectory, and anomalies?',
  },
  '/dashboard/product-manager/proposals': {
    question: 'What pricing and product proposals are in the pipeline and what is their expected impact?',
  },
  '/dashboard/product-manager/commitments': {
    question: 'Which client commitments are at risk of breach and what is the revenue exposure?',
  },

  // Relationship Manager
  '/dashboard/relationship-manager': {
    question: 'What needs attention today across your client portfolio?',
  },
  '/dashboard/relationship-manager/portfolio': {
    question: 'How are your assigned clients performing on profitability and risk?',
  },
  '/dashboard/relationship-manager/client-360': {
    question: 'What is the full picture of this client relationship across all dimensions?',
  },
  '/dashboard/relationship-manager/action-centre': {
    question: 'Which alerts require immediate action and what are the recommended next steps?',
  },
  '/dashboard/relationship-manager/proposals': {
    question: 'What proposals have been submitted and what is their approval status?',
  },
  '/dashboard/relationship-manager/commitments': {
    question: 'Are your clients meeting their commitment obligations?',
  },
};
