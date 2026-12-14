import React, { memo } from "react";
import { Eye, Tag, AlertCircle } from "../Icons";
import "../../shadcn.css";

const CakeCard = memo(function CakeCard({ cake, onSeeMore }) {
  // Safe description extraction
  const rawDesc = cake.Description ? String(cake.Description).trim() : "";
  const displayDesc = rawDesc
    ? rawDesc.length > 75
      ? rawDesc.slice(0, 75) + "..."
      : rawDesc
    : "Delicious freshly baked cake handcrafted with love.";

  // Safe tags extraction
  const tagsList = cake.Tags
    ? String(cake.Tags)
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  return (
    <div
      className="shadcn-card"
      style={{
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        height: "100%",
      }}
    >
      {/* Card Image */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "230px",
          backgroundColor: "#f4f4f5",
          overflow: "hidden",
        }}
      >
        <img
          src={cake["Image Link"] || "./img/Background_SpecialCakes.png"}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "./img/Background_SpecialCakes.png";
          }}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            transition: "transform 0.3s ease",
          }}
          alt={cake.Name || "Cake"}
        />

        {/* Price badge overlaid on top right */}
        {cake.Price && cake.Price !== "N/A" && (
          <div
            style={{
              position: "absolute",
              top: "10px",
              right: "10px",
              backgroundColor: "rgba(24, 24, 27, 0.85)",
              color: "#ffffff",
              backdropFilter: "blur(4px)",
              padding: "0.25rem 0.625rem",
              borderRadius: "9999px",
              fontSize: "0.75rem",
              fontWeight: 600,
              letterSpacing: "0.02em",
            }}
          >
            {cake.Price}
          </div>
        )}
      </div>

      {/* Card Body */}
      <div
        className="shadcn-card-content"
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: "0.5rem",
          padding: "1rem 1.25rem",
        }}
      >
        <h4
          className="shadcn-card-title"
          style={{
            fontSize: "1.05rem",
            margin: 0,
            lineHeight: 1.3,
          }}
        >
          {cake.Name}
        </h4>

        <p
          className="shadcn-card-description"
          style={{
            fontSize: "0.85rem",
            lineHeight: 1.45,
            color: "#52525b",
            margin: 0,
            flex: 1,
          }}
        >
          {displayDesc}
        </p>

        {/* Tags preview */}
        {tagsList.length > 0 && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.35rem",
              marginTop: "0.25rem",
            }}
          >
            {tagsList.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="shadcn-badge"
                style={{
                  backgroundColor: "#f4f4f5",
                  color: "#52525b",
                  fontSize: "0.7rem",
                  padding: "0.15rem 0.5rem",
                }}
              >
                <Tag size={10} style={{ marginRight: "3px" }} />
                {tag}
              </span>
            ))}
            {tagsList.length > 3 && (
              <span
                className="shadcn-badge"
                style={{
                  backgroundColor: "#f4f4f5",
                  color: "#a1a1aa",
                  fontSize: "0.7rem",
                  padding: "0.15rem 0.4rem",
                }}
              >
                +{tagsList.length - 3}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Card Footer Button */}
      <div
        className="shadcn-card-footer"
        style={{
          padding: "0.75rem 1.25rem 1.25rem 1.25rem",
          borderTop: "1px solid #f4f4f5",
        }}
      >
        <button
          type="button"
          className="shadcn-btn shadcn-btn-outline"
          style={{ width: "100%" }}
          data-bs-toggle="modal"
          data-bs-target="#NoreesCakeSeeMoreModal"
          onClick={() => onSeeMore(cake)}
        >
          <Eye size={15} />
          See its Features!
        </button>
      </div>
    </div>
  );
});

const CakeTiles = ({ ModalSeeMoreCake, Cakes }) => {
  if (!Cakes) {
    return (
      <div
        className="shadcn-card"
        style={{
          gridColumn: "1 / -1",
          textAlign: "center",
          padding: "3rem 1.5rem",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "0.5rem",
        }}
      >
        <div className="spinner-border text-secondary" role="status">
          <span className="visually-hidden">Loading cakes...</span>
        </div>
        <p className="shadcn-card-description mt-2">Loading cakes from bakery...</p>
      </div>
    );
  }

  if (Cakes.length === 0) {
    return (
      <div
        className="shadcn-card"
        style={{
          gridColumn: "1 / -1",
          textAlign: "center",
          padding: "3rem 1.5rem",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "0.5rem",
        }}
      >
        <AlertCircle size={32} style={{ color: "#a1a1aa" }} />
        <h3 className="shadcn-card-title">No Cakes Found</h3>
        <p className="shadcn-card-description">
          No cakes match your active tags or search criteria.
        </p>
      </div>
    );
  }

  return Cakes.map((cake) => (
    <CakeCard
      key={cake.id ?? cake.Name}
      cake={cake}
      onSeeMore={ModalSeeMoreCake}
    />
  ));
};

export default memo(CakeTiles);
