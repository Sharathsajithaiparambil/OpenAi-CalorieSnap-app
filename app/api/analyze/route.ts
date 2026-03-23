import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

function getClient() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

const SYSTEM_PROMPT = `You are an expert nutritionist and food analyst. When given an image of food, analyze it and respond ONLY with valid JSON in this exact format:

{
  "name": "Name of the dish/food item",
  "summary": "A brief one-line description of the food",
  "calories": <estimated total calories as a number>,
  "confidence": "high" | "medium" | "low",
  "servingSize": "estimated serving size (e.g., '1 plate', '250g')",
  "macros": {
    "protein": <grams as number>,
    "carbs": <grams as number>,
    "fat": <grams as number>,
    "fiber": <grams as number>
  },
  "ingredients": [
    { "name": "ingredient name", "calories": <calories as number>, "amount": "estimated amount" }
  ],
  "healthTips": ["tip 1", "tip 2"],
  "mealCategory": "breakfast" | "lunch" | "dinner" | "snack" | "dessert" | "beverage"
}

Be as accurate as possible with calorie estimates. If you cannot identify the food, return:
{ "error": "Could not identify food in the image. Please try a clearer photo." }`;

const DEMO_RESPONSE = {
  name: "Grilled Chicken Salad",
  summary: "A healthy mixed greens salad topped with grilled chicken breast, cherry tomatoes, and light vinaigrette",
  calories: 380,
  confidence: "high" as const,
  servingSize: "1 large bowl (~350g)",
  macros: { protein: 35, carbs: 18, fat: 14, fiber: 6 },
  ingredients: [
    { name: "Grilled Chicken Breast", calories: 165, amount: "150g" },
    { name: "Mixed Greens", calories: 15, amount: "80g" },
    { name: "Cherry Tomatoes", calories: 25, amount: "60g" },
    { name: "Cucumber", calories: 10, amount: "50g" },
    { name: "Olive Oil Vinaigrette", calories: 90, amount: "2 tbsp" },
    { name: "Feta Cheese", calories: 50, amount: "20g" },
    { name: "Red Onion", calories: 10, amount: "15g" },
    { name: "Croutons", calories: 15, amount: "10g" },
  ],
  healthTips: [
    "Great source of lean protein — helps with muscle recovery and satiety.",
    "Consider swapping croutons for nuts to add healthy fats and reduce refined carbs.",
    "Adding avocado would boost heart-healthy monounsaturated fats.",
  ],
  mealCategory: "lunch",
};

export async function POST(request: NextRequest) {
  try {
    const isDemoMode = process.env.DEMO_MODE === "true";

    if (!isDemoMode && !process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OpenAI API key not configured" },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("image") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No image provided" },
        { status: 400 }
      );
    }

    if (isDemoMode) {
      await new Promise((r) => setTimeout(r, 1500));
      return NextResponse.json(DEMO_RESPONSE);
    }

    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");
    const mimeType = file.type || "image/jpeg";
    const dataUrl = `data:${mimeType};base64,${base64}`;

    const response = await getClient().chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Analyze this food image and provide detailed nutritional information.",
            },
            {
              type: "image_url",
              image_url: { url: dataUrl, detail: "high" },
            },
          ],
        },
      ],
      max_tokens: 1000,
      temperature: 0.3,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json(
        { error: "No response from AI" },
        { status: 500 }
      );
    }

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: "Failed to parse AI response" },
        { status: 500 }
      );
    }

    const data = JSON.parse(jsonMatch[0]);
    return NextResponse.json(data);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to analyze image";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
