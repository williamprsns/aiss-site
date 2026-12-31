// Only companies with both halves on the public record. The links are our proof: check them before adding a name.
const SAME = [
  {
    name: "Goldman Sachs",
    code: "https://finance.yahoo.com/technology/ai/articles/goldman-sachs-restricts-ai-coding-150508601.html",
    data: "https://developer.gs.com/blog/posts/building-multi-region-resiliency-with-amazon-rds-and-amazon-aurora",
  },
  {
    name: "Netflix",
    code: "https://www.anthropic.com/news/anthropic-acquires-bun-as-claude-code-reaches-usd1b-milestone",
    data: "https://aws.amazon.com/blogs/database/netflix-consolidates-relational-database-infrastructure-on-amazon-aurora-achieving-up-to-75-improved-performance",
  },
  {
    name: "Zendesk",
    code: "https://claude.com/product/claude-code/enterprise",
    data: "https://aws.amazon.com/blogs/database/how-zendesk-achieved-cost-and-performance-gains-by-moving-to-amazon-aurora-postgresql/",
  },
  {
    name: "Wiz",
    code: "https://claude.com/product/claude-code/enterprise",
    data: "https://aws.amazon.com/blogs/database/how-wiz-achieved-near-zero-downtime-for-amazon-aurora-postgresql-major-version-upgrades-at-scale-using-aurora-blue-green-deployments/",
  },
  {
    name: "Salesforce",
    code: "https://claude.com/customers/salesforce",
    data: "https://aws.amazon.com/blogs/database/how-heroku-migrated-hundreds-of-thousands-of-self-managed-postgresql-databases-to-amazon-aurora", // Heroku is a Salesforce company
  },
  {
    name: "Notion",
    code: "https://claude.com/resources/webinars/building-with-claude-code-inside-notions-ai-development-workflow",
    data: "https://pganalyze.com/blog/how-notion-runs-postgres-at-scale",
  },
  {
    name: "Figma",
    code: "https://claude.com/product/claude-code/enterprise",
    data: "https://www.thestack.technology/how-figma-added-scale-and-ai-to-its-multiplayer-design-tool/",
  },
  {
    name: "Doctolib",
    code: "https://claude.com/customers/doctolib",
    data: "https://dev.to/doctolib/exfiltrating-your-own-data-from-a-paas-postgresql-unprivileged-replication-1pcd",
  },
  {
    name: "Ramp",
    code: "https://claude.com/customers/ramp",
    data: "https://aws.amazon.com/startups/learn/building-serverless-on-aws-to-scale-ramps-fast-growing-finance-automation-platform", // Aurora; Postgres is in clickhouse.com/blog/ramp
  },
  {
    name: "Brex",
    code: "https://claude.com/blog/how-brex-improves-code-quality-and-productivity-with-claude-code",
    data: "https://dev.to/elianalamhost/brex-database-disaster-recovery-4375",
  },
];

const LINE = ["Goldman Sachs", "Notion", "Netflix", "Brex", "Salesforce", "Wiz", "Figma", "Doctolib", "Zendesk", "Ramp"].map((n) => SAME.find((c) => c.name === n)!);

/** The twin of Ticker: same belt, same type, same way round. Names in our own lettering, not their logos: a wall of logos reads as a client list, and they aren't clients. */
export default function SameTools() {
  const run = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined}>
      {[0, 1].flatMap((n) => [
        ...LINE.map((c) => (
          <li key={c.name + n} aria-hidden={n > 0 || undefined}>
            {c.name}
            <i className="dia" />
          </li>
        )),
        <li key={`sum${n}`} className="ticker-sum" aria-hidden={n > 0 || undefined}>
          Claude Code for the software, PostgreSQL on AWS for the data
          <i className="dia" />
        </li>,
      ])}
    </ul>
  );
  return (
    <section className="ticker names" aria-label="Companies that use the same tools">
      <p>The same tools as</p>
      <div className="ticker-window">
        <div className="ticker-belt">
          {run(false)}
          {run(true)}
        </div>
      </div>
    </section>
  );
}
