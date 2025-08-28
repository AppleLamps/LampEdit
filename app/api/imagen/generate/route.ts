import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get("content-type") || "";
    let prompt = "";
    let model = "imagen-4.0-fast-generate-001";

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      prompt = (form.get("prompt") as string) || "";
      model = (form.get("model") as string) || model;
    } else {
      const body = await req.json().catch(() => ({}));
      prompt = (body?.prompt as string) || "";
      model = (body?.model as string) || model;
    }

    if (!prompt) {
      return NextResponse.json({ error: "Missing prompt" }, { status: 400 });
    }

    const resp = await ai.models.generateImages({
      model,
      prompt,
      config: {
        aspectRatio: "16:9",
      },
    });

    const image = resp.generatedImages?.[0]?.image;
    if (!image?.imageBytes) {
      return NextResponse.json({ error: "No image returned" }, { status: 500 });
    }

    // Return the raw image bytes so client can call resp.blob()
    const bytes = Buffer.from(image.imageBytes, "base64");
    return new Response(bytes, {
      status: 200,
      headers: {
        "Content-Type": image.mimeType || "image/png",
        "Cache-Control": "no-store"
      }
    });
  } catch (error) {
    console.error("Error generating image:", error);
    return NextResponse.json(
      { error: "Failed to generate image" },
      { status: 500 }
    );
  }
}
