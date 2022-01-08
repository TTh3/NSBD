const fetchCakes = async () => {
  const res = await fetch(
    "https://api.jsonbin.io/v3/b/61d95f0039a33573b3255962",
    {
      method: "GET",
      headers: {
        "X-Master-Key":
          "$2b$10$y9FdGidk5Nlm4of20dRw5OOyp3S6NUY5stYNUPaPx9o138uJterUe",
      },
    }
  );
  const data = await res.json(res);
  return data.record;
};

export default fetchCakes;
