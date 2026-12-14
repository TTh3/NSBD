import { fetchCakesFromSupabase } from "./supabaseClient";

const fetchCakes = async () => {
  return await fetchCakesFromSupabase();
};

export default fetchCakes;
