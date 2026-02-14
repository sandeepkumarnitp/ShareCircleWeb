import { useEffect, useState, useContext } from "react";
import { useParams } from "react-router-dom";
import API from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

function ResourceDetail() {
  const { id } = useParams();
  const [resource, setResource] = useState(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useContext(AuthContext);
  const { showSuccess, showError } = useToast();

  const fetchResource = async () => {
    try {
      const res = await API.get(`/resources/${id}`);
      setResource(res.data);
    } catch (err) {
      console.error("Error fetching resource:", err);
    }
  };

  useEffect(() => {
    fetchResource();
  }, [id]);

  const submitRating = async () => {
    if (!user) return showError("Please login to submit a rating");
    if (String(resource.owner._id || resource.owner) === String(user.id))
      return showError("Owners cannot rate their own resource");
    setIsSubmitting(true);
    try {
      const res = await API.post(`/resources/${id}/rate`, {
        value: ratingValue,
        comment,
      });
      setResource(res.data);
      showSuccess("Rating submitted");
      setComment("");
    } catch (err) {
      console.error(err);
      showError("Failed to submit rating");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!resource)
    return (
      <div className="page-container">
        <div className="spinner"></div>
      </div>
    );

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>{resource.title}</h1>
        <p style={{ color: "#666" }}>{resource.description}</p>
      </div>

      <div className="detail-grid">
        <div className="detail-main">
          <div className="owner-block">
            <strong>Owner:</strong> {resource.owner?.name} (
            {resource.owner?.email})
          </div>

          <div className="rating-block">
            <h3>Average Rating: {resource.averageRating || 0} / 5</h3>
            <div className="ratings-list">
              {resource.ratings && resource.ratings.length > 0 ? (
                resource.ratings
                  .slice()
                  .reverse()
                  .map((r, idx) => (
                    <div key={idx} className="rating-item">
                      <div>
                        <strong>{r.value} / 5</strong>
                      </div>
                      <div style={{ color: "#555" }}>{r.comment}</div>
                    </div>
                  ))
              ) : (
                <div>No ratings yet</div>
              )}
            </div>

            <div style={{ marginTop: 20 }}>
              <h4>Leave a rating</h4>
              <div>
                <label>Score: </label>
                <select
                  value={ratingValue}
                  onChange={(e) => setRatingValue(Number(e.target.value))}
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                placeholder="Write a short comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                style={{ width: "100%", marginTop: 8 }}
              />
              <div style={{ marginTop: 8 }}>
                <button
                  className="nav-button"
                  onClick={submitRating}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Submitting..." : "Submit Rating"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResourceDetail;
