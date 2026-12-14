import { Link } from "react-router-dom";
import { useMemo } from "react";

const FALLBACK_IMG = "./img/Background_SpecialCakes.png";

const handleImgError = (e) => {
  e.currentTarget.onerror = null;
  e.currentTarget.src = FALLBACK_IMG;
};

const SpecialCakes = ({ FixedCakes = [] }) => {
  const popularFixedCakes = useMemo(() => {
    if (!Array.isArray(FixedCakes) || FixedCakes.length === 0) return [];
    return FixedCakes.filter((cake) =>
      String(cake.Tags || "").includes("Popular")
    ).sort((a, b) =>
      String(a.Name || "")
        .toLowerCase()
        .localeCompare(String(b.Name || "").toLowerCase())
    );
  }, [FixedCakes]);

  return (
    <section className="SpecialCakes d-block mx-auto w-100">
      <div className="norees_main_section__title mb-4 text-center">
        <p>OUR SPECIAL CAKES</p>
      </div>
      <div className="SC_content container-fluid">
        {popularFixedCakes.map((cake, i) => (
          <div
            key={`${cake.id ?? i}_Special_Cake`}
            className={`${i + 1}_Special_Cake row`}
          >
            <div className="col-sm special_cake_title shadow">
              <span>
                {i + 1}
                {". " + (cake.Name || "Specialty Cake")}
              </span>
              <p>
                <span>Description:</span>{" "}
                {cake.Description ||
                  "Delicious freshly baked cake handcrafted with love."}
              </p>
              <Link
                to={`/Cakes?${encodeURIComponent(cake.Name || "")}`}
                className="btn btn-color-design1 opac"
              >
                More About this Cake!
              </Link>
            </div>
            <div className="col-sm special_cake_img">
              <img
                src={cake["Image Link"] || FALLBACK_IMG}
                loading="lazy"
                decoding="async"
                onError={handleImgError}
                alt={cake.Name || "Specialty cake"}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default SpecialCakes;
