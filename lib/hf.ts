import { config } from "./config";

async function ollamaRespond(prompt: string): Promise<string> {
  const { OLLAMA_MODEL, OLLAMA_HOST } = config;
  if (!OLLAMA_MODEL) {
    return "Demo mode: OLLAMA_MODEL not set. Set OLLAMA_MODEL and start Ollama.";
  }
  const res = await fetch(`${OLLAMA_HOST}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt,
      stream: false,
      options: { temperature: 0.7, num_predict: 512 },
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    return `Advisor error (ollama): ${res.status} — ${err}`;
  }
  const data = await res.json();
  return typeof (data as any)?.response === "string" ? (data as any).response : JSON.stringify(data);
}

export async function hfRespond(prompt: string): Promise<string> {
  const key = config.HUGGINGFACE_API_KEY;
  if (!key) {
    if (config.OLLAMA_MODEL) {
      return await ollamaRespond(prompt);
    }
    return "Demo mode: Hugging Face API key not set. Here’s a simulated advisory response:\n\n" +
      "• Step-by-step guidance tailored to your crop\n• Weather and market context\n• Referenced sources\n\nAdd HUGGINGFACE_API_KEY or set OLLAMA_MODEL to enable real responses.";
  }

  const candidates = [
    config.HF_MODEL_ID || "mistralai/Mistral-7B-Instruct-v0.3",
    "google/gemma-2-9b-it",
    "HuggingFaceH4/zephyr-7b-beta",
    "TinyLlama/TinyLlama-1.1B-Chat-v1.0",
  ];

  for (const modelId of candidates) {
    try {
      const started = Date.now();
      console.log("[hf] 1/2 request", {
        modelId,
        promptPreview: String(prompt).slice(0, 160),
      });

      const res = await fetch(`https://api-inference.huggingface.co/models/${modelId}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          inputs: prompt,
          parameters: {
            max_new_tokens: 512,
            temperature: 0.7,
            return_full_text: false,
          },
          options: {
            wait_for_model: true,
            use_cache: true,
          },
        }),
      });

      const ms = Date.now() - started;
      const xRequestId = res.headers.get("x-request-id");
      console.log("[hf] 2/2 response", { modelId, status: res.status, xRequestId, ms });

      if (!res.ok) {
        if (res.status === 404 || res.status === 403) {
          continue;
        }
        const err = await res.text();
        return `Advisor error: ${res.status} — ${err}`;
      }

      const data = await res.json();
      if (Array.isArray(data) && data[0]?.generated_text) {
        return data[0].generated_text as string;
      }
      if (typeof data === "object" && (data as any)?.generated_text) {
        return (data as any).generated_text as string;
      }
      if (typeof data === "object" && (data as any)?.output_text) {
        return (data as any).output_text as string;
      }
      return JSON.stringify(data);
    } catch {
      continue;
    }
  }

  // If HF failed across candidates, try Ollama when available
  if (config.OLLAMA_MODEL) {
    return await ollamaRespond(prompt);
  }
  return "Advisor error: model endpoint unavailable (404/403). Provide HF_MODEL_ID for an accessible public model or set OLLAMA_MODEL.";
}

export const llama3Respond = hfRespond;