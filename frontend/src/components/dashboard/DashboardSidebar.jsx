
import {
  Link2,
  Link as LinkIcon,
  LogOut,
} from "lucide-react";

function DashboardSidebar({ user, onLogout }) {
  return (
    <aside className="dashboard-sidebar">
      <div className="dashboard-brand">
        <span className="brand-icon">
          <Link2 size={22} />
        </span>
        <span>Linklytics</span>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-heading">WORKSPACE</p>

        <button className="sidebar-link active">
          <LinkIcon size={18} />
          Dashboard
        </button>
      </div>

      <div className="sidebar-bottom">
        <div className="sidebar-user">
          <div className="user-avatar">
            {(user?.name || user?.email || "U")
              .charAt(0)
              .toUpperCase()}
          </div>

          <div className="user-details">
            <strong>{user?.name || "User"}</strong>
            <span>{user?.email || ""}</span>
          </div>
        </div>

        <button
          className="logout-button"
          onClick={onLogout}
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default DashboardSidebar;
