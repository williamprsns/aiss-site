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
];

/** Names in our own lettering, not their logos: a wall of logos reads as a client list, and they aren't clients. */
export default function SameTools() {
  return (
    <section className="same">
      <h2 className="names-title">Using the same tools as</h2>
      <div className="names">
        <div>
          {Array.from({ length: 8 }, (_, i) =>
            SAME.map((c) => (
              <span key={c.name + i} aria-hidden={i > 0}>{c.name}</span>
            )),
          )}
        </div>
      </div>
      <p className="names-sub">Claude Code for the software, PostgreSQL on AWS for the data.</p>
    </section>
  );
}
