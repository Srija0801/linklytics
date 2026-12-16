
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

function AnalyticsBreakdown({
  browsers,
  operatingSystems,
  referrers,
}) {
  return (
    <>
      {/* Browser statistics */}
      <section className="analytics-chart-card">
        <div className="section-heading">
          <div>
            <h2>Browser statistics</h2>
            <p>Browsers used by visitors.</p>
          </div>
        </div>

        {browsers.length === 0 ? (
          <div className="chart-empty">
            No browser data available.
          </div>
        ) : (
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={browsers} layout="vertical">
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                />

                <XAxis
                  type="number"
                  allowDecimals={false}
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  width={90}
                  tick={{ fontSize: 11 }}
                />

                <Tooltip />

                <Bar
                  dataKey="clicks"
                  fill="#7550e8"
                  radius={[0, 5, 5, 0]}
                  isAnimationActive={true}
                  animationDuration={1000}
                  animationEasing="ease-out"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Operating systems */}
      <section className="analytics-chart-card">
        <div className="section-heading">
          <div>
            <h2>Operating systems</h2>
            <p>Operating systems used by visitors.</p>
          </div>
        </div>

        {operatingSystems.length === 0 ? (
          <div className="chart-empty">
            No operating system data available.
          </div>
        ) : (
          <div className="analytics-list">
            {operatingSystems.map((item) => (
              <div
                className="analytics-list-row"
                key={item.name}
              >
                <span>{item.name}</span>
                <strong>{item.clicks} clicks</strong>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Referrer statistics */}
      <section className="analytics-chart-card">
        <div className="section-heading">
          <div>
            <h2>Referrer statistics</h2>
            <p>Where your visitors came from.</p>
          </div>
        </div>

        {referrers.length === 0 ? (
          <div className="chart-empty">
            No referrer data available.
          </div>
        ) : (
          <div className="analytics-list">
            {referrers.map((item) => (
              <div
                className="analytics-list-row"
                key={item.name}
              >
                <span>{item.name}</span>
                <strong>{item.clicks} clicks</strong>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default AnalyticsBreakdown;
