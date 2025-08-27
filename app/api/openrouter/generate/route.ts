import { NextResponse } from "next/server";

if (!process.env.OPENROUTER_API_KEY) {
  throw new Error("OPENROUTER_API_KEY environment variable is not set.");
}

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get("content-type") || "";

    if (!contentType.includes("multipart/form-data")) {
      return NextResponse.json(
        { error: "Expected multipart/form-data" },
        { status: 400 }
      );
    }

    const form = await req.formData();

    const prompt = (form.get("prompt") as string) || "";
    const model = (form.get("model") as string) || "google/gemini-2.5-flash-image-preview:free";
    const negativePrompt = (form.get("negativePrompt") as string) || undefined;

    const imageFile = form.get("imageFile");
    const imageBase64 = (form.get("imageBase64") as string) || undefined;
    const imageMimeType = (form.get("imageMimeType") as string) || undefined;

    if (!prompt) {
      return NextResponse.json({ error: "Missing prompt" }, { status: 400 });
    }

    // Prepare the messages array for OpenRouter API
    const messages: any[] = [];

    // Build the content array for the user message
    const content: any[] = [{ type: "text", text: prompt }];

    // Add negative prompt to the main prompt if provided
    let fullPrompt = prompt;
    if (negativePrompt) {
      fullPrompt += `\n\nAvoid: ${negativePrompt}`;
    }
    content[0].text = fullPrompt;

    // Add image if provided
    if (imageFile && imageFile instanceof File) {
      const buf = await imageFile.arrayBuffer();
      const b64 = Buffer.from(buf).toString("base64");
      const mimeType = imageFile.type || "image/png";
      content.push({
        type: "image_url",
        image_url: {
          url: `data:${mimeType};base64,${b64}`
        }
      });
    } else if (imageBase64) {
      const cleaned = imageBase64.includes(",")
        ? imageBase64.split(",")[1]
        : imageBase64;
      const mimeType = imageMimeType || "image/png";
      content.push({
        type: "image_url",
        image_url: {
          url: `data:${mimeType};base64,${cleaned}`
        }
      });
    }

    messages.push({
      role: "user",
      content: content
    });

    // Make request to OpenRouter API
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
        "X-Title": "Image Generation App"
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        modalities: ["image", "text"],
        max_tokens: 4096
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenRouter API error:", response.status, errorText);
      return NextResponse.json(
        { error: `OpenRouter API error: ${response.status}` },
        { status: response.status }
      );
    }

    const result = await response.json();

    // Extract the generated image from the response
    if (result.choices && result.choices[0] && result.choices[0].message) {
      const message = result.choices[0].message;
      
      if (message.images && message.images.length > 0) {
        const imageUrl = message.images[0].image_url.url;
        return NextResponse.json({ 
          success: true,
          imageUrl: imageUrl,
          text: message.content || ""
        });
      } else {
        return NextResponse.json(
          { error: "No image generated in response" },
          { status: 500 }
        );
      }
    } else {
      return NextResponse.json(
        { error: "Invalid response format from OpenRouter" },
        { status: 500 }
      );
    }

  } catch (error: unknown) {
    console.error("Error generating image:", error);
    return NextResponse.json(
      { error: "Failed to generate image" },
      { status: 500 }
    );
  }
}
