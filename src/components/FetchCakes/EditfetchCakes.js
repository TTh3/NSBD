const EditfetchCakes = async (AdminCakes, setAdminCCResponse) => {
  var ClonedCAC = JSON.parse(JSON.stringify(AdminCakes));
  // eslint-disable-next-line
  ClonedCAC.map((CAC, i) => {
    CAC.id = i;
  });
  alert(ClonedCAC);
  fetch("https://api.jsonbin.io/v3/b/6194d84c01558c731cc3dac8", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-Bin-Versioning": "false",
      "X-Master-Key":
        "$2b$10$IUAEInX3ex4bHs9OQYkyg.d4ACaeK7RpSWl868diyus9.oD.NKtwO",
    },
    body: JSON.stringify(ClonedCAC),
  })
    .then((response) => {
      setAdminCCResponse(["block", "Cakes Updating...", "block"]);
      return response.json();
    })
    .then((data) => {
      if (typeof data === "object") {
        setTimeout(() => {
          setAdminCCResponse(["block", "Success!", "none"]);
          setTimeout(() => {
            setAdminCCResponse(["none", "Success!", "none"]);
            window.location.reload();
          }, 1000);
        }, 1000);
      } else {
        setAdminCCResponse(["block", "Error Updating!", "block"]);
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      }
    });
};

export default EditfetchCakes;
