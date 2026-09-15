import { apiError, apiOk } from "@/lib/api/errors";
import { requireApiRole } from "@/lib/api/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { quizPublishSchema } from "@/lib/api/schemas";

export async function GET() {
  try {
    await requireApiRole("admin", "teacher", "student");
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("quizzes")
      .select("id, title, topic, created_at, quiz_questions(id, prompt, options, correct_answer, blooms_taxonomy)")
      .order("created_at", { ascending: false });

    if (error) return apiError("Failed to load quizzes", 500);
    return apiOk({ quizzes: data ?? [] });
  } catch (err) {
    const status = (err as { status?: number }).status === 401 ? 401 : 500;
    return apiError(status === 401 ? "Unauthorized" : "Failed to load quizzes", status);
  }
}

export async function POST(req: Request) {
  try {
    const { user, schoolId } = await requireApiRole("admin", "teacher");
    if (!schoolId) return apiError("Missing school context", 403);
    const parsed = quizPublishSchema.safeParse(await req.json());
    if (!parsed.success) return apiError("Invalid quiz payload", 400);

    const supabase = await createSupabaseServerClient();
    const { data: teacher } = await supabase
      .from("teachers")
      .select("id")
      .eq("school_id", schoolId)
      .eq("user_id", user.id)
      .maybeSingle();
    const { data: quiz, error: quizError } = await supabase
      .from("quizzes")
      .insert({ school_id: schoolId, teacher_id: teacher?.id ?? null, title: parsed.data.title, topic: parsed.data.topic })
      .select("id, title, topic, created_at")
      .single();
    if (quizError || !quiz) return apiError("Failed to publish quiz", 500);

    const { error: questionError } = await supabase.from("quiz_questions").insert(
      parsed.data.questions.map((question, position) => ({
        school_id: schoolId,
        quiz_id: quiz.id,
        prompt: question.question,
        options: question.options,
        correct_answer: question.correctAnswer,
        explanation: question.explanation ?? null,
        blooms_taxonomy: question.bloomsTaxonomy ?? null,
        position,
      }))
    );
    if (questionError) return apiError("Failed to save quiz questions", 500);
    return apiOk({ quiz }, 201);
  } catch (err) {
    const status = (err as { status?: number }).status;
    return apiError(status === 401 ? "Unauthorized" : status === 403 ? "Forbidden" : "Failed to publish quiz", status === 401 || status === 403 ? status : 500);
  }
}
