export const config = {
  HUGGINGFACE_API_KEY: process.env.HUGGINGFACE_API_KEY || "",
  HF_MODEL_ID: process.env.HF_MODEL_ID || "HuggingFaceH4/zephyr-7b-beta",
  COMMODITIES_API_KEY: process.env.COMMODITIES_API_KEY || "",
  OLLAMA_MODEL: process.env.OLLAMA_MODEL || "",
  OLLAMA_HOST: process.env.OLLAMA_HOST || "http://127.0.0.1:11434",
};