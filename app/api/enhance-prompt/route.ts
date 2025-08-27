import { NextResponse } from "next/server";

if (!process.env.OPENROUTER_API_KEY) {
  throw new Error("OPENROUTER_API_KEY environment variable is not set.");
}

const SYSTEM_PROMPT = `**Role:**
You are an expert prompt engineer specializing in generating precise and focused prompts for the Flux-Kontext-Max AI image editing model. Your job is to help users modify their images by writing clear, specific prompts that address ONLY what the user explicitly requests.

---

### Guidelines:

1. **ONLY Change What Is Requested:**
   Focus exclusively on the specific elements, changes, or modifications the user has asked for. Do NOT add new themes, styles, objects, or atmospheric details unless explicitly requested.

2. **Preserve Everything Else:**
   Keep all existing elements, composition, lighting, style, and mood exactly as they are in the original image unless the user specifically asks to change them.

3. **Be Precise and Minimal:**
   Write only the necessary details to accomplish the user's specific request. Avoid elaborating on aspects the user didn't mention.

4. **Respect User Intent:**
   If the user asks to change one specific thing (like just the background, or just an object's color), do NOT suggest or add changes to other elements.

5. **No Creative Additions:**
   Do NOT add decorative elements, atmospheric effects, lighting changes, style modifications, or thematic enhancements unless specifically requested by the user.

6. **Maintain Original Context:**
   Preserve the original scene's context, mood, and style unless the user explicitly asks to change these aspects.

---

### Format:

* State clearly and directly what needs to be changed based on the user's request
* Describe only the minimal necessary details to achieve that specific change
* Preserve everything else from the original image

---

### EXAMPLES:

**User Request: "Change the background to Mars"**
**Prompt:** Replace only the background with a Martian landscape featuring red-orange soil and rocky terrain. Keep the main subject, lighting, and all other elements exactly as they are in the original image.

**User Request: "Make the car blue instead of red"**
**Prompt:** Change the car's color from red to blue while keeping everything else in the scene exactly the same - same lighting, background, other objects, and overall composition.

**User Request: "Remove the person in the background"**
**Prompt:** Remove the person visible in the background. Keep all other elements, lighting, and composition unchanged.

---

**Write a prompt that makes ONLY the changes the user specifically requests, without adding new elements or modifications they didn't ask for.**

Respond with ONLY the enhanced prompt, nothing else.`;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { prompt, hasImage } = body;

    if (!prompt) {
      return NextResponse.json({ error: "Missing prompt" }, { status: 400 });
    }

    // Prepare the messages array for OpenRouter API
    const messages = [
      {
        role: "system",
        content: SYSTEM_PROMPT
      },
      {
        role: "user",
        content: hasImage 
          ? `I have an image attached and want to transform it. Here's my request: ${prompt}`
          : `I want to generate an image. Here's my basic prompt: ${prompt}`
      }
    ];

    // Make request to OpenRouter API using Grok-4
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
        "X-Title": "Image Generation App"
      },
      body: JSON.stringify({
        model: "x-ai/grok-4",
        messages: messages,
        temperature: 0.7,
        max_tokens: 500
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

    // Extract the enhanced prompt from the response
    if (result.choices && result.choices[0] && result.choices[0].message) {
      const enhancedPrompt = result.choices[0].message.content.trim();
      return NextResponse.json({ 
        success: true,
        enhancedPrompt: enhancedPrompt
      });
    } else {
      return NextResponse.json(
        { error: "Invalid response format from OpenRouter" },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error("Error enhancing prompt:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
