
import {
  Link2,
  MousePointerClick,
} from "lucide-react";

function AnalyticsOverview({ analytics, shortCode, baseUrl }) {
  return (
    <>
      <section className="analytics-url-card">
        <div className="analytics-url-icon">
          <Link2 size={23} />
        </div>

        <div>
          <p>Short link</p>

          <strong>
            {baseUrl}/{analytics.shortCode || shortCode}
          </strong>

          <span>{analytics.originalUrl}</span>
        </div>
      </section>

      <section className="stats-grid analytics-stats">
        <div className="stat-card">
          <div className="stat-icon purple">
            <MousePointerClick size={22} />
          </div>

          <p>Total clicks</p>
          <h2>{analytics.totalClicks ?? 0}</h2>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue">
            <Link2 size={22} />
          </div>

          <p>Short code</p>
          <h2 className="analytics-code">
            {analytics.shortCode || shortCode}
          </h2>
        </div>
      </section>
    </>
  );
}

export default AnalyticsOverview;
