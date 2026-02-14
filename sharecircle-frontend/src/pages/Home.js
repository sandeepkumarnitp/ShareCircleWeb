import React, { useEffect, useState, useRef } from "react";
import API from "../api/axios";
import ResourceCard from "../components/ResourceCard";
import SearchBar from "../components/SearchBar";
import CategoryFilter from "../components/CategoryFilter";
import "../App.css";

const Home = () => {
  const [resources, setResources] = useState([]);
  const [filteredResources, setFilteredResources] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visibleCount, setVisibleCount] = useState(6);
  const resourcesRef = useRef(null);

  const fetchResources = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await API.get("/resources");
      setResources(res.data);
      setFilteredResources(res.data);
    } catch (error) {
      console.error("Error fetching resources:", error);
      setError("Failed to load resources. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  useEffect(() => {
    let filtered = resources;
    if (searchTerm) {
      filtered = filtered.filter(
        (resource) =>
          resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          resource.description
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          resource.category.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }
    if (selectedCategory) {
      filtered = filtered.filter(
        (resource) => resource.category === selectedCategory,
      );
    }
    setFilteredResources(filtered);
    setVisibleCount(6); // Reset visible count when filters change
  }, [searchTerm, selectedCategory, resources]);

  const handleExploreNow = () => {
    resourcesRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 6);
  };

  const handleRefresh = () => {
    fetchResources();
  };

  const visibleResources = filteredResources.slice(0, visibleCount);
  const hasMore = visibleCount < filteredResources.length;

  return (
    <div>
      <div className="hero">
        <div className="hero-text">
          <h1>Eco Friendly ShareCircle</h1>
          <p>Share resources and build sustainable community.</p>
          <div className="hero-stats">
            <div className="stat">
              <span className="stat-number">{resources.length}</span>
              <span className="stat-label">Resources Available</span>
            </div>
            <div className="stat">
              <span className="stat-number">
                {resources.filter((r) => r.status === "available").length}
              </span>
              <span className="stat-label">Available Now</span>
            </div>
          </div>
          <button onClick={handleExploreNow}>Explore Now</button>
        </div>

        <img
          src="https://images.unsplash.com/photo-1607083206968-13611e3d76db"
          alt="eco"
          width="350"
          style={{ borderRadius: "20px" }}
        />
      </div>

      <div ref={resourcesRef} className="filters">
        <SearchBar onSearch={setSearchTerm} />
        <CategoryFilter onFilter={setSelectedCategory} />
        <button onClick={handleRefresh} className="refresh-btn">
          🔄 Refresh
        </button>
      </div>

      {error && (
        <div className="error-message">
          <p>{error}</p>
          <button onClick={handleRefresh}>Try Again</button>
        </div>
      )}

      {loading ? (
        <div className="loading">
          <p>Loading resources...</p>
        </div>
      ) : (
        <>
          <div className="resource-stats">
            <p>
              Showing {visibleResources.length} of {filteredResources.length}{" "}
              resources
            </p>
          </div>

          <div className="cards">
            {visibleResources.map((resource) => (
              <ResourceCard key={resource._id} resource={resource} />
            ))}
          </div>

          {hasMore && (
            <div className="load-more">
              <button onClick={handleLoadMore} className="load-more-btn">
                Load More Resources
              </button>
            </div>
          )}

          {filteredResources.length === 0 && !loading && (
            <div className="no-resources">
              <p>No resources found matching your criteria.</p>
              <p>Try adjusting your search or filters.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Home;
