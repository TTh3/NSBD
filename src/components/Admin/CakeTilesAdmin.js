import { Img } from "react-image";
const CakeTilesAdmin = ({ Cakes, AdminCakes, setAdminCakes, setRCakes }) => {
  return Cakes.map((cake, CakesIndex) => (
    <div className="cake_content shadow-sm" key={cake.Name + CakesIndex}>
      <div className="cake_content_img">
        <Img
          src={cake["Image Link"]}
          loader={
            <div className="d-flex h-100 justify-content-center align-items-center">
              <div
                className="spinner-border text-color-design1-hover"
                style={{ width: "3rem", height: "3rem" }}
                role="status"
              >
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          }
          unloader={
            <img src="./img/Background_SpecialCakes.png" alt="NoImage"></img>
          }
          alt={cake.Name}
        />
      </div>
      <div className="cake_content_text">
        {Object.keys(cake).map(
          (key, i) =>
            i !== 0 && (
              <p key={cake.Name + CakesIndex + key}>
                {key}:{" "}
                <input
                  type="text"
                  //  value={cake.ImageLink}
                  className="form-control"
                  placeholder={cake[key]}
                  onChange={(e) =>
                    setAdminCakes(() => {
                      let ClonedCakes = JSON.parse(JSON.stringify(AdminCakes));
                      console.log(ClonedCakes);

                      ClonedCakes[CakesIndex][key] =
                        e.target.value === "" ? cake[key] : e.target.value;
                      return ClonedCakes;
                    })
                  }
                />
              </p>
            )
        )}
      </div>
      <div className="cake_content_admin_btn d-flex">
        <button
          className="btn btn-light-success opac me-1"
          onClick={() => setRCakes(AdminCakes)}
        >
          Preview
        </button>
        <button
          className="btn btn-color-design1 opac"
          onClick={() => {
            setAdminCakes(() => {
              return AdminCakes.filter((AC) => AC.id !== cake.id);
            });
            setRCakes(() => {
              return Cakes.filter((AC) => AC.id !== cake.id);
            });
          }}
        >
          Delete '{cake.Name}'{" "}
          <span style={{ color: "var(--bs-red)", marginLeft: "5px" }}>
            &#215;
          </span>
        </button>
      </div>
    </div>
  ));
};

export default CakeTilesAdmin;
