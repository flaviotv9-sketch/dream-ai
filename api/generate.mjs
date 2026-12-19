
import { InferenceClient } from "@huggingface/inference";

export default {
  async fetch(request) {
    if (request.method !== "POST") {
      return Response.json({ error: "Method not allowed" }, { status: 405 });
    }

    try {
      if (!process.env.HF_TOKEN) {
        throw new Error("Missing HF_TOKEN environment variable");
      }

      const { prompt, style } = await request.json();

      if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 1500) {
        return Response.json({ error: "Enter a prompt under 1500 characters." }, { status: 400 });
      }

      const client = new InferenceClient(process.env.HF_TOKEN);

      const image = await client.textToImage({
        model: "black-forest-labs/FLUX.1-dev",
        inputs: `${prompt.trim()}. Style: ${style || "Digital Art"}.`,
      });

      return new Response(image, {
        headers: {
          "Content-Type": image.type || "image/png",
          "Cache-Control": "no-store",
        },
      });
    } catch (error) {
      console.error("Dream AI error:", error);
      return Response.json(
        { error: "Image generation failed. Check your model access and inference credits." },
        { status: 500 }
      );
    }
  },
};
