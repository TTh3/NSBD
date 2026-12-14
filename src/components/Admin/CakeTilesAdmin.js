import React, { memo, useState, useEffect, useMemo } from "react";
import { Save, Trash2, Upload, Sparkles, Check, AlertCircle } from "../Icons";
import "../../shadcn.css";

const CakeTileItem = memo(function CakeTileItem({
  cake,
  isNew,
  onImageUpload,
  onSaveCake,
  onDeleteCake,
}) {
  // Local form state for this specific card - allows fluid typing without losing focus
  const [formData, setFormData] = useState(cake);
  const [isSaving, setIsSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setFormData(cake);
  }, [cake]);

  const hasUnsavedChanges = useMemo(() => {
    return (
      (formData.Name ?? "") !== (cake.Name ?? "") ||
      (formData["Image Link"] ?? "") !== (cake["Image Link"] ?? "") ||
      (formData.Description ?? "") !== (cake.Description ?? "") ||
      (formData.Price ?? "") !== (cake.Price ?? "") ||
      (formData.Tags ?? "") !== (cake.Tags ?? "")
    );
  }, [formData, cake]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    setJustSaved(false);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (onSaveCake) {
        await onSaveCake(formData);
      }
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2500);
    } catch (err) {
      console.error("Save error:", err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="shadcn-card" style={{ display: "flex", flexDirection: "column" }}>
      <div style={{ position: "relative" }}>
        <div
          style={{
            width: "100%",
            height: "220px",
            borderTopLeftRadius: "calc(var(--shadcn-radius) - 1px)",
            borderTopRightRadius: "calc(var(--shadcn-radius) - 1px)",
            overflow: "hidden",
            backgroundColor: "#f4f4f5",
          }}
        >
          <img
            src={formData["Image Link"] || "./img/Background_SpecialCakes.png"}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "./img/Background_SpecialCakes.png";
            }}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            alt={formData.Name || "Cake"}
          />
        </div>

        <div
          style={{
            position: "absolute",
            top: "10px",
            left: "10px",
            display: "flex",
            gap: "6px",
            flexWrap: "wrap",
          }}
        >
          {isNew && (
            <span className="shadcn-badge shadcn-badge-new">
              <Sparkles size={12} /> New Cake
            </span>
          )}
          {hasUnsavedChanges && (
            <span className="shadcn-badge shadcn-badge-unsaved">
              ● Unsaved Changes
            </span>
          )}
          {justSaved && (
            <span className="shadcn-badge shadcn-badge-saved">
              <Check size={12} /> Saved to Database
            </span>
          )}
        </div>
      </div>

      <div className="shadcn-card-content" style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.875rem" }}>
        <div className="shadcn-form-group" style={{ margin: 0 }}>
          <label className="shadcn-label">Cake Name</label>
          <input
            type="text"
            className="shadcn-input"
            value={formData.Name ?? ""}
            onChange={(e) => handleChange("Name", e.target.value)}
            placeholder="e.g. Birthday Cake"
          />
        </div>

        <div className="shadcn-form-group" style={{ margin: 0 }}>
          <label className="shadcn-label">
            <Upload size={12} /> Image (Upload or URL)
          </label>
          <div className="shadcn-file-input-wrapper">
            <input
              type="file"
              accept="image/*"
              className="shadcn-file-input"
              onChange={async (e) => {
                if (e.target.files?.[0] && onImageUpload) {
                  const uploadedUrl = await onImageUpload(e, formData.id, "Image Link");
                  if (uploadedUrl) {
                    handleChange("Image Link", uploadedUrl);
                  }
                }
              }}
            />
          </div>
          <div>
            <input
              type="text"
              className="shadcn-input"
              value={formData["Image Link"] ?? ""}
              onChange={(e) => handleChange("Image Link", e.target.value)}
              placeholder="https://..."
            />
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
          <div className="shadcn-form-group" style={{ margin: 0 }}>
            <label className="shadcn-label">Price</label>
            <input
              type="text"
              className="shadcn-input"
              value={formData.Price ?? ""}
              onChange={(e) => handleChange("Price", e.target.value)}
              placeholder="e.g. 550 PH Pesos"
            />
          </div>
          <div className="shadcn-form-group" style={{ margin: 0 }}>
            <label className="shadcn-label">Tags</label>
            <input
              type="text"
              className="shadcn-input"
              value={formData.Tags ?? ""}
              onChange={(e) => handleChange("Tags", e.target.value)}
              placeholder="Popular, Birthday"
            />
          </div>
        </div>

        <div className="shadcn-form-group" style={{ margin: 0 }}>
          <label className="shadcn-label">Description</label>
          <textarea
            className="shadcn-textarea"
            value={formData.Description ?? ""}
            onChange={(e) => handleChange("Description", e.target.value)}
            placeholder="Describe the cake, flavors, dimensions..."
            rows={2}
          />
        </div>
      </div>

      <div className="shadcn-card-footer" style={{ borderTop: "1px solid var(--shadcn-border)", marginTop: "auto", display: "flex", justifyContent: "space-between" }}>
        <button
          type="button"
          className={`shadcn-btn ${hasUnsavedChanges ? "shadcn-btn-primary" : "shadcn-btn-secondary"}`}
          onClick={handleSave}
          disabled={isSaving}
        >
          <Save size={15} />
          {isSaving ? "Saving..." : hasUnsavedChanges ? "Save Changes" : "Saved"}
        </button>

        <button
          type="button"
          className="shadcn-btn shadcn-btn-destructive"
          onClick={() => onDeleteCake && onDeleteCake(cake)}
          title={`Delete ${cake.Name || "cake"}`}
        >
          <Trash2 size={15} />
          Delete
        </button>
      </div>
    </div>
  );
});

const CakeTilesAdmin = ({
  cakes,
  newCakeIds,
  onImageUpload,
  onSaveCake,
  onDeleteCake,
}) => {
  if (!cakes || cakes.length === 0) {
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
        <h3 className="shadcn-card-title">No Cakes Available</h3>
        <p className="shadcn-card-description">
          No matching cakes were found. Try clearing your search or add a new cake.
        </p>
      </div>
    );
  }

  return cakes.map((cake, index) => (
    <CakeTileItem
      key={cake.id ?? index}
      cake={cake}
      isNew={newCakeIds ? newCakeIds.has(cake.id) : false}
      onImageUpload={onImageUpload}
      onSaveCake={onSaveCake}
      onDeleteCake={onDeleteCake}
    />
  ));
};

export default memo(CakeTilesAdmin);
