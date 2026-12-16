
import {
  Link2,
  MousePointerClick,
} from "lucide-react";

function DashboardStats({ totalLinks, totalClicks, loading }) {
  return (
    <section className="stats-grid">
      <div className="stat-card">
        <div className="stat-icon purple">
          <Link2 size={22} />
        </div>

        <p>Total links</p>
        <h2>{loading ? "—" : totalLinks}</h2>
      </div>

      <div className="stat-card">
        <div className="stat-icon blue">
          <MousePointerClick size={22} />
        </div>

        <p>Total clicks</p>
        <h2>{loading ? "—" : totalClicks}</h2>
      </div>
    </section>
  );
}

export default DashboardStats;
