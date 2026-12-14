import { saveCakeToSupabase } from "./supabaseClient";

const CakeEditJSONApi = async (
  Method,
  SpecificAdminCake,
  setAdminCCResponse,
  SuccessText = "Success! Updated"
) => {
  if (setAdminCCResponse) {
    setAdminCCResponse([
      "flex",
      "flex",
      "Saving to Supabase...",
      "light-success",
    ]);
  }

  try {
    if (Array.isArray(SpecificAdminCake)) {
      for (const cake of SpecificAdminCake) {
        await saveCakeToSupabase(cake);
      }
    } else if (SpecificAdminCake && typeof SpecificAdminCake === "object") {
      await saveCakeToSupabase(SpecificAdminCake);
    }

    if (setAdminCCResponse) {
      setAdminCCResponse(["flex", "none", SuccessText, "light-success"]);
      setTimeout(() => {
        setAdminCCResponse(["none", "none", "Updated", "light-success"]);
      }, 1500);
    }
    return 200;
  } catch (err) {
    console.error("CakeEditJSONApi error:", err);
    if (setAdminCCResponse) {
      setAdminCCResponse([
        "flex",
        "none",
        "Failed to save to Supabase",
        "danger",
      ]);
      setTimeout(() => {
        setAdminCCResponse(["none", "none", "", "danger"]);
      }, 2500);
    }
    return 500;
  }
};

export default CakeEditJSONApi;
