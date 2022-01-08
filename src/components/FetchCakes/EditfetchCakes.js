const EditfetchCakes = async (AdminCakes, setAdminCCResponse) => {
  var ClonedCAC = JSON.parse(JSON.stringify(AdminCakes));
  // eslint-disable-next-line
  ClonedCAC.map((CAC, i) => {
    CAC.id = i;
  }); //61d95f0039a33573b3255962
  fetch("https://api.jsonbin.io/v3/b/61d95f0039a33573b3255962", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-Bin-Versioning": "false",
      "X-Master-Key":
        "$2b$10$y9FdGidk5Nlm4of20dRw5OOyp3S6NUY5stYNUPaPx9o138uJterUe",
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
