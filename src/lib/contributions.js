// Snapshot of GitHub's public contributor totals; rankings can change over time.
export const contributorRanking = {
  repo: 'SmartBear/smartbear-mcp',
  rank: 1,
  href: 'https://github.com/SmartBear/smartbear-mcp/graphs/contributors',
};

// Selected public pull requests, verified as authored by kevinrvaz and merged.
export const contributions = [
  {
    repo: 'SmartBear/smartbear-mcp', number: 89,
    title: 'AI-assisted contract test review',
    description: 'Added an MCP tool that reviews Pact tests alongside source code, OpenAPI definitions, and failure output to recommend improvements directly in an AI-assisted workflow.',
    date: '2025-08-25', dateLabel: 'Aug 2025',
  },
  {
    repo: 'SmartBear/smartbear-mcp', number: 414,
    title: 'Complete contract-testing workflows through MCP',
    description: 'Added 94 MCP tools so AI assistants can publish contracts, inspect verification results, track deployment records, and manage users and permissions.',
    date: '2026-04-09', dateLabel: 'Apr 2026',
  },
  {
    repo: 'SmartBear/smartbear-mcp', number: 784,
    title: 'Automated checks for MCP tools',
    description: 'Added CI that runs MCP contract checks against a mock API and publishes definitions and verification results, while keeping failed checks visible as failed builds.',
    date: '2026-11-13', dateLabel: 'Nov 2026',
  },
].map(contribution => ({ ...contribution, href: `https://github.com/${contribution.repo}/pull/${contribution.number}` }));
