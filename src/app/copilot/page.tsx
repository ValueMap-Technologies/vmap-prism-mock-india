'use client';

import { useRole } from '@/hooks/use-role';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  MessageSquare, Bot, User, Search, BarChart3, DollarSign, FileText,
  AlertCircle, Sun, ClipboardCheck, FileCheck, Brain, Lock,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  isStructured?: boolean;
}

const MOCK_CONVERSATION: ChatMessage[] = [
  {
    role: 'user',
    content: 'Show me clients at risk of churn in the Harvest Depositor archetype',
  },
  {
    role: 'assistant',
    content: `I found **3 clients** in the Harvest Depositor archetype with elevated churn risk:

**1. Bharat Seeds & Grains** (s005)
- Churn Probability: **28%** (High)
- Key Drivers: Price sensitivity to rate changes (35%), Below-market deposit rates (28%)
- CC utilisation dropped 38% vs seasonal baseline
- **Action:** Schedule RM visit, consider competitive CC renewal rate

**2. Ganesh Textiles Pvt Ltd** (s001)
- Churn Probability: **15%** (Medium)
- Key Drivers: Seasonal revenue volatility (30%), Low wallet share at 28%
- AIS data shows ₹12Cr at HDFC Bank vs ₹4.7Cr with us
- **Action:** Proactive TD offer for harvest proceeds, target wallet consolidation

**3. Krishna Agro Industries** (s003)
- Churn Probability: **12%** (Medium)
- Key Drivers: Industry cyclical risk (22%), Minor utilisation variance (18%)
- Stable relationship but competitor outreach detected
- **Action:** Monitor and maintain engagement through seasonal cycle`,
    isStructured: true,
  },
  {
    role: 'user',
    content: 'Generate a briefing for Ganesh Textiles',
  },
  {
    role: 'assistant',
    content: `## Client Briefing: Ganesh Textiles Pvt Ltd

**Profile**
| Field | Value |
|-------|-------|
| Client ID | s001 |
| Segment | SME Banking |
| Industry | Textiles |
| Tier | Gold |
| Relationship Since | 2014 (12 years) |
| Archetype | Harvest Depositor |
| Risk Band | A- |

**Financial Summary (Annual)**
- Total Revenue: ₹18.2M
- Net Income: ₹5.8M
- RAROC: 14.2%
- NIM: 3.65%
- Products Held: TL, CC, OD, CA, SA

**Key Observations**
1. **Wallet Leakage:** Only 28% wallet share — ₹12Cr sits with HDFC Bank. Consolidation opportunity of ₹8.5Cr
2. **Seasonal Pattern:** Revenue peaks Oct-Dec (harvest season) with 22% uplift. Current month seasonal index: 1.22
3. **Commitment Status:** TL commitment on track (green), CC utilisation below target (amber, 52% vs 60% committed)
4. **Open Proposal:** TL rate reduction (10.50% to 10.25%) submitted, conditioned on ₹5Cr TD migration

**Recommendations**
- Priority: Execute wallet consolidation strategy before harvest season
- Offer preferential TD rate (7.25%) for harvest deposits
- Bundle TL rate concession with deposit commitment
- Estimated NII uplift from consolidation: ₹1.85M`,
    isStructured: true,
  },
  {
    role: 'user',
    content: 'What pricing adjustment would improve NII for Term Loans?',
  },
  {
    role: 'assistant',
    content: `## Term Loan NII Optimisation Analysis

**Current State**
- TL Portfolio Rate: 10.50% (MCLR 1Y + 50bps average spread)
- Benchmark: 10.00%
- Cost of Funds: ~44% of revenue
- TL Revenue: ₹185M annual

**Scenario Analysis**

| Adjustment | Rate Change | Volume Impact | NII Impact | Net Effect |
|-----------|------------|---------------|------------|------------|
| Rate cut 25bps | 10.50% → 10.25% | +8% volume growth | -₹4.6M rate loss | **+₹10.2M net** |
| Rate cut 15bps | 10.50% → 10.35% | +5% volume growth | -₹2.8M rate loss | **+₹6.5M net** |
| Rate hold + fee waiver | 10.50% (hold) | +3% retention | -₹1.2M fee waiver | **+₹4.1M net** |
| Rate increase 10bps | 10.50% → 10.60% | -4% volume loss | +₹1.9M rate gain | **-₹5.4M net** |

**Recommendation:** A **25bps rate reduction** to 10.25% yields the best net NII improvement of ₹10.2M, driven by:
- Competitive positioning (closest to benchmark at MCLR+25bps)
- Volume growth from both new acquisition and wallet consolidation
- Reduced churn risk for price-sensitive clients (12 of 25 clients are moderate/highly sensitive)

**Pricing sensitivity note:** 48% of TL clients are in harvest-depositor or q4-capex-spender archetypes where relationship pricing yields disproportionate deposit mobilisation benefits.

*Run this in the Simulation Engine for precise elasticity-adjusted projections.*`,
    isStructured: true,
  },
];

const AVAILABLE_TOOLS = [
  { icon: Search, label: 'Client Lookup', desc: 'Search client profile and history' },
  { icon: BarChart3, label: 'Portfolio Analysis', desc: 'Segment and product analytics' },
  { icon: DollarSign, label: 'Pricing Simulation', desc: 'Rate change impact modelling' },
  { icon: FileText, label: 'Client Briefing', desc: 'Auto-generate client brief' },
  { icon: AlertCircle, label: 'Alert Explanation', desc: 'Explain alert triggers and context' },
  { icon: Sun, label: 'Seasonal Analysis', desc: 'Archetype pattern insights' },
  { icon: ClipboardCheck, label: 'Commitment Check', desc: 'RAG status and breach history' },
  { icon: FileCheck, label: 'Proposal Draft', desc: 'Draft repricing/cross-sell proposal' },
];

export default function CopilotPage() {
  const { roleLabel } = useRole();

  return (
    <div className="flex h-[calc(100vh-8rem)] -m-6 gap-0">
      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Chat header */}
        <div className="border-b px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Brain className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold">AI Copilot</h2>
              <p className="text-xs text-muted-foreground">Conversational intelligence for banking decisions</p>
            </div>
          </div>
          <Badge variant="outline" className="text-xs">
            Role: {roleLabel}
          </Badge>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {MOCK_CONVERSATION.map((msg, i) => (
            <div key={i} className={cn('flex gap-3', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
              {msg.role === 'assistant' && (
                <div className="shrink-0 mt-1">
                  <div className="p-1.5 rounded-lg bg-primary/10">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                </div>
              )}
              <div
                className={cn(
                  'rounded-xl px-4 py-3 max-w-[85%]',
                  msg.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted/60 border',
                )}
              >
                {msg.isStructured ? (
                  <div className="prose prose-sm dark:prose-invert max-w-none text-sm leading-relaxed [&_table]:text-xs [&_table]:my-2 [&_th]:px-2 [&_th]:py-1 [&_th]:text-left [&_th]:font-semibold [&_th]:border-b [&_td]:px-2 [&_td]:py-1 [&_td]:border-b [&_td]:border-border/50 [&_h2]:text-base [&_h2]:font-bold [&_h2]:mt-0 [&_h2]:mb-2 [&_strong]:text-foreground">
                    {msg.content.split('\n').map((line, li) => {
                      // Heading
                      if (line.startsWith('## ')) {
                        return <h2 key={li} className="text-base font-bold mt-3 mb-1">{line.replace('## ', '')}</h2>;
                      }
                      // Table header row
                      if (line.startsWith('|') && line.includes('---')) return null;
                      if (line.startsWith('|')) {
                        const cells = line.split('|').filter(Boolean).map(c => c.trim());
                        const isHeader = msg.content.split('\n')[li + 1]?.includes('---');
                        return (
                          <div key={li} className="flex gap-0 text-xs font-mono">
                            {cells.map((cell, ci) => (
                              <span key={ci} className={cn(
                                'px-2 py-0.5 border-b border-border/30 flex-1',
                                isHeader ? 'font-semibold bg-muted/40' : '',
                              )}>
                                {cell}
                              </span>
                            ))}
                          </div>
                        );
                      }
                      // Bold text
                      if (line.trim() === '') return <div key={li} className="h-2" />;
                      // Format bold and inline code
                      const formatted = line
                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                        .replace(/`(.*?)`/g, '<code class="text-xs bg-muted/60 px-1 rounded">$1</code>');
                      return (
                        <p key={li} className="text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: formatted }} />
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm">{msg.content}</p>
                )}
              </div>
              {msg.role === 'user' && (
                <div className="shrink-0 mt-1">
                  <div className="p-1.5 rounded-lg bg-muted">
                    <User className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Input area */}
        <div className="border-t px-6 py-4 shrink-0">
          <div className="relative">
            <Input
              placeholder="Ask about clients, portfolios, pricing, or risks..."
              className="pr-10 opacity-60 cursor-not-allowed"
              disabled
            />
            <MessageSquare className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          </div>
          <div className="flex items-center gap-2 mt-2">
            <Lock className="h-3 w-3 text-muted-foreground" />
            <p className="text-[11px] text-muted-foreground">
              Copilot powered by Claude — mock mode for POC. Live integration planned for Phase 2.
            </p>
          </div>
        </div>
      </div>

      {/* Side panel - Available Tools */}
      <div className="w-72 border-l bg-card/50 shrink-0 overflow-y-auto hidden lg:block">
        <div className="p-4 border-b">
          <h3 className="text-sm font-semibold">Available Tools</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Functions the copilot can invoke</p>
        </div>
        <div className="p-3 space-y-1">
          {AVAILABLE_TOOLS.map((tool) => (
            <div
              key={tool.label}
              className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
            >
              <div className="p-1.5 rounded-md bg-primary/8 shrink-0 mt-0.5">
                <tool.icon className="h-3.5 w-3.5 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium">{tool.label}</p>
                <p className="text-[10px] text-muted-foreground leading-tight">{tool.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t mt-4">
          <div className="rounded-lg bg-muted/30 p-3">
            <p className="text-xs font-medium mb-1">Context Awareness</p>
            <div className="space-y-1 text-[10px] text-muted-foreground">
              <p>Current role: <span className="font-medium text-foreground">{roleLabel}</span></p>
              <p>Data scope: <span className="font-medium text-foreground">25 SME clients</span></p>
              <p>Products: <span className="font-medium text-foreground">10 (3 entitled)</span></p>
              <p>Models: <span className="font-medium text-foreground">Churn, Forecast, SHAP</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
