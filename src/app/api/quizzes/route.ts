import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiRole } from "@/lib/api/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { quizPublishSchema } from "@/lib/api/schemas";

const VALID_BLOOMS = new Set(["Recall", "Comprehension", "Application", "Analysis", "Evaluation", "Synthesis"]);

export async function GET() {
  try {
    const { schoolId } = await requireApiRole("admin", "teacher", "student");
    if (!schoolId) return apiError("Missing school context", 403);

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("quizzes")
      .select("id, title, topic, is_published, created_at, quiz_questions(id, question_text, options, correct_index, explanation, blooms_taxonomy, sort_order)")
      .eq("school_id", schoolId)
      .order("created_at", { ascending: false });

    if (error) return apiError("Failed to load quizzes", 500);

    const formatted = (data || []).map((q: any) => ({
      ...q,
      quiz_questions: (q.quiz_questions || []).map((item: any) => ({
        id: item.id,
        prompt: item.question_text,
        question: item.question_text,
        options: item.options,
        correct_answer: item.correct_index,
        correctAnswer: item.correct_index,
        explanation: item.explanation,
        blooms_taxonomy: item.blooms_taxonomy,
      })),
    }));

    return apiOk({ quizzes: formatted });
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to load quizzes",
      status === 401 || status === 403 ? status : 500
    );
  }
}

export async function POST(req: Request) {
  try {
    const { dbUserId, schoolId } = await requireApiRole("admin", "teacher");
    if (!schoolId) return apiError("Missing school context", 403);

    const parsed = quizPublishSchema.safeParse(await req.json());
    if (!parsed.success) return apiError("Invalid quiz payload", 400);

    const supabase = await createSupabaseServerClient();
    const { data: quiz, error: quizError } = await supabase
      .from("quizzes")
      .insert({
        school_id: schoolId,
        created_by: dbUserId,
        title: parsed.data.title,
        topic: parsed.data.topic,
        source_type: "manual",
        is_published: true,
      })
      .select("id, title, topic, created_at")
      .single();

    if (quizError || !quiz) return apiError("Failed to publish quiz", 500);

    const { error: questionError } = await supabase.from("quiz_questions").insert(
      parsed.data.questions.map((question, position) => ({
        quiz_id: quiz.id,
        question_text: question.question,
        options: question.options,
        correct_index: question.correctAnswer,
        explanation: question.explanation ?? null,
        blooms_taxonomy: question.bloomsTaxonomy && VALID_BLOOMS.has(question.bloomsTaxonomy) ? question.bloomsTaxonomy : "Recall",
        difficulty: "medium",
        sort_order: position,
      }))
    );

    if (questionError) return apiError("Failed to save quiz questions", 500);
    return apiOk({ quiz }, 201);
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(
      status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to publish quiz",
      status === 401 || status === 403 ? status : 500
    );
  }
}
