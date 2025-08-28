import { NextResponse } from "next/server";

if (!process.env.OPENROUTER_API_KEY) {
  throw new Error("OPENROUTER_API_KEY environment variable is not set.");
}

export async function POST(req: Request) {
  console.log("=== OpenRouter Generate API Called ===");
  try {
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
  // Enforce Gemini 2.5 Flash Image on OpenRouter
  const model = "google/gemini-2.5-flash-image-preview:free";
    const negativePrompt = (form.get("negativePrompt") as string) || undefined;

    const imageFile = form.get("imageFile");
    const imageBase64 = (form.get("imageBase64") as string) || undefined;
    const imageMimeType = (form.get("imageMimeType") as string) || undefined;

    if (!prompt) {
      return NextResponse.json({ error: "Missing prompt" }, { status: 400 });
    }

  // Types for OpenRouter message payload
  type ORTextPart = { type: "text"; text: string };
  type ORImageUrlPart = { type: "image_url"; image_url: { url: string } };
  type ORUserContentPart = ORTextPart | ORImageUrlPart;
  type ORMessage = { role: "user"; content: ORUserContentPart[] };

  // Prepare the messages array for OpenRouter API
  const messages: ORMessage[] = [];

  // Build the content array for the user message
  const content: ORUserContentPart[] = [{ type: "text", text: prompt }];

    // Add negative prompt to the main prompt if provided
    let fullPrompt = prompt;
    if (negativePrompt) {
      fullPrompt += `\n\nAvoid: ${negativePrompt}`;
    }
    if (content[0].type === "text") {
      content[0].text = fullPrompt;
    }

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
        max_tokens: 4096,
        temperature: 0.7,
        stream: false
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenRouter API error:", {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        error: errorText,
        model: model,
        promptLength: prompt.length
      });
      
      // Provide more specific error messages
      let errorMessage = `OpenRouter API error: ${response.status}`;
      if (response.status === 401) {
        errorMessage = "Invalid API key or authentication failed";
      } else if (response.status === 429) {
        errorMessage = "Rate limit exceeded. Please try again later";
      } else if (response.status === 400) {
        errorMessage = "Invalid request. Check your prompt and model selection";
      } else if (errorText.includes("model")) {
        errorMessage = `Model "${model}" may not be available or supported`;
      }
      
      return NextResponse.json(
        { 
          error: errorMessage,
          details: errorText,
          status: response.status
        },
        { status: response.status }
      );
    }

    const result = await response.json();
    
    // Debug: Log the actual response to understand the format
    console.log("OpenRouter response:", JSON.stringify(result, null, 2));

    // Extract the generated image from the response
    if (result.choices && result.choices[0]) {
      const choice = result.choices[0];
      const message = choice.message;
      
      // Check for content filtering
      if (choice.finish_reason === "content_filter" || choice.native_finish_reason === "PROHIBITED_CONTENT") {
        console.log("Content was filtered by safety guidelines");
        return NextResponse.json(
          { 
            error: "Content blocked by safety filters. Please try a different prompt that doesn't trigger content policies.",
            type: "content_filter"
          },
          { status: 400 }
        );
      }
      
      if (message) {
        // Check multiple possible response formats
        if (message.images && message.images.length > 0) {
          // Format 1: Direct images array
          const imageUrl = message.images[0].image_url?.url || message.images[0].url;
          return NextResponse.json({ 
            success: true,
            imageUrl: imageUrl,
            text: message.content || ""
          });
        } else if (message.content && Array.isArray(message.content)) {
          // Format 2: Content array with image objects
          const imageContent = message.content.find(item => item.type === 'image_url' || item.type === 'image');
          if (imageContent) {
            const imageUrl = imageContent.image_url?.url || imageContent.url;
            const textContent = message.content.find(item => item.type === 'text')?.text || "";
            return NextResponse.json({ 
              success: true,
              imageUrl: imageUrl,
              text: textContent
            });
          }
        } else if (typeof message.content === 'string' && message.content.trim()) {
          // Format 3: Check if content contains base64 image data
          const base64Match = message.content.match(/data:image\/[^;]+;base64,([A-Za-z0-9+/=]+)/);
          if (base64Match) {
            return NextResponse.json({ 
              success: true,
              imageUrl: base64Match[0], // Full data URL
              text: message.content.replace(base64Match[0], '').trim()
            });
          }
        }
        
        // If no image found yet, check if text is truly empty; otherwise return no-image error
        const textEmpty = !message?.content || (typeof message.content === 'string' && message.content.trim() === '');
        if (textEmpty) {
          return NextResponse.json(
            { 
              error: "Model completed but generated no content. Try a more specific image generation prompt.",
              type: "no_content",
              finishReason: choice.finish_reason
            },
            { status: 400 }
          );
        }

        console.error("No image found in response. Choice:", JSON.stringify(choice, null, 2));
        return NextResponse.json(
          { 
            error: "The model responded but didn't generate an image. This model may not support image generation with your current prompt format. Try a simpler, more direct prompt.",
            type: "no_image_generated",
            finishReason: choice.finish_reason
          },
          { status: 400 }
        );
      }
    }
    
    console.error("Invalid response structure:", JSON.stringify(result, null, 2));
    return NextResponse.json(
      { 
        error: "Invalid response format from OpenRouter",
        debug: { resultKeys: Object.keys(result) }
      },
      { status: 500 }
    );

  } catch (error: unknown) {
    console.error("Error generating image:", error);
    return NextResponse.json(
      { error: "Failed to generate image" },
      { status: 500 }
    );
  }
}
