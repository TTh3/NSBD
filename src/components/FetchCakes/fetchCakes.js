const fetchCakes = async () => {
  const res = await fetch(
    "https://api.jsonbin.io/v3/b/6194d84c01558c731cc3dac8",
    {
      method: "GET",
      headers: {
        "X-Master-Key":
          "$2b$10$IUAEInX3ex4bHs9OQYkyg.d4ACaeK7RpSWl868diyus9.oD.NKtwO",
      },
    }
  );
  const data = await res.json(res);
  return data.record;
};

export default fetchCakes;
