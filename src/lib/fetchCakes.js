const fetchCakes = async () => {
  const res = await fetch(`${process.env.REACT_APP_JSON_LINK_PUBLIC_KEY}`);
  const data = await res.json();
  console.log(data);
  return data;
};

export default fetchCakes;
