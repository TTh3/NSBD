// Module Exports
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { useState, useEffect, lazy, Suspense } from "react";
// Components
import AbsoluteContent from "./components/AbsoluteContent";
import Header from "./components/Header";
import MainHeaderContent from "./components/MainHeaderContent";
import Main from "./components/Main";
import BakeryGoogleMaps from "./components/BakeryGoogleMaps";
import Footer from "./components/Footer";
import ScrollToTop from "./components/Small_Components/ScrollToTop";
// Single Pages
import Cakes from "./components/Cakes";
import About from "./components/About";
import Contact from "./components/Contact";
// FetchAPI
import fetchCakes from "./lib/fetchCakes";
// Style Sheets
import "./App.css";

// Code-split admin routes so storefront visitors never download admin bundles
const Admin = lazy(() => import("./components/Admin/Admin"));
const Login = lazy(() => import("./components/Admin/Login"));

const RouteFallback = () => (
  <div
    style={{
      display: "flex",
      minHeight: "60vh",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <div className="spinner-border text-secondary" role="status">
      <span className="visually-hidden">Loading...</span>
    </div>
  </div>
);

const HeaderFooterManager = ({ setdisplayNavNFooter }) => {
  const location = useLocation();

  useEffect(() => {
    const isHidden =
      location.pathname === "/login" ||
      location.pathname === "/admin" ||
      location.pathname === "/NSDB-admin-grulla";

    setdisplayNavNFooter(isHidden ? "none" : "flex");
  }, [location.pathname, setdisplayNavNFooter]);

  return null;
};

const App = () => {
  const [FixedCakes, setFixedCakes] = useState([]);
  const [RCakes, setRCakes] = useState([]);
  const [AdminCakes, setAdminCakes] = useState([]);
  const [BackupCakes, setBackupCakes] = useState([]);
  const [AreCakesLoading, setAreCakesLoading] = useState("Loading Cakes...");
  const [displayNavNFooter, setdisplayNavNFooter] = useState("flex");

  const getCakes = async () => {
    const CakesFromServer = await fetchCakes();
    setBackupCakes(CakesFromServer || []);
    setRCakes(CakesFromServer || []);
    setAdminCakes(CakesFromServer || []);
    setFixedCakes(CakesFromServer || []);
    setAreCakesLoading("No Cakes to Display...");
  };

  useEffect(() => {
    getCakes();
    // eslint-disable-next-line
  }, []);

  return (
    <Router>
      <HeaderFooterManager setdisplayNavNFooter={setdisplayNavNFooter} />
      <ScrollToTop />
      <AbsoluteContent />
      <Header Hdisplay={displayNavNFooter} />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <MainHeaderContent FixedCakes={FixedCakes} />
                <Main FixedCakes={FixedCakes} />
                <BakeryGoogleMaps />
              </>
            }
          />
          <Route
            path="/Cakes"
            element={
              <Cakes
                FixedCakes={FixedCakes}
                Cakes={RCakes}
                setCakes={setRCakes}
                BackupCakes={BackupCakes}
                setBackupCakes={setBackupCakes}
                AreCakesLoading={AreCakesLoading}
              />
            }
          />
          <Route path="/About" element={<About />} />
          <Route
            path="/Contact"
            element={
              <>
                <Contact />
                <BakeryGoogleMaps />
              </>
            }
          />
          <Route
            path="/login"
            element={<Login setdisplayNavNFooter={setdisplayNavNFooter} />}
          />
          <Route
            path="/admin"
            element={<Navigate to="/NSDB-admin-grulla" replace />}
          />
          <Route
            path="/NSDB-admin-grulla"
            element={
              <Admin
                Cakes={RCakes}
                setRCakes={setRCakes}
                setdisplayNavNFooter={setdisplayNavNFooter}
                AdminCakes={AdminCakes}
                setAdminCakes={setAdminCakes}
                FixedCakes={FixedCakes}
                setFixedCakes={setFixedCakes}
                getCakes={getCakes}
              />
            }
          />
        </Routes>
      </Suspense>
      <Footer Fdisplay={displayNavNFooter} />
    </Router>
  );
};

export default App;
