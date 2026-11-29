import { newRequest, applyAction } from './workflow.js';

// Demo data that mirrors the requests visible in the portal's live ticker.
// Titles/amounts for PR-2026-1046 and PR-2026-1048 are placeholders: edit freely.
const EMP = { role: 'employee' };
const HEAD = { role: 'department_head', actor: 'Dept. Head' };
const PROC = { role: 'procurement_officer', actor: 'Procurement Officer' };

const day = (d, h = 9) => new Date(Date.UTC(2026, 10, d, h, 0, 0)).toISOString();

export function buildSeed() {
  const data = { requests: [], history: [], counter: 1049, historyCounter: 1 };

  const add = (spec, steps) => {
    const { request, entry } = newRequest(spec, spec.createdAt);
    data.requests.push(request);
    data.history.push({ id: `H-${data.historyCounter++}`, requestId: request.id, ...entry });
    let current = request;
    for (const step of steps) {
      const input = {
        action: step.action,
        actor: step.actor ?? (step.role === 'employee' ? spec.requester : 'Staff'),
        role: step.role,
        comment: step.comment ?? '',
        expectedStage: null,
      };
      const res = applyAction(current, input, step.at);
      current = res.request;
      data.history.push({ id: `H-${data.historyCounter++}`, requestId: current.id, ...res.entry });
    }
    data.requests[data.requests.findIndex((r) => r.id === current.id)] = current;
  };

  add(
    { id: 'PR-2026-1042', title: 'Marketing Workstation Laptops', department: 'Marketing',
      requester: 'Nour Hassan', amount: 160000, description: 'Laptops for the marketing design team.',
      createdAt: day(20) },
    [],
  );

  add(
    { id: 'PR-2026-1045', title: 'Industrial Cable Connectors', department: 'Operations',
      requester: 'Omar Khaled', amount: 32000, description: 'Connectors for the cable assembly line.',
      createdAt: day(21) },
    [
      { action: 'submit', role: 'employee', actor: 'Omar Khaled', at: day(21, 10) },
      { action: 'approve', ...HEAD, at: day(22) },
      { action: 'reject', ...HEAD, comment: 'Please attach the supplier datasheet and revise the quantity.', at: day(23) },
    ],
  );

  add(
    { id: 'PR-2026-1046', title: 'Warehouse Safety Equipment', department: 'Operations',
      requester: 'Mona Adel', amount: 125000, description: 'PPE and safety signage for the main warehouse.',
      createdAt: day(22) },
    [
      { action: 'submit', role: 'employee', actor: 'Mona Adel', at: day(22, 10) },
      { action: 'approve', ...HEAD, at: day(24) },
    ],
  );

  add(
    { id: 'PR-2026-1047', title: 'Office Ergonomic Chairs', department: 'Human Resources',
      requester: 'Salma Ibrahim', amount: 75000, description: 'Ergonomic chairs for the head office.',
      createdAt: day(23) },
    [
      { action: 'submit', role: 'employee', actor: 'Salma Ibrahim', at: day(23, 10) },
      { action: 'approve', ...HEAD, at: day(24) },
      { action: 'approve', ...HEAD, at: day(25) },
      { action: 'approve', ...PROC, at: day(26) },
    ],
  );

  add(
    { id: 'PR-2026-1048', title: 'Network Switches for Plant Office', department: 'IT',
      requester: 'Portal User', amount: 98000, description: 'Managed switches for the plant office network.',
      createdAt: day(27) },
    [{ action: 'submit', role: 'employee', actor: 'Portal User', at: day(27, 10) }],
  );

  return data;
}
