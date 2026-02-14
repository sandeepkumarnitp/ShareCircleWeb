import { useState, useContext } from "react";
import API from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Link } from "react-router-dom";

function ResourceCard({ resource, onRequestSent }) {
  const { user } = useContext(AuthContext);
  const { showSuccess, showError } = useToast();
  const [message, setMessage] = useState("");
  const [isRequesting, setIsRequesting] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);

  const isOwner =
    user &&
    resource.owner &&
    String(resource.owner._id || resource.owner) === String(user.id);

  const handleRequest = async () => {
    if (!user) {
      showError("Please login to request resources");
      return;
    }

    if (isOwner) {
      showError("You cannot request your own resource");
      return;
    }

    if (!message.trim()) {
      showError("Please enter a message with your request");
      return;
    }

    setIsRequesting(true);
    try {
      await API.post(`/requests/${resource._id}`, { message });
      showSuccess("Request sent successfully!");
      setMessage("");
      setShowRequestForm(false);
      if (onRequestSent) onRequestSent();
    } catch (error) {
      console.error("Error sending request:", error);
      showError("Failed to send request. Please try again.");
    } finally {
      setIsRequesting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "available":
        return "#4caf50";
      case "requested":
        return "#ff9800";
      case "completed":
        return "#2196f3";
      default:
        return "#666";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "available":
        return "✅";
      case "requested":
        return "⏳";
      case "completed":
        return "✅";
      default:
        return "❓";
    }
  };

  return (
    <div className="resource-card">
      <div className="card-header">
        <div className="card-category">
          <span className="category-badge">{resource.category}</span>
        </div>
        <div className="card-status">
          <span
            className="status-badge"
            style={{ backgroundColor: getStatusColor(resource.status) }}
          >
            {getStatusIcon(resource.status)} {resource.status}
          </span>
        </div>
      </div>

      <div className="card-content">
        <h3 className="card-title">
          <Link
            to={`/resource/${resource._id}`}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            {resource.title}
          </Link>
        </h3>
        <p className="card-description">{resource.description}</p>

        {resource.averageRating !== undefined && (
          <div style={{ marginTop: 8, color: "#666" }}>
            ⭐ {resource.averageRating} / 5
          </div>
        )}

        <div className="card-owner">
          <div className="owner-avatar">
            <span className="avatar-icon">👤</span>
          </div>
          <div className="owner-info">
            <span className="owner-name">{resource.owner.name}</span>
            <span className="owner-email">{resource.owner.email}</span>
          </div>
        </div>
      </div>

      {user && resource.status === "available" && !isOwner && (
        <div className="card-actions">
          {!showRequestForm ? (
            <button
              className="request-btn primary"
              onClick={() => setShowRequestForm(true)}
            >
              📝 Request Resource
            </button>
          ) : (
            <div className="request-form">
              <textarea
                placeholder="Tell the owner why you need this resource..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows="3"
                className="request-message"
              />
              <div className="form-actions">
                <button
                  className="request-btn secondary"
                  onClick={() => setShowRequestForm(false)}
                  disabled={isRequesting}
                >
                  Cancel
                </button>
                <button
                  className="request-btn primary"
                  onClick={handleRequest}
                  disabled={isRequesting || !message.trim()}
                >
                  {isRequesting ? "Sending..." : "Send Request"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {user && resource.status !== "available" && (
        <div className="card-status-message">
          {resource.status === "requested" &&
            "This resource is currently requested"}
          {resource.status === "completed" && "This resource has been shared"}
        </div>
      )}
    </div>
  );
}

export default ResourceCard;
