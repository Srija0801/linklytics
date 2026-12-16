
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

import {
  Monitor,
  Smartphone,
  Tablet,
} from "lucide-react";

const COLORS = ["#7550e8", "#3d82e8", "#16a085", "#f0a43a", "#e56b8a"];

function DeviceBreakdown({ devices }) {
  const deviceIcon = (device) => {
    if (device.toLowerCase() === "mobile") {
      return <Smartphone size={18} />;
    }

    if (device.toLowerCase() === "tablet") {
      return <Tablet size={18} />;
    }

    return <Monitor size={18} />;
  };

  return (
    <section className="analytics-chart-card">
      <div className="section-heading">
        <div>
          <h2>Device breakdown</h2>
          <p>Devices used by visitors.</p>
        </div>
      </div>

      {devices.length === 0 ? (
        <div className="chart-empty">
          No device data available.
        </div>
      ) : (
        <>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  isAnimationActive={true}
                  animationDuration={1000}
                  animationEasing="ease-out"
                  data={devices}
                  dataKey="clicks"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  label
                >
                  {devices.map((item, index) => (
                    <Cell
                      key={item.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="analytics-legend">
            {devices.map((item) => (
              <div key={item.name}>
                {deviceIcon(item.name)}
                <span>{item.name}</span>
                <strong>{item.clicks}</strong>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default DeviceBreakdown;
