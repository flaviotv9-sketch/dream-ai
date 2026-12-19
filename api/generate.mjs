
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const token = process.env.HF_TOKEN;

    if (!token) {
      return res.status(500).json({
        error: "AI token is missing"
      });
    }

    const { prompt, style } = req.body;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({
        error: "Please enter an image description"
      });
    }

    const response = await fetch(
      "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-dev",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          inputs: `${prompt}. Style: ${style || "Anime"}`
        })
      }
    );

    if (!response.ok) {
      throw new Error("Image provider returned an error");
    }

    const image = await response.arrayBuffer();

    res.setHeader("Content-Type", "image/jpeg");
    return res.status(200).send(Buffer.from(image));

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: "Image generation failed. Check model availability and credits."
    });
  }
}

