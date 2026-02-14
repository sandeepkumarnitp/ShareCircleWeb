import { useEffect, useState } from "react";
import API from "../api/axios";
import { useToast } from "../context/ToastContext";

function MyRequests() {
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const { showError } = useToast();

  useEffect(() => {
    fetchRequests();
  }, []);

  useEffect(() => {
    filterRequests();
  }, [requests, activeFilter]);

  const fetchRequests = async () => {
    try {
      setIsLoading(true);
      setError("");
      const res = await API.get("/requests");
      setRequests(res.data);
    } catch (error) {
      console.error("Error fetching requests:", error);
      const errorMessage = "Failed to load your requests. Please try again.";
      setError(errorMessage);
      showError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const filterRequests = () => {
    if (activeFilter === "all") {
      setFilteredRequests(requests);
    } else {
      setFilteredRequests(
        requests.filter((req) => req.status === activeFilter),
      );
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "#ff9800";
      case "accepted":
        return "#4caf50";
      case "rejected":
        return "#f44336";
      default:
        return "#9e9e9e";
    }
  };

  const getStatusEmoji = (status) => {
    switch (status) {
      case "pending":
        return "⏳";
      case "accepted":
        return "✅";
      case "rejected":
        return "❌";
      default:
        return "❓";
    }
  };

  const getStats = () => {
    const total = requests.length;
    const pending = requests.filter((req) => req.status === "pending").length;
    const accepted = requests.filter((req) => req.status === "accepted").length;
    const rejected = requests.filter((req) => req.status === "rejected").length;
    return { total, pending, accepted, rejected };
  };

  const stats = getStats();

  if (isLoading) {
    return (
      <div className="page-container">
        <div className="spinner"></div>
        <p style={{ textAlign: "center", color: "#666" }}>
          Loading your requests...
        </p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📋 My Requests</h1>
        <p style={{ textAlign: "center", color: "#666", marginBottom: "30px" }}>
          Track all your resource requests and their status
        </p>
      </div>

      {/* Statistics */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{stats.total}</div>
          <div className="stat-label">Total Requests</div>
        </div>
        <div className="stat-card">
          <div className="stat-number" style={{ color: "#ff9800" }}>
            {stats.pending}
          </div>
          <div className="stat-label">Pending</div>
        </div>
        <div className="stat-card">
          <div className="stat-number" style={{ color: "#4caf50" }}>
            {stats.accepted}
          </div>
          <div className="stat-label">Accepted</div>
        </div>
        <div className="stat-card">
          <div className="stat-number" style={{ color: "#f44336" }}>
            {stats.rejected}
          </div>
          <div className="stat-label">Rejected</div>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="filter-buttons">
        <button
          className={`filter-btn ${activeFilter === "all" ? "active" : ""}`}
          onClick={() => setActiveFilter("all")}
        >
          All ({stats.total})
        </button>
        <button
          className={`filter-btn ${activeFilter === "pending" ? "active" : ""}`}
          onClick={() => setActiveFilter("pending")}
        >
          Pending ({stats.pending})
        </button>
        <button
          className={`filter-btn ${activeFilter === "accepted" ? "active" : ""}`}
          onClick={() => setActiveFilter("accepted")}
        >
          Accepted ({stats.accepted})
        </button>
        <button
          className={`filter-btn ${activeFilter === "rejected" ? "active" : ""}`}
          onClick={() => setActiveFilter("rejected")}
        >
          Rejected ({stats.rejected})
        </button>
      </div>

      {error && (
        <div
          className="error-message"
          style={{ textAlign: "center", margin: "20px 0" }}
        >
          {error}
          <button
            onClick={fetchRequests}
            style={{
              display: "block",
              margin: "10px auto",
              padding: "8px 16px",
              background: "#2e7d32",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            Try Again
          </button>
        </div>
      )}

      {!error && filteredRequests.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>No requests found</h3>
          <p>
            {activeFilter === "all"
              ? "You haven't made any requests yet. Browse resources and make your first request!"
              : `No ${activeFilter} requests found.`}
          </p>
        </div>
      ) : (
        <div className="requests-grid">
          {filteredRequests.map((req) => (
            <div key={req._id} className="request-card">
              <div className="request-header">
                <h3 className="resource-title">
                  {req.resource?.title || "Resource"}
                </h3>
                <div
                  className="status-badge"
                  style={{
                    backgroundColor: getStatusColor(req.status),
                    color: "white",
                  }}
                >
                  {getStatusEmoji(req.status)}{" "}
                  {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                </div>
              </div>

              <div className="request-content">
                <div className="request-message">
                  <strong>Your Message:</strong>
                  <p>{req.message}</p>
                </div>

                <div className="request-details">
                  <div className="detail-item">
                    <span className="detail-label">📂 Category:</span>
                    <span className="detail-value">
                      {req.resource?.category || "N/A"}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">📅 Requested:</span>
                    <span className="detail-value">
                      {new Date(req.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {req.updatedAt !== req.createdAt && (
                    <div className="detail-item">
                      <span className="detail-label">🔄 Last Updated:</span>
                      <span className="detail-value">
                        {new Date(req.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyRequests;
