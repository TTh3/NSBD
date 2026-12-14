import { Link } from "react-router-dom";
import { useMemo } from "react";

const FALLBACK_IMG = "./img/Background_SpecialCakes.png";

const handleImgError = (e) => {
  e.currentTarget.onerror = null;
  e.currentTarget.src = FALLBACK_IMG;
};

const MainHeaderContent = ({ FixedCakes = [] }) => {
  const carouselFixedCakes = useMemo(() => {
    if (!Array.isArray(FixedCakes) || FixedCakes.length === 0) return [];
    return FixedCakes.filter((cake) =>
      String(cake.Tags || "").includes("Carousel")
    ).sort((a, b) =>
      String(a.Name || "")
        .toLowerCase()
        .localeCompare(String(b.Name || "").toLowerCase())
    );
  }, [FixedCakes]);

  return (
    <div className="MainHeaderContent py-4 px-5 container-fluid">
      <div className="row p-3">
        <div className="MainHeaderContentText pt-4 ps-4 col-lg">
          <img
            src="./img/HCake-design.png"
            alt="Decorative cake illustration"
            decoding="async"
          />
          <h1>
            Noree<span style={{ color: "var(--color-design1-hover)" }}>'</span>s
            <span style={{ color: "var(--color-design1)" }}> Sweet </span>
            <span style={{ color: "var(--color-design1)" }}>Dough </span>
            and
            <span style={{ color: "var(--color-design1)" }}> Batter</span>
          </h1>
          <p>
            We sell varieties of cake and breads considering our clients'
            preferences.
          </p>
          <div className="MHCT_BTNs d-flex justify-content-center">
            <Link
              to="/Cakes"
              className="px-3 shadow btn btn-sm btn-color-design1 opac d-flex align-items-center"
            >
              See Our Cakes!
            </Link>
            <Link
              to="/Contact"
              aria-label="Contact Us"
              className="ms-3 p-2 shadow btn btn-sm btn-color-dark opac"
            >
              <img src="./img/icons/about-us.png" alt="Contact Us" />
            </Link>
          </div>
        </div>
        <div className="MainHeaderContentImg d-flex justify-content-center align-items-center p-4 col-lg">
          <div
            id="carouselMainHeader"
            className="carousel slide shadow"
            data-bs-ride="carousel"
          >
            <div className="carousel-inner">
              <div className="carousel-item active">
                <img
                  src={FALLBACK_IMG}
                  alt="Noree's Bakery featured cakes"
                  {...{ fetchpriority: "high" }}
                />
              </div>
              {carouselFixedCakes.map((Carouselcake, i) => (
                <div
                  className="carousel-item"
                  key={`CarouselCake-${Carouselcake.id ?? Carouselcake.Name}`}
                >
                  <p className="position-absolute">
                    {i + 1 + " of " + carouselFixedCakes.length}
                  </p>
                  <img
                    src={Carouselcake["Image Link"] || FALLBACK_IMG}
                    loading="lazy"
                    decoding="async"
                    {...{ fetchpriority: "low" }}
                    onError={handleImgError}
                    alt={Carouselcake.Name || "Featured cake"}
                  />
                  <Link
                    to={`/Cakes?${encodeURIComponent(Carouselcake.Name || "")}`}
                    className="btn btn-color-design1 opac fw-bold"
                  >
                    Visit This Cake!
                  </Link>
                </div>
              ))}
            </div>
            <div
              className={`carousel-controllers d-${
                carouselFixedCakes.length ? "block" : "none"
              }`}
            >
              <button
                className="carousel-control-prev"
                type="button"
                data-bs-target="#carouselMainHeader"
                data-bs-slide="prev"
              >
                <span
                  className="carousel-control-prev-icon"
                  aria-hidden="true"
                ></span>
                <span className="visually-hidden">Previous</span>
              </button>
              <button
                className="carousel-control-next"
                type="button"
                data-bs-target="#carouselMainHeader"
                data-bs-slide="next"
              >
                <span
                  className="carousel-control-next-icon"
                  aria-hidden="true"
                ></span>
                <span className="visually-hidden">Next</span>
              </button>
            </div>
            <img
              src="./img/logo_noree.jpg"
              className="logo"
              alt="Logo Noree"
              decoding="async"
            />
          </div>
          <div className="carousel-indicators">
            <button
              type="button"
              className="active d-none"
              data-bs-target="#carouselMainHeader"
              data-bs-slide-to="0"
              aria-label="Slide 1"
            ></button>
            {carouselFixedCakes.map((Carouselcake, i) => (
              <button
                key={`CI-${Carouselcake.id ?? Carouselcake.Name}`}
                type="button"
                data-bs-target="#carouselMainHeader"
                data-bs-slide-to={i + 1}
                aria-label={`Slide ${i + 2}: ${Carouselcake.Name || "Cake"}`}
              >
                <img
                  src={Carouselcake["Image Link"] || FALLBACK_IMG}
                  loading="lazy"
                  decoding="async"
                  {...{ fetchpriority: "low" }}
                  onError={handleImgError}
                  alt={Carouselcake.Name || "Cake thumbnail"}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainHeaderContent;
