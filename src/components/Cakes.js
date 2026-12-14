import { useEffect, useState, useLayoutEffect, useMemo, useCallback } from "react";
import { useLocation } from "react-router";
import { Search, Tag, X } from "./Icons";
import CakeTiles from "./Small_Components/CakeTiles";
import fetchCakes from "../lib/fetchCakes";
import "../shadcn.css";

const Cakes = ({
  Cakes: propCakes = [],
  BackupCakes = [],
  setCakes,
  setBackupCakes,
}) => {
  const location = useLocation();

  const [ActiveCakeTags, setActiveCakeTags] = useState([]);
  const [SearchCakes, setSearchCakes] = useState("");
  const [isLoadingCakes, setIsLoadingCakes] = useState(false);

  const [SeeMoreCakesModal, setSeeMoreCakesModal] = useState({
    Name: "Cake Details",
    "Image Link": "",
    Description: "",
    Price: "N/A",
    Tags: "",
  });

  // Ensure master cakes are loaded if entering /Cakes directly
  useEffect(() => {
    if (!BackupCakes || BackupCakes.length === 0) {
      setIsLoadingCakes(true);
      fetchCakes()
        .then((fetched) => {
          if (fetched && fetched.length > 0) {
            if (setBackupCakes) setBackupCakes(fetched);
            if (setCakes) setCakes(fetched);
          }
        })
        .finally(() => {
          setIsLoadingCakes(false);
        });
    }
  }, [BackupCakes, setBackupCakes, setCakes]);

  // Extract all unique tags safely from master list (computed once)
  const allAvailableTags = useMemo(() => {
    const masterList = BackupCakes?.length ? BackupCakes : propCakes;
    const tagSet = new Set();
    (masterList || []).forEach((cake) => {
      if (cake.Tags) {
        String(cake.Tags)
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
          .forEach((t) => tagSet.add(t));
      }
    });
    return Array.from(tagSet).sort((a, b) =>
      a.toLowerCase().localeCompare(b.toLowerCase())
    );
  }, [BackupCakes, propCakes]);

  // Parse tags from URL params if present (e.g. ?Birthday or ?tag1+tag2)
  useLayoutEffect(() => {
    if (!location.search) return;
    const cleanSearch = location.search.replace(/^\?/, "");
    const parts = cleanSearch
      .split("+")
      .map((p) => decodeURIComponent(p.replace(/%20/g, " ").trim()))
      .filter(Boolean);

    if (parts.length > 0) {
      setActiveCakeTags(parts);
    }
  }, [location.search]);

  // Fast, instant memoized filtering (runs locally without updating parent state)
  const displayedCakes = useMemo(() => {
    const masterList = BackupCakes?.length ? BackupCakes : propCakes;
    if (!masterList || masterList.length === 0) return [];

    // Fast-path: return master list directly when no filters are active
    if (ActiveCakeTags.length === 0 && !SearchCakes.trim()) {
      return masterList;
    }

    const lowerTags = ActiveCakeTags.map((t) => t.toLowerCase());
    const query = SearchCakes.trim().toLowerCase();

    return masterList.filter((cake) => {
      const cakeTags = (cake.Tags || "").toLowerCase();
      const cakeName = (cake.Name || "").toLowerCase();
      const cakeDesc = (cake.Description || "").toLowerCase();

      // Tag filter check
      if (lowerTags.length > 0) {
        const matchesAnyTag = lowerTags.some(
          (t) => cakeTags.includes(t) || cakeName.includes(t) || cakeDesc.includes(t)
        );
        if (!matchesAnyTag) return false;
      }

      // Search query check
      if (query) {
        const matchesSearch =
          cakeName.includes(query) ||
          cakeTags.includes(query) ||
          cakeDesc.includes(query);
        if (!matchesSearch) return false;
      }

      return true;
    });
  }, [BackupCakes, propCakes, ActiveCakeTags, SearchCakes]);

  const toggleTag = useCallback((tag) => {
    setActiveCakeTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }, []);

  const clearAllFilters = useCallback(() => {
    setActiveCakeTags([]);
    setSearchCakes("");
  }, []);

  const ModalSeeMoreCake = useCallback((cake) => {
    setSeeMoreCakesModal(cake);
  }, []);

  // Safe modal tags extraction
  const modalTags = useMemo(() => {
    if (!SeeMoreCakesModal?.Tags) return [];
    return String(SeeMoreCakesModal.Tags)
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }, [SeeMoreCakesModal]);

  return (
    <div className="shadcn-container" style={{ minHeight: "90vh", backgroundColor: "#fafafa" }}>
      {/* Modal: More Tags */}
      <div
        className="modal fade"
        id="MoreCakeTags"
        tabIndex="-1"
        aria-labelledby="MoreCakeTagsLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content" style={{ borderRadius: "12px", border: "1px solid #e4e4e7" }}>
            <div className="modal-header py-3 px-4">
              <h5 className="modal-title fs-5" id="MoreCakeTagsLabel" style={{ fontWeight: 600 }}>
                All Cake Tags
              </h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>
            <div className="modal-body p-4" style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              {allAvailableTags.map((tag) => {
                const isActive = ActiveCakeTags.includes(tag);
                return (
                  <button
                    key={"modal_tag_" + tag}
                    type="button"
                    className={`shadcn-badge ${isActive ? "shadcn-btn-primary" : "shadcn-btn-secondary"}`}
                    style={{ cursor: "pointer", padding: "0.4rem 0.75rem", fontSize: "0.8125rem" }}
                    onClick={() => toggleTag(tag)}
                  >
                    <Tag size={12} style={{ marginRight: "4px" }} />
                    {tag}
                  </button>
                );
              })}
            </div>
            <div className="modal-footer py-2 px-4">
              <button type="button" className="shadcn-btn shadcn-btn-secondary" data-bs-dismiss="modal">
                Done
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: See More Details */}
      <div
        className="modal fade"
        id="NoreesCakeSeeMoreModal"
        tabIndex="-1"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-lg modal-dialog-centered">
          <div className="modal-content" style={{ borderRadius: "16px", border: "1px solid #e4e4e7", overflow: "hidden" }}>
            <div className="modal-header py-3 px-4" style={{ borderBottom: "1px solid #f4f4f5" }}>
              <h4 className="modal-title fs-5" style={{ fontWeight: 700, margin: 0 }}>
                {SeeMoreCakesModal.Name || "Cake Details"}
              </h4>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>

            <div className="modal-body p-4">
              <div className="row g-4 align-items-center">
                <div className="col-md-6">
                  <div
                    style={{
                      width: "100%",
                      height: "320px",
                      borderRadius: "12px",
                      overflow: "hidden",
                      backgroundColor: "#f4f4f5",
                    }}
                  >
                    <img
                      src={SeeMoreCakesModal["Image Link"] || "./img/Background_SpecialCakes.png"}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "./img/Background_SpecialCakes.png";
                      }}
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      alt={SeeMoreCakesModal.Name || "Cake"}
                    />
                  </div>
                </div>

                <div className="col-md-6" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <div>
                    <span className="shadcn-label">Price</span>
                    <div style={{ fontSize: "1.25rem", fontWeight: 700, color: "#18181b" }}>
                      {SeeMoreCakesModal.Price || "N/A"}
                    </div>
                  </div>

                  <div>
                    <span className="shadcn-label">Description</span>
                    <p style={{ margin: 0, color: "#52525b", lineHeight: 1.5, fontSize: "0.95rem" }}>
                      {SeeMoreCakesModal.Description || "Delicious freshly baked cake handcrafted with love."}
                    </p>
                  </div>

                  <div>
                    <span className="shadcn-label">Tags</span>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.25rem" }}>
                      {modalTags.length > 0 ? (
                        modalTags.map((tag) => (
                          <span
                            key={"modal_tag_view_" + tag}
                            className="shadcn-badge"
                            style={{ backgroundColor: "#f4f4f5", color: "#52525b" }}
                          >
                            <Tag size={11} style={{ marginRight: "3px" }} />
                            {tag}
                          </span>
                        ))
                      ) : (
                        <span style={{ color: "#a1a1aa", fontSize: "0.85rem" }}>No tags</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer py-3 px-4" style={{ borderTop: "1px solid #f4f4f5" }}>
              <button
                type="button"
                className="shadcn-btn shadcn-btn-primary"
                data-bs-dismiss="modal"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Page Layout */}
      <div className="container-fluid py-4 px-lg-5">
        {/* Top Header / Search / Filter Bar */}
        <div
          className="shadcn-card mb-4"
          style={{
            padding: "1.25rem 1.5rem",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1rem",
              flexWrap: "wrap",
            }}
          >
            <div>
              <h2 style={{ fontSize: "1.5rem", fontWeight: 700, margin: 0, letterSpacing: "-0.02em" }}>
                Our Cake Collection
              </h2>
              <p className="shadcn-card-description mt-1">
                Explore our handcrafted specialty cakes, brownies, and pastries.
              </p>
            </div>

            {/* Search Input */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", width: "100%", maxWidth: "360px" }}>
              <div style={{ position: "relative", width: "100%" }}>
                <Search
                  size={16}
                  style={{
                    position: "absolute",
                    left: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#a1a1aa",
                  }}
                />
                <input
                  type="text"
                  className="shadcn-input"
                  style={{ paddingLeft: "2.25rem", paddingRight: SearchCakes ? "2rem" : "0.75rem" }}
                  placeholder="Search cakes by name, flavor..."
                  value={SearchCakes}
                  onChange={(e) => setSearchCakes(e.target.value)}
                />
                {SearchCakes && (
                  <button
                    type="button"
                    onClick={() => setSearchCakes("")}
                    style={{
                      position: "absolute",
                      right: "10px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      color: "#a1a1aa",
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Quick Tag Filter Pills */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              flexWrap: "wrap",
              borderTop: "1px solid #f4f4f5",
              paddingTop: "0.875rem",
            }}
          >
            <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#71717a", marginRight: "0.25rem" }}>
              Tags:
            </span>

            <button
              type="button"
              className={`shadcn-btn shadcn-btn-sm ${ActiveCakeTags.length === 0 ? "shadcn-btn-primary" : "shadcn-btn-outline"}`}
              onClick={clearAllFilters}
            >
              All Cakes
            </button>

            {allAvailableTags.slice(0, 8).map((tag) => {
              const isActive = ActiveCakeTags.includes(tag);
              return (
                <button
                  key={"quick_tag_" + tag}
                  type="button"
                  className={`shadcn-btn shadcn-btn-sm ${isActive ? "shadcn-btn-primary" : "shadcn-btn-outline"}`}
                  onClick={() => toggleTag(tag)}
                >
                  <Tag size={12} />
                  {tag}
                </button>
              );
            })}

            {allAvailableTags.length > 8 && (
              <button
                type="button"
                className="shadcn-btn shadcn-btn-sm shadcn-btn-secondary"
                data-bs-toggle="modal"
                data-bs-target="#MoreCakeTags"
              >
                More Tags ({allAvailableTags.length})
              </button>
            )}

            {(ActiveCakeTags.length > 0 || SearchCakes) && (
              <button
                type="button"
                className="shadcn-btn shadcn-btn-sm shadcn-btn-destructive ms-auto"
                onClick={clearAllFilters}
              >
                <X size={13} /> Reset Filters
              </button>
            )}
          </div>

          {/* Active Tags Summary */}
          {ActiveCakeTags.length > 0 && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
              <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "#a1a1aa", textTransform: "uppercase" }}>
                Active Filters:
              </span>
              {ActiveCakeTags.map((tag) => (
                <span
                  key={"active_tag_" + tag}
                  className="shadcn-badge shadcn-btn-primary"
                  style={{ gap: "6px", padding: "0.25rem 0.6rem", fontSize: "0.75rem" }}
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => toggleTag(tag)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "inherit",
                      cursor: "pointer",
                      padding: 0,
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Status Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "1.25rem",
            color: "#71717a",
            fontSize: "0.875rem",
          }}
        >
          <div>
            Showing <strong>{displayedCakes.length}</strong> {displayedCakes.length === 1 ? "cake" : "cakes"}
            {ActiveCakeTags.length > 0 && ` matching active tags`}
            {SearchCakes && ` for "${SearchCakes}"`}
          </div>

          {isLoadingCakes && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#a1a1aa" }}>
              <div className="spinner-border spinner-border-sm" role="status"></div>
              <span>Updating from bakery database...</span>
            </div>
          )}
        </div>

        {/* Cakes Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))",
            gap: "1.5rem",
          }}
        >
          <CakeTiles
            ModalSeeMoreCake={ModalSeeMoreCake}
            Cakes={displayedCakes}
          />
        </div>
      </div>
    </div>
  );
};

export default Cakes;
