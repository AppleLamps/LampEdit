import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";

export async function POST(req: Request) {
  console.log("=== fal.ai Generate API Called ===");
  try {
    // Ensure API key is configured at request time (avoid module-level crash in dev)
    if (!process.env.FAL_KEY) {
      return NextResponse.json(
        { error: "FAL_KEY environment variable is not set on the server." },
        { status: 500 }
      );
    }

    // Configure fal client with API key
    fal.config({
      credentials: process.env.FAL_KEY
    });

    const contentType = req.headers.get("content-type") || "";
    console.log("Content-Type:", contentType);

    if (!contentType.includes("multipart/form-data")) {
      console.log("ERROR: Missing multipart/form-data content type");
      return NextResponse.json(
        { error: "Expected multipart/form-data" },
        { status: 400 }
      );
    }

    const form = await req.formData();

    const prompt = (form.get("prompt") as string) || "";
    const model = (form.get("model") as string) || "fal-ai/flux-pro/kontext/max";
    
    const imageFile = form.get("imageFile");
    const imageBase64 = (form.get("imageBase64") as string) || undefined;
    const imageMimeType = (form.get("imageMimeType") as string) || undefined;

    if (!prompt) {
      return NextResponse.json({ error: "Missing prompt" }, { status: 400 });
    }

    // For fal.ai FLUX Kontext Max, we need an image_url
    let imageUrl: string | undefined;

    // Handle image input
    if (imageFile && imageFile instanceof File) {
      // Upload the file to fal.ai storage
      const uploadedFile = await fal.storage.upload(imageFile);
      imageUrl = uploadedFile;
    } else if (imageBase64) {
      // Convert base64 to data URI
      const cleaned = imageBase64.includes(",")
        ? imageBase64.split(",")[1]
        : imageBase64;
      const mimeType = imageMimeType || "image/png";
      imageUrl = `data:${mimeType};base64,${cleaned}`;
    }

    // If no image provided, return error since this model requires an image
    if (!imageUrl) {
      return NextResponse.json(
        { error: "fal.ai FLUX Kontext Max requires an input image. Please upload an image to edit." },
        { status: 400 }
      );
    }

    // Prepare the request payload
    const input = {
      prompt: prompt,
      image_url: imageUrl,
      safety_tolerance: "6", // Maximum permissiveness as requested
      guidance_scale: 3.5,
      num_images: 1,
      output_format: "jpeg" as const,
      enhance_prompt: false, // Don't enhance since we have our own enhancement
      sync_mode: true // Get result immediately
    };

    console.log("fal.ai request input:", {
      ...input,
      image_url: imageUrl ? "provided" : "missing"
    });

    // Make request to fal.ai API
    const result = await fal.subscribe("fal-ai/flux-pro/kontext/max", {
      input: input,
      logs: true,
      onQueueUpdate: (update) => {
        if (update.status === "IN_PROGRESS") {
          update.logs?.map((log) => log.message).forEach(console.log);
        }
      },
    });

    console.log("fal.ai response:", JSON.stringify(result, null, 2));

    // Extract the generated image from the response
    if (result.data && result.data.images && result.data.images.length > 0) {
      const generatedImage = result.data.images[0];
      const imageUrl = generatedImage.url;

      return NextResponse.json({
        success: true,
        imageUrl: imageUrl,
        text: result.data.prompt || "Image successfully edited with fal.ai FLUX Kontext Max",
        seed: result.data.seed,
        has_nsfw_concepts: result.data.has_nsfw_concepts
      });
    }

    console.error("No images found in fal.ai response:", JSON.stringify(result, null, 2));
    return NextResponse.json(
      {
        error: "fal.ai responded but didn't generate an image. Please try a different prompt or image.",
        type: "no_image_generated"
      },
      { status: 400 }
    );

  } catch (error: unknown) {
    console.error("Error generating image with fal.ai:", error);
    
    // Handle specific fal.ai errors
    if (error instanceof Error) {
      if (error.message.includes("safety")) {
        return NextResponse.json(
          { error: "Content blocked by safety filters. Please try a different prompt or image." },
          { status: 400 }
        );
      }
      if (error.message.includes("API key")) {
        return NextResponse.json(
          { error: "Invalid fal.ai API key. Please check your FAL_KEY environment variable." },
          { status: 401 }
        );
      }
      if (error.message.includes("rate limit")) {
        return NextResponse.json(
          { error: "Rate limit exceeded. Please try again later." },
          { status: 429 }
        );
      }
    }

    return NextResponse.json(
      { error: "Failed to generate image with fal.ai" },
      { status: 500 }
    );
  }
}
