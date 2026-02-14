import { useEffect, useState } from "react";
import API from "../api/axios";
import ResourceCard from "../components/ResourceCard";
import { useToast } from "../context/ToastContext";

function MyResources() {
  const [resources, setResources] = useState([]);
  const [selectedResourceRequests, setSelectedResourceRequests] = useState([]);
  const [loadingRequestsFor, setLoadingRequestsFor] = useState(null);
  const { showSuccess, showError } = useToast();

  const fetchResources = async () => {
    try {
      const res = await API.get("/resources/my");
      setResources(res.data);
    } catch (error) {
      console.error("Error fetching resources:", error);
      showError("Failed to load your resources");
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const handleDelete = async (id) => {
    try {
      await API.delete(`/resources/${id}`);
      setResources(resources.filter((r) => r._id !== id));
      showSuccess("Resource deleted");
    } catch (error) {
      console.error("Error deleting resource:", error);
      showError("Failed to delete resource");
    }
  };

  const fetchRequestsForResource = async (resourceId) => {
    try {
      setLoadingRequestsFor(resourceId);
      const res = await API.get(`/requests/owner`);
      // filter requests for this resource
      const reqs = res.data.filter(
        (r) => r.resource && r.resource._id === resourceId,
      );
      setSelectedResourceRequests(reqs);
    } catch (error) {
      console.error("Error fetching requests for resource:", error);
      showError("Failed to load requests for this resource");
    } finally {
      setLoadingRequestsFor(null);
    }
  };

  const handleUpdateRequest = async (requestId, status) => {
    try {
      await API.put(`/requests/${requestId}/status`, { status });
      showSuccess(`Request ${status}`);
      // refresh lists
      fetchResources();
      if (loadingRequestsFor) fetchRequestsForResource(loadingRequestsFor);
    } catch (error) {
      console.error("Error updating request:", error);
      showError("Failed to update request status");
    }
  };

  return (
    <div className="page-container">
      <h2>📦 My Resources</h2>
      <div className="resources-grid">
        {resources.map((r) => (
          <div key={r._id} className="resource-item">
            <ResourceCard resource={r} />
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <button
                onClick={() => handleDelete(r._id)}
                className="nav-button cancel-btn"
              >
                Delete
              </button>
              <button
                onClick={() => fetchRequestsForResource(r._id)}
                className="nav-button"
                disabled={loadingRequestsFor === r._id}
              >
                {loadingRequestsFor === r._id ? "Loading..." : "View Requests"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedResourceRequests.length > 0 && (
        <div style={{ marginTop: 30 }}>
          <h3>Incoming Requests</h3>
          <div className="requests-grid">
            {selectedResourceRequests.map((req) => (
              <div key={req._id} className="request-card">
                <div className="request-header">
                  <h4>{req.requester?.name || "User"}</h4>
                  <div className="status-badge">{req.status}</div>
                </div>
                <div className="request-content">
                  <p>{req.message}</p>
                  <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                    <button
                      onClick={() => handleUpdateRequest(req._id, "accepted")}
                      className="nav-button"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => handleUpdateRequest(req._id, "rejected")}
                      className="nav-button cancel-btn"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default MyResources;
