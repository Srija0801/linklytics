
import {
  Link2,
  Loader2,
  Search,
  Filter,
  Copy,
  BarChart3,
  ExternalLink,
  Trash2,
} from "lucide-react";

function UrlList({
  urls,
  filteredUrls,
  loading,
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
  sortOrder,
  setSortOrder,
  onCopy,
  onDelete,
  onAnalytics,
  apiBaseURL,
}) {
  return (
    <section className="links-section">
      <div className="section-heading">
        <div>
          <h2>Your links</h2>
          <p>All the short links you have created.</p>
        </div>

        <span className="links-count">{urls.length} links</span>
      </div>

      <div className="link-controls">
        <div className="search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search by short code or destination..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-control">
          <Filter size={17} />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All links</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive / Expired</option>
          </select>
        </div>

        <select
          className="sort-control"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {loading ? (
        <div className="empty-state">
          <Loader2 size={26} className="spin" />
          <p>Loading your links...</p>
        </div>
      ) : urls.length === 0 ? (
        <div className="empty-state">
          <Link2 size={34} />
          <h3>No links yet</h3>
          <p>Create your first short link using the form above.</p>
        </div>
      ) : filteredUrls.length === 0 ? (
        <div className="empty-state">
          <Link2 size={34} />
          <h3>No matching links</h3>
          <p>Try changing your search or filter.</p>
        </div>
      ) : (
        <div className="links-table-wrapper">
          <table className="links-table">
            <thead>
              <tr>
                <th>SHORT LINK</th>
                <th>DESTINATION</th>
                <th>CLICKS</th>
                <th>CREATED</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredUrls.map((url) => (
                <tr key={url.id || url._id}>
                  <td>
                    <strong className="short-link">
                      {url.shortUrl || url.shortCode}
                    </strong>
                  </td>

                  <td>
                    <span
                      className="destination-url"
                      title={url.originalUrl}
                    >
                      {url.originalUrl}
                    </span>
                  </td>

                  <td>{url.clickCount || 0}</td>

                  <td>
                    {url.createdAt
                      ? new Date(url.createdAt).toLocaleDateString()
                      : "—"}
                  </td>

                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        title="Copy short link"
                        onClick={() =>
                          onCopy(
                            url.shortUrl ||
                              `${window.location.origin}/${url.shortCode}`
                          )
                        }
                      >
                        <Copy size={17} />
                      </button>

                      <button
                        type="button"
                        title="View analytics"
                        onClick={() => onAnalytics(url.shortCode)}
                      >
                        <BarChart3 size={17} />
                      </button>

                      <a
                        href={
                          url.shortUrl ||
                          `${apiBaseURL.replace(/\/api\/?$/, "")}/${url.shortCode}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        title="Open short link"
                      >
                        <ExternalLink size={17} />
                      </a>

                      <button
                        type="button"
                        title="Delete short link"
                        onClick={() => onDelete(url.shortCode)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default UrlList;
