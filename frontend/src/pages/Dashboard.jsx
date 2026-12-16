
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";

import api from "../api/axios";
import { useAuth } from "../context/useAuth";

import DashboardSidebar from "../components/dashboard/DashboardSidebar";
import DashboardStats from "../components/dashboard/DashboardStats";
import CreateUrlForm from "../components/dashboard/CreateUrlForm";
import UrlList from "../components/dashboard/UrlList";

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");

  const [minExpirationDate] = useState(() => {
    const date = new Date(Date.now() + 60000);

    const offset = date.getTimezoneOffset();
    date.setMinutes(date.getMinutes() - offset);

    return date.toISOString().slice(0, 16);
  });

  const [form, setForm] = useState({
    originalUrl: "",
    customAlias: "",
    expiresAt: "",
  });

  // Fetch user's URLs
  const fetchUrls = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/urls");

      setUrls(response.data.data || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your links."
      );
    } finally {
      setLoading(false);
    }
  }, []);

 useEffect(() => {
  const loadUrls = async () => {
    await fetchUrls();
  };

  loadUrls();
}, [fetchUrls]);

  // Create a short URL
  const handleCreate = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      setCreating(true);

      const payload = {
        originalUrl: form.originalUrl.trim(),
      };

      if (form.customAlias.trim()) {
        payload.customAlias = form.customAlias.trim();
      }

      if (form.expiresAt) {
        payload.expiresAt = new Date(form.expiresAt).toISOString();
      }

      await api.post("/urls", payload);

      setForm({
        originalUrl: "",
        customAlias: "",
        expiresAt: "",
      });

      setSuccess("Your short link was created successfully!");

      await fetchUrls();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to create your short link."
      );
    } finally {
      setCreating(false);
    }
  };

  // Copy a short URL
  const handleCopy = async (shortUrl) => {
    try {
      await navigator.clipboard.writeText(shortUrl);

      setSuccess("Short link copied to clipboard!");
      setError("");
    } catch {
      setError("Unable to copy the link. Please copy it manually.");
    }
  };

  // Delete a short URL
  const handleDelete = async (shortCode) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this short URL? Its click analytics will also be deleted."
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/urls/${shortCode}`);

      setSuccess("Short URL deleted successfully!");

      await fetchUrls();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete this URL."
      );
    }
  };

  // Navigate to URL analytics
  const handleAnalytics = (shortCode) => {
    navigate(`/analytics/${shortCode}`);
  };

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Calculate total clicks
  const totalClicks = urls.reduce(
    (total, url) => total + (url.clickCount || 0),
    0
  );

  // Search, filter and sort URLs
  const filteredUrls = [...urls]
    .filter((url) => {
      const query = searchTerm.toLowerCase();

      const matchesSearch =
        url.shortCode.toLowerCase().includes(query) ||
        url.originalUrl.toLowerCase().includes(query);

      const isExpired =
        url.expiresAt && new Date(url.expiresAt) <= new Date();

      const isActive = url.isActive && !isExpired;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && isActive) ||
        (statusFilter === "inactive" && !isActive);

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();

      return sortOrder === "newest"
        ? dateB - dateA
        : dateA - dateB;
    });

  return (
    <div className="dashboard-layout">
      <DashboardSidebar
        user={user}
        onLogout={handleLogout}
      />

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">OVERVIEW</p>

            <h1>Dashboard</h1>

            <p className="dashboard-subtitle">
              Manage your short links and track their performance.
            </p>
          </div>
        </header>

        <DashboardStats
          totalLinks={urls.length}
          totalClicks={totalClicks}
          loading={loading}
        />

        <CreateUrlForm
          form={form}
          setForm={setForm}
          minExpirationDate={minExpirationDate}
          creating={creating}
          onSubmit={handleCreate}
        />

        {error && (
          <div className="dashboard-message error-message">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {success && (
          <div className="dashboard-message success-message">
            {success}
          </div>
        )}

        <UrlList
          urls={urls}
          filteredUrls={filteredUrls}
          loading={loading}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          sortOrder={sortOrder}
          setSortOrder={setSortOrder}
          onCopy={handleCopy}
          onDelete={handleDelete}
          onAnalytics={handleAnalytics}
          apiBaseURL={api.defaults.baseURL}
        />
      </main>
    </div>
  );
}

export default Dashboard;
