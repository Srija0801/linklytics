
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

function ClicksOverTimeChart({ timeline }) {
  return (
    <section className="analytics-chart-card">
      <div className="section-heading">
        <div>
          <h2>Clicks over time</h2>
          <p>Daily click activity for this link.</p>
        </div>
      </div>

      {timeline.length === 0 ? (
        <div className="chart-empty">
          No click activity yet.
        </div>
      ) : (
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={timeline}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="date"
                tick={{ fontSize: 11 }}
              />

              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11 }}
              />

              <Tooltip />

              <Line
  type="monotone"
  dataKey="clicks"
  stroke="#7550e8"
  strokeWidth={3}
  dot={{ r: 4, fill: "#7550e8" }}
  activeDot={{ r: 7 }}
  isAnimationActive={true}
  animationDuration={1200}
  animationEasing="ease-out"
/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

export default ClicksOverTimeChart;
