
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
} from "lucide-react";

import api from "../api/axios";

import AnalyticsOverview from "../components/analytics/AnalyticsOverview";
import ClicksOverTimeChart from "../components/analytics/ClicksOverTimeChart";
import DeviceBreakdown from "../components/analytics/DeviceBreakdown";
import AnalyticsBreakdown from "../components/analytics/AnalyticsBreakdown";

function Analytics() {
  const { shortCode } = useParams();

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch analytics data
  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/urls/${shortCode}/analytics`
        );

        setAnalytics(response.data.data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load analytics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [shortCode]);

  // Loading state
  if (loading) {
    return (
      <div className="analytics-loading">
        <Loader2 size={30} className="spin" />
        <p>Loading analytics...</p>
      </div>
    );
  }

  // Error state
  if (error || !analytics) {
    return (
      <div className="analytics-error">
        <AlertCircle size={25} />
        <h2>Unable to load analytics</h2>

        <p>
          {error || "Analytics data was not found."}
        </p>

        <Link to="/dashboard" className="back-link">
          <ArrowLeft size={17} />
          Back to dashboard
        </Link>
      </div>
    );
  }

  // Prepare analytics data
  const formatStats = (items) =>
    items.map((item) => ({
      ...item,
      name: item._id || item.name || "Unknown",
      clicks: item.count || item.clicks || 0,
    }));

  const devices = formatStats(analytics.deviceStats || []);
  const browsers = formatStats(analytics.browserStats || []);
  const operatingSystems = formatStats(analytics.osStats || []);
  const referrers = formatStats(analytics.referrerStats || []);

  const timeline = (analytics.clicksOverTime || []).map((item) => ({
    ...item,
    date: item._id || item.date,
    clicks: item.count || item.clicks || 0,
  }));

  const baseUrl = (api.defaults.baseURL || "")
    .replace(/\/api\/?$/, "")
    .replace(/\/+$/, "");

  return (
    <div className="analytics-page">
      <header className="analytics-header">
        <div>
          <Link to="/dashboard" className="back-link">
            <ArrowLeft size={17} />
            Back to dashboard
          </Link>

          <p className="dashboard-eyebrow">
            LINK PERFORMANCE
          </p>

          <h1>Link Analytics</h1>

          <p className="analytics-subtitle">
            Detailed performance for your short link.
          </p>
        </div>
      </header>

      <AnalyticsOverview
        analytics={analytics}
        shortCode={shortCode}
        baseUrl={baseUrl}
      />

      <ClicksOverTimeChart timeline={timeline} />

      <div className="analytics-grid">
        <DeviceBreakdown devices={devices} />

        <AnalyticsBreakdown
          browsers={browsers}
          operatingSystems={operatingSystems}
          referrers={referrers}
        />
      </div>
    </div>
  );
}

export default Analytics;
