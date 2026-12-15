import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { QuizQuestion } from "@/types";
import { requireApiRole } from "@/lib/api/auth";
import { apiError } from "@/lib/api/errors";
import { rateLimit } from "@/lib/api/rateLimit";
import { quizGenerateSchema } from "@/lib/api/schemas";
import { scrubPII } from "@/lib/security/piiScrubber";

export async function POST(req: NextRequest) {
  try {
    const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    if (configured) {
      const { user } = await requireApiRole("admin", "teacher");
      const limited = rateLimit(`quiz:${user.id}`, 10, 10 * 60 * 1000);
      if (!limited.ok) {
        return apiError("Rate limit exceeded", 429);
      }
    } else if (process.env.NEXT_PUBLIC_DEV_MODE !== "true") {
      return apiError("Unauthorized", 401);
    }

    const parsed = quizGenerateSchema.safeParse(await req.json());
    if (!parsed.success) {
      return apiError("Invalid quiz generate payload", 400);
    }
    const { text, imageBase64, mimeType = "image/jpeg", subject = "Science", topic = "General Curriculum" } = parsed.data;

    const apiKey = process.env.GEMINI_API_KEY;

    // Check if live Gemini API call is possible
    if (apiKey && apiKey.trim().length > 0) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-3.8-flash" });

        const systemPrompt = `You are an expert CBSE/ICSE curriculum educator and exam creator.
Analyze the provided learning content (${subject}: ${topic}) and extract exactly 3 high-quality multiple-choice questions.
Each question MUST test deep conceptual understanding and adhere to Bloom's taxonomy.

Respond ONLY with a valid JSON array of objects. Do not include markdown ticks, backticks, or other text.
Schema:
[
  {
    "id": "q1",
    "question": "Exact question text",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0, // 0-indexed integer (0 to 3) pointing to the correct option
    "explanation": "Clear educational explanation of why this answer is scientifically or historically correct",
    "bloomsTaxonomy": "Recall" // One of: "Recall", "Comprehension", "Application", "Analysis", "Evaluation"
  }
]`;

        const parts: Array<string | { inlineData: { data: string; mimeType: string } }> = [systemPrompt];

        if (text) {
          parts.push(`Curriculum text excerpt:\n"""\n${scrubPII(text)}\n"""`);
        }

        if (imageBase64) {
          // clean base64 data url if present
          const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
          parts.push({
            inlineData: {
              data: base64Data,
              mimeType: mimeType || "image/jpeg",
            },
          });
          parts.push("Extract quiz questions directly from this textbook page or diagram.");
        }

        const result = await model.generateContent(parts);
        const responseText = result.response.text().trim();

        // Strip any markdown code fence if returned
        const cleanedJson = responseText.replace(/```json/gi, "").replace(/```/g, "").trim();
        const parsedQuestions: QuizQuestion[] = JSON.parse(cleanedJson);

        return NextResponse.json({
          success: true,
          source: "gemini-live",
          questions: parsedQuestions,
        });
      } catch (geminiError) {
        console.warn("Gemini API call failed, falling back to intelligent curriculum generator:", geminiError);
        // Fall through to Groq or mock generator
      }
    }

    // Check if Groq live generation is possible
    const groqApiKey = process.env.GROQ_API_KEY;
    if (groqApiKey && groqApiKey.trim().length > 0) {
      try {
        const groqPrompt = `You are an expert CBSE/ICSE curriculum educator and exam creator.
Analyze the provided topic (${subject}: ${topic}) and content excerpt:
"""
${scrubPII(text || topic)}
"""
Generate exactly 3 high-quality multiple-choice questions testing conceptual understanding.
Respond ONLY with a valid JSON array of objects with keys: id (string like "q1"), question (string), options (array of 4 strings), correctAnswer (0-indexed integer 0 to 3), explanation (string), bloomsTaxonomy ("Recall" | "Comprehension" | "Application" | "Analysis").
Do not output markdown codeblocks, only valid JSON array.`;

        const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${groqApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "qwen/qwen3.8-27b",
            messages: [{ role: "user", content: groqPrompt }],
            temperature: 0.3,
          }),
        });

        if (groqRes.ok) {
          const groqData = await groqRes.json();
          const replyText = groqData.choices?.[0]?.message?.content || "";
          const cleaned = replyText.replace(/```json/gi, "").replace(/```/g, "").trim();
          const parsedQuestions = JSON.parse(cleaned);
          if (Array.isArray(parsedQuestions) && parsedQuestions.length > 0) {
            return NextResponse.json({
              success: true,
              source: "groq-live",
              questions: parsedQuestions,
            });
          }
        }
      } catch (groqErr) {
        console.warn("Groq quiz generation error, using fallback:", groqErr);
      }
    }

    // Fallback: Intelligent curriculum mock generator based on topic/content
    const fallbackQuestions: QuizQuestion[] = generateIntelligentFallbackQuestions(text, subject, topic);

    return NextResponse.json({
      success: true,
      source: "curriculum-synthesizer-fallback",
      questions: fallbackQuestions,
      notice: apiKey ? "Gemini quota or connection error; used curriculum engine" : "Running on local Curriculum Synthesizer engine (Add GEMINI_API_KEY to enable live multimodal)",
    });
  } catch (error: unknown) {
    console.error("API route error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to generate quiz",
      },
      { status: 500 }
    );
  }
}

function generateIntelligentFallbackQuestions(text: string = "", subject: string, topic: string): QuizQuestion[] {
  const lower = (text + " " + topic + " " + subject).toLowerCase();

  if (lower.includes("photo") || lower.includes("plant") || lower.includes("chloroplast") || lower.includes("light")) {
    return [
      {
        id: `q-${Date.now()}-1`,
        question: "During the light-dependent reactions of photosynthesis, what serves as the primary source of electrons for Photosystem II?",
        options: [
          "Photolysis of water molecules (H2O)",
          "Oxidation of carbon dioxide (CO2)",
          "Hydrolysis of ATP into ADP",
          "Breakdown of glucose molecules"
        ],
        correctAnswer: 0,
        explanation: "In the thylakoid lumen, the oxygen-evolving complex splits water (2H2O -> 4H+ + 4e- + O2), replenishing electrons excited in P680 reaction centers.",
        bloomsTaxonomy: "Comprehension"
      },
      {
        id: `q-${Date.now()}-2`,
        question: "In which sub-compartment of the chloroplast does the Calvin Cycle (dark reaction) fix CO2 into 3-phosphoglycerate?",
        options: [
          "Thylakoid lumen",
          "Inner membrane interspace",
          "Chloroplast stroma",
          "Outer membrane porins"
        ],
        correctAnswer: 2,
        explanation: "The stroma contains the enzyme RuBisCO along with dissolved ATP and NADPH required to fix carbon dioxide into carbohydrates.",
        bloomsTaxonomy: "Recall"
      },
      {
        id: `q-${Date.now()}-3`,
        question: "If a plant's stomata remain tightly shut under extreme heat, what is the most direct consequence on photosynthetic efficiency?",
        options: [
          "Increased glucose output due to water retention",
          "Photorespiration increases as CO2 is depleted and O2 accumulates",
          "Photosystem I produces excess NADPH without light",
          "Chlorophyll pigments degrade into carotenoids immediately"
        ],
        correctAnswer: 1,
        explanation: "Closed stomata prevent CO2 intake while O2 generated by photolysis builds up. RuBisCO binds oxygen instead of CO2, initiating wasteful photorespiration.",
        bloomsTaxonomy: "Analysis"
      }
    ];
  }

  if (lower.includes("force") || lower.includes("motion") || lower.includes("gravity") || lower.includes("physics") || lower.includes("momentum")) {
    return [
      {
        id: `q-${Date.now()}-1`,
        question: "A rocket propels forward in the vacuum of outer space primarily because of:",
        options: [
          "Air resistance pushing against the stabilizing fins",
          "Conservation of linear momentum via high-velocity exhaust gas ejection",
          "Gravitational attraction towards the nearest planetary body",
          "Atmospheric pressure differential across the nose cone"
        ],
        correctAnswer: 1,
        explanation: "Newton's third law and conservation of momentum dictate that expelling hot exhaust gas backward exerts an equal and opposite forward thrust on the rocket body.",
        bloomsTaxonomy: "Application"
      },
      {
        id: `q-${Date.now()}-2`,
        question: "If the net unbalanced external force acting on a moving object is exactly zero, what happens to its velocity?",
        options: [
          "The object immediately comes to rest",
          "The object continues moving at constant velocity in a straight line",
          "The object accelerates uniformly in the direction of original motion",
          "The object changes direction at constant kinetic energy"
        ],
        correctAnswer: 1,
        explanation: "By Newton's First Law of Motion (Law of Inertia), an object in motion remains in uniform motion unless acted upon by a net non-zero external force.",
        bloomsTaxonomy: "Recall"
      },
      {
        id: `q-${Date.now()}-3`,
        question: "A 5 kg block slides on a frictionless horizontal plane with a constant acceleration of 3 m/s². What is the net horizontal force applied?",
        options: [
          "1.67 N",
          "8.0 N",
          "15.0 N",
          "45.0 N"
        ],
        correctAnswer: 2,
        explanation: "Using F = m * a: Net Force = 5 kg * 3 m/s² = 15 Newtons.",
        bloomsTaxonomy: "Comprehension"
      }
    ];
  }

  // General curriculum default
  return [
    {
      id: `q-${Date.now()}-1`,
      question: `What is the core conceptual foundation highlighted in this study unit on ${topic}?`,
      options: [
        "Systemic feedback loops and dynamic equilibrium",
        "Linear uncoupled state transformations",
        "Deterministic single-variable constraints",
        "Random isolated behavioral distributions"
      ],
      correctAnswer: 0,
      explanation: `Understanding ${topic} requires recognizing interrelated components that sustain system stability through feedback mechanisms.`,
      bloomsTaxonomy: "Comprehension"
    },
    {
      id: `q-${Date.now()}-2`,
      question: "Which methodological approach provides the most rigorous empirical validation for this topic?",
      options: [
        "Controlled experimentation with isolated independent variables",
        "Purely anecdotal historical observation",
        "Subjective consensus without reproducible controls",
        "Arbitrary parameter extrapolation"
      ],
      correctAnswer: 0,
      explanation: "Scientific and academic rigor mandates controlled testing where variables are systematically altered while monitoring dependent outcomes.",
      bloomsTaxonomy: "Analysis"
    },
    {
      id: `q-${Date.now()}-3`,
      question: "How can students apply this lesson's key principle to real-world problem solving?",
      options: [
        "By modeling constraints before formulating actionable hypotheses",
        "By disregarding initial boundary conditions",
        "By relying solely on rote formula memorization",
        "By avoiding cross-disciplinary synthesis"
      ],
      correctAnswer: 0,
      explanation: "Applying academic principles effectively involves diagnosing structural constraints and evaluating empirical tradeoffs.",
      bloomsTaxonomy: "Evaluation"
    }
  ];
}
