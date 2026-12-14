import { useEffect, useState, useMemo, useCallback } from "react";
import axios from "axios";
import Compress from "compress.js";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  RefreshCw,
  Home,
  LogOut,
  HelpCircle,
  ShieldCheck,
  Cake,
  Loader2,
} from "../Icons";
import CakeTilesAdmin from "./CakeTilesAdmin";
import Login from "./Login";
import {
  supabase,
  fetchCakesFromSupabase,
  saveCakeToSupabase,
  insertCakeToSupabase,
  deleteCakeFromSupabase,
  signOutAdmin,
  getAdminSession,
} from "../../lib/supabaseClient";
import "../../shadcn.css";

const compress = new Compress();

const AdminGuideModalBodyContent = [
  ["Tips", "Use a non-handheld device (e.g. Computer or Laptop) for the best management experience."],
  [
    "Editing A Cake",
    "Click on any input field (Name, Price, Tags, Description, Image Link) and type your edits directly.",
    "Your edits stay safely in that card while typing so focus is never lost.",
    "Click the 'Save Changes' button on that specific cake card to commit your edits to the Supabase database.",
  ],
  [
    "Uploading Cake Images",
    "You can upload an image from your computer using 'Choose File', which automatically compresses and uploads to ImgBB.",
    "Or you can paste any direct image URL into the Image Link text input.",
    "Click 'Save Changes' to store the image URL to the database.",
  ],
  [
    "Adding A Cake",
    "Click the '+ Add Cake' button in the toolbar.",
    "A new card will appear with default values and will immediately be created in your Supabase database.",
    "Customize the name, price, tags, and image, then click 'Save Changes'.",
  ],
  [
    "Deleting A Cake",
    "Click the 'Delete' button on any cake card to permanently remove it from the Supabase database.",
  ],
];

const Admin = ({
  Cakes,
  setdisplayNavNFooter,
  AdminCakes = [],
  setAdminCakes,
  setRCakes,
  FixedCakes,
  setFixedCakes,
  getCakes,
}) => {
  // Auth state
  const [session, setSession] = useState(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // UI state
  const [AdminCCResponse, setAdminCCResponse] = useState([
    "none",
    "flex",
    "Updating Supabase...",
    "light-success",
  ]);
  const [searchInput, setSearchInput] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const [newCakeIds, setNewCakeIds] = useState(new Set());

  // Check auth session on mount & subscribe to changes
  useEffect(() => {
    if (setdisplayNavNFooter) {
      setdisplayNavNFooter("none");
    }

    getAdminSession().then(({ data }) => {
      setSession(data?.session || null);
      setIsCheckingAuth(false);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        setSession(newSession || null);
      }
    );

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, [setdisplayNavNFooter]);

  // Derived filtered cakes
  const displayedCakes = useMemo(() => {
    if (!activeFilter) return AdminCakes;
    const q = activeFilter.toLowerCase();
    return AdminCakes.filter(
      (cake) =>
        cake.Tags?.toLowerCase().includes(q) ||
        cake.Name?.toLowerCase().includes(q) ||
        cake.Description?.toLowerCase().includes(q)
    );
  }, [AdminCakes, activeFilter]);

  // Derived count text
  const adminCountResponse = useMemo(() => {
    if (!AdminCakes || AdminCakes.length === 0) {
      return "Loading Cakes from Supabase...";
    }
    if (displayedCakes.length === 0) {
      return "No matching cakes found.";
    }
    return `Showing ${displayedCakes.length} of ${AdminCakes.length} Cakes`;
  }, [AdminCakes, displayedCakes.length]);

  const handleSearch = useCallback((term) => {
    setActiveFilter(term.trim().toLowerCase());
  }, []);

  const handleImageUpload = useCallback(
    async (e, cakeId, key) => {
      const file = e.target.files?.[0];
      if (!file) return null;

      setAdminCCResponse([
        "flex",
        "flex",
        "Compressing & uploading image...",
        "light-success",
      ]);

      try {
        const data = await compress.compress([file], {
          size: 4,
          maxWidth: 1200,
          maxHeight: 1200,
          resize: true,
        });
        const dataFirst = data[0];
        const formData = new FormData();
        formData.append("image", dataFirst.data);

        const apiKey = process.env.REACT_APP_IMGBB_API_KEY;
        if (!apiKey) {
          throw new Error(
            "Image upload is not configured. Set REACT_APP_IMGBB_API_KEY in your environment."
          );
        }

        const response = await axios.post(
          `https://api.imgbb.com/1/upload?expiration=0&key=${encodeURIComponent(apiKey)}`,
          formData
        );

        const imageUrl = response?.data?.data?.image?.url;
        if (imageUrl) {
          setAdminCCResponse([
            "flex",
            "none",
            "Image uploaded! Click 'Save Changes' to commit to database.",
            "light-success",
          ]);
          setTimeout(() => {
            setAdminCCResponse(["none", "none", "", "light-success"]);
          }, 2500);
          return imageUrl;
        }
      } catch (error) {
        console.error("Image upload failed:", error);
        setAdminCCResponse([
          "flex",
          "none",
          "Image upload failed.",
          "danger",
        ]);
        setTimeout(() => {
          setAdminCCResponse(["none", "none", "", "danger"]);
        }, 3000);
      }
      return null;
    },
    []
  );

  const handleSaveCake = useCallback(
    async (updatedCake) => {
      setAdminCCResponse([
        "flex",
        "flex",
        `Saving '${updatedCake.Name}' to Supabase...`,
        "light-success",
      ]);

      try {
        const saved = await saveCakeToSupabase(updatedCake);
        setAdminCakes((prevCakes) =>
          prevCakes.map((c) => (c.id === updatedCake.id ? saved : c))
        );
        if (setRCakes) {
          setRCakes((prevCakes) =>
            prevCakes.map((c) => (c.id === updatedCake.id ? saved : c))
          );
        }
        if (setFixedCakes) {
          setFixedCakes((prevCakes) =>
            prevCakes.map((c) => (c.id === updatedCake.id ? saved : c))
          );
        }
        setAdminCCResponse([
          "flex",
          "none",
          `Saved '${updatedCake.Name}' to Supabase!`,
          "light-success",
        ]);
        setTimeout(() => {
          setAdminCCResponse(["none", "none", "", "light-success"]);
        }, 2000);
        return saved;
      } catch (err) {
        console.error("Failed to save cake to Supabase:", err);
        setAdminCCResponse([
          "flex",
          "none",
          "Error saving cake to Supabase database",
          "danger",
        ]);
        setTimeout(() => {
          setAdminCCResponse(["none", "none", "", "danger"]);
        }, 3000);
        throw err;
      }
    },
    [setAdminCakes, setRCakes, setFixedCakes]
  );

  const handleDeleteCake = useCallback(
    async (cakeToDelete) => {
      const confirmDelete = window.confirm(
        `Are you sure you want to delete '${cakeToDelete.Name}'?`
      );
      if (!confirmDelete) return;

      setAdminCCResponse([
        "flex",
        "flex",
        `Deleting '${cakeToDelete.Name}' from Supabase...`,
        "light-success",
      ]);

      try {
        await deleteCakeFromSupabase(cakeToDelete.id);
        const updatedCakes = AdminCakes.filter((c) => c.id !== cakeToDelete.id);
        setAdminCakes(updatedCakes);
        if (setRCakes) setRCakes(updatedCakes);
        if (setFixedCakes) setFixedCakes(updatedCakes);
        setNewCakeIds((prev) => {
          const next = new Set(prev);
          next.delete(cakeToDelete.id);
          return next;
        });

        setAdminCCResponse([
          "flex",
          "none",
          `Deleted '${cakeToDelete.Name}'`,
          "light-success",
        ]);
        setTimeout(() => {
          setAdminCCResponse(["none", "none", "", "light-success"]);
        }, 2000);
      } catch (err) {
        console.error("Delete error:", err);
        setAdminCCResponse([
          "flex",
          "none",
          "Failed to delete from Supabase",
          "danger",
        ]);
        setTimeout(() => {
          setAdminCCResponse(["none", "none", "", "danger"]);
        }, 3000);
      }
    },
    [AdminCakes, setAdminCakes, setRCakes, setFixedCakes]
  );

  const handleAddCake = useCallback(async () => {
    const nextId = AdminCakes.length
      ? Math.max(
          ...AdminCakes.map((c) => (typeof c.id === "number" ? c.id : 0))
        ) + 1
      : 0;

    const newCake = {
      id: nextId,
      Name: `New Cake ${nextId}`,
      "Image Link": "https://i.ibb.co/xjNzvx6/logo-noree.jpg",
      Description: `Delicious freshly baked cake (${nextId})`,
      Price: "N/A",
      Tags: "Popular",
      Likes: 0,
    };

    setAdminCCResponse([
      "flex",
      "flex",
      "Adding cake to Supabase...",
      "light-success",
    ]);

    try {
      const inserted = await insertCakeToSupabase(newCake);
      const updatedCakes = [inserted, ...AdminCakes];
      setAdminCakes(updatedCakes);
      if (setRCakes) setRCakes(updatedCakes);
      if (setFixedCakes) setFixedCakes(updatedCakes);
      setNewCakeIds((prev) => new Set(prev).add(nextId));

      setAdminCCResponse([
        "flex",
        "none",
        "New cake added to Supabase!",
        "light-success",
      ]);
      setTimeout(() => {
        setAdminCCResponse(["none", "none", "", "light-success"]);
      }, 2000);
    } catch (err) {
      console.error("Insert cake error:", err);
      setAdminCCResponse([
        "flex",
        "none",
        "Failed to add cake to Supabase",
        "danger",
      ]);
      setTimeout(() => {
        setAdminCCResponse(["none", "none", "", "danger"]);
      }, 3000);
    }
  }, [AdminCakes, setAdminCakes, setRCakes, setFixedCakes]);

  const handleRefresh = useCallback(async () => {
    setAdminCCResponse([
      "flex",
      "flex",
      "Refreshing cakes from Supabase...",
      "light-success",
    ]);
    const refreshed = await fetchCakesFromSupabase();
    setAdminCakes(refreshed);
    if (setRCakes) setRCakes(refreshed);
    if (setFixedCakes) setFixedCakes(refreshed);
    setNewCakeIds(new Set());
    setActiveFilter("");
    setSearchInput("");
    setAdminCCResponse([
      "flex",
      "none",
      "Cakes refreshed from Supabase!",
      "light-success",
    ]);
    setTimeout(() => {
      setAdminCCResponse(["none", "none", "", "light-success"]);
    }, 1500);
  }, [setAdminCakes, setRCakes, setFixedCakes]);

  const handleSignOut = async () => {
    await signOutAdmin();
    setSession(null);
  };

  // 1. Show auth checking loader
  if (isCheckingAuth) {
    return (
      <div
        style={{
          display: "flex",
          minHeight: "80vh",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        <Loader2 size={32} className="spinner-border text-secondary" />
        <p className="text-muted" style={{ margin: 0 }}>Verifying Supabase authentication...</p>
      </div>
    );
  }

  // 2. If unauthenticated, render the Login page!
  if (!session) {
    return (
      <Login
        onLoginSuccess={(newSession) => setSession(newSession)}
        setdisplayNavNFooter={setdisplayNavNFooter}
      />
    );
  }

  // 3. Authenticated Admin Dashboard
  return (
    <div className="shadcn-container" style={{ minHeight: "100vh", backgroundColor: "#fafafa" }}>
      {/* Toast Feedback Notification */}
      <div
        className={`d-${AdminCCResponse[0]} align-items-center gap-2 position-fixed btn btn-${AdminCCResponse[3]} opac`}
        style={{ bottom: "20px", right: "20px", zIndex: 1050, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
      >
        <div
          className={`spinner-border spinner-border-sm text-light d-${AdminCCResponse[1]}`}
          role="status"
        >
          <span className="visually-hidden">Updating...</span>
        </div>
        <span style={{ fontWeight: 500 }}>{AdminCCResponse[2]}</span>
      </div>

      {/* Admin Guide Modal */}
      <div
        className="modal fade"
        id="AdminGuideModal"
        tabIndex="-1"
        aria-labelledby="AdminGuideModalLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-lg">
          <div className="modal-content" style={{ borderRadius: "12px", border: "1px solid #e4e4e7" }}>
            <div className="modal-header py-3 px-4" style={{ borderBottom: "1px solid #e4e4e7" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <ShieldCheck size={22} style={{ color: "var(--color-design1)" }} />
                <h4 className="modal-title fs-5" id="AdminGuideModal_title" style={{ margin: 0, fontWeight: 600 }}>
                  Admin Guide & Instructions
                </h4>
              </div>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>
            <div className="modal-body p-4">
              <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                {AdminGuideModalBodyContent.map((AGMBC) => (
                  <div key={`AdminGuideModalBodyContent${AGMBC[0]}`} className="shadcn-card" style={{ padding: "1rem" }}>
                    <h5 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.5rem", color: "#18181b" }}>
                      {AGMBC[0]}
                    </h5>
                    <ul style={{ margin: 0, paddingLeft: "1.25rem", color: "#52525b", fontSize: "0.875rem" }}>
                      {AGMBC.map(
                        (value, i) =>
                          i !== 0 && (
                            <li key={`AdminGuideModalBodyContent${AGMBC[0] + i}`} style={{ marginBottom: "0.35rem" }}>
                              {value}
                            </li>
                          )
                      )}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer px-4 py-3" style={{ borderTop: "1px solid #e4e4e7" }}>
              <button
                className="shadcn-btn shadcn-btn-primary"
                data-bs-dismiss="modal"
              >
                I understand!
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Top Navbar */}
      <header className="admin-header-bar">
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Cake size={22} style={{ color: "var(--color-design1, #f08d8b)" }} />
            <span style={{ fontWeight: 700, fontSize: "1.125rem", letterSpacing: "-0.02em" }}>
              NSDB Admin
            </span>
          </div>

          {/* Search bar */}
          <div style={{ position: "relative", minWidth: "260px" }}>
            <Search
              size={15}
              style={{
                position: "absolute",
                left: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "#a1a1aa",
              }}
            />
            <input
              type="text"
              className="shadcn-input"
              style={{ paddingLeft: "2rem" }}
              placeholder="Search cakes by name, tags..."
              value={searchInput}
              onKeyUp={(e) => {
                if (e.key === "Enter" || e.keyCode === 13) {
                  handleSearch(e.target.value);
                }
              }}
              onChange={(e) => {
                setSearchInput(e.target.value);
                if (e.target.value === "") {
                  setActiveFilter("");
                }
              }}
            />
          </div>

          <button
            type="button"
            className="shadcn-btn shadcn-btn-secondary shadcn-btn-sm"
            onClick={() => handleSearch(searchInput)}
          >
            Search
          </button>
        </div>

        {/* Right Toolbar Actions */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
          <button
            type="button"
            className="shadcn-btn shadcn-btn-primary"
            onClick={handleAddCake}
          >
            <Plus size={16} /> Add Cake
          </button>

          <button
            type="button"
            className="shadcn-btn shadcn-btn-outline"
            onClick={handleRefresh}
            title="Reload latest from Supabase"
          >
            <RefreshCw size={15} /> Refresh
          </button>

          <button
            type="button"
            className="shadcn-btn shadcn-btn-outline"
            data-bs-toggle="modal"
            data-bs-target="#AdminGuideModal"
            title="Help & Guide"
          >
            <HelpCircle size={15} /> Help
          </button>

          <Link to="/" className="shadcn-btn shadcn-btn-outline" title="View Storefront">
            <Home size={15} /> Store
          </Link>

          <button
            type="button"
            className="shadcn-btn shadcn-btn-destructive"
            onClick={handleSignOut}
            title={`Sign out (${session.user?.email})`}
          >
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </header>

      {/* Sub-header Count & Status */}
      <div
        style={{
          padding: "0.75rem 1.5rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          color: "#71717a",
          fontSize: "0.875rem",
          borderBottom: "1px solid #f4f4f5",
        }}
      >
        <div>
          <strong>{adminCountResponse}</strong>
          {activeFilter && (
            <span style={{ marginLeft: "0.5rem" }}>
              (Filtered by "{activeFilter}" —{" "}
              <button
                type="button"
                onClick={() => {
                  setActiveFilter("");
                  setSearchInput("");
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--color-design1)",
                  cursor: "pointer",
                  padding: 0,
                  textDecoration: "underline",
                }}
              >
                Clear filter
              </button>
              )
            </span>
          )}
        </div>
        <div style={{ fontSize: "0.8125rem", color: "#a1a1aa" }}>
          Logged in as <strong>{session.user?.email}</strong>
        </div>
      </div>

      {/* Cake Cards Grid */}
      <div className="admin-grid">
        <CakeTilesAdmin
          cakes={displayedCakes}
          newCakeIds={newCakeIds}
          onImageUpload={handleImageUpload}
          onSaveCake={handleSaveCake}
          onDeleteCake={handleDeleteCake}
        />
      </div>
    </div>
  );
};

export default Admin;
