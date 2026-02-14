import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useToast } from "../context/ToastContext";

function AddResource() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  const categories = [
    "Books",
    "Electronics",
    "Tools",
    "Clothing",
    "Furniture",
    "Sports",
    "Music",
    "Art",
    "Vehicles",
    "Home & Garden",
    "Other",
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess("");

    // Validation
    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.category
    ) {
      const errorMsg = "Please fill in all fields";
      setError(errorMsg);
      showError(errorMsg);
      setIsLoading(false);
      return;
    }

    try {
      await API.post("/resources", formData);
      setSuccess("Resource added successfully! Redirecting...");
      showSuccess("Resource shared successfully!");
      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (error) {
      console.error("Error adding resource:", error);
      const errorMessage =
        error.response?.data?.message ||
        "Failed to add resource. Please try again.";
      setError(errorMessage);
      showError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="form-container">
      <h2>➕ Share a Resource</h2>
      <p style={{ textAlign: "center", color: "#666", marginBottom: "30px" }}>
        Help your community by sharing what you have
      </p>

      {error && <div className="form-error">{error}</div>}
      {success && <div className="form-success">{success}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="title">
            📝 Resource Title
          </label>
          <input
            id="title"
            name="title"
            type="text"
            placeholder="What are you sharing?"
            value={formData.title}
            onChange={handleChange}
            required
            disabled={isLoading}
            maxLength="100"
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="category">
            🏷️ Category
          </label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
            disabled={isLoading}
            className="category-select"
          >
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="description">
            📖 Description
          </label>
          <textarea
            id="description"
            name="description"
            placeholder="Describe your resource in detail..."
            value={formData.description}
            onChange={handleChange}
            required
            disabled={isLoading}
            rows="4"
            maxLength="500"
          />
          <small style={{ color: "#666", fontSize: "12px" }}>
            {formData.description.length}/500 characters
          </small>
        </div>

        <button type="submit" disabled={isLoading}>
          {isLoading ? "🔄 Adding Resource..." : "🚀 Share Resource"}
        </button>
      </form>

      <div className="form-footer">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="cancel-btn"
          disabled={isLoading}
        >
          ← Back to Home
        </button>
      </div>
    </div>
  );
}

export default AddResource;
