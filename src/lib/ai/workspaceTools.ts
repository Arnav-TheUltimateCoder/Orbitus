import { ApiUserContext } from "@/lib/api/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface WorkspaceToolDef {
  name: string;
  description: string;
  isWrite: boolean;
  allowedRoles: string[]; // empty = any authenticated school member
  parameters: {
    type: "object";
    properties: Record<string, any>;
    required?: string[];
  };
}

export interface ExecutedAction {
  id: string;
  tool: string;
  status: "executed" | "pending_confirmation" | "error";
  summary: string;
  data?: any;
  link?: string;
  linkLabel?: string;
  args?: Record<string, any>;
  timestamp: string;
}

const WRITE_TOOLS = new Set([
  "send_message",
  "publish_notice",
  "send_fee_reminder",
  "record_fee_payment",
  "mark_attendance",
  "create_assignment",
  "log_visitor_or_incident",
]);

export const WORKSPACE_TOOLS: WorkspaceToolDef[] = [
  {
    name: "get_campus_overview",
    description:
      "Get a live snapshot of the active school: total active students, today's attendance breakdown, unpaid/overdue fee invoices, recent notices, open incidents, and today's visitors.",
    isWrite: false,
    allowedRoles: [],
    parameters: {
      type: "object",
      properties: {
        date: {
          type: "string",
          description: "Optional YYYY-MM-DD date (defaults to today).",
        },
      },
    },
  },
  {
    name: "search_students",
    description:
      "Search enrolled students in the active school by name, admission number, or class/section.",
    isWrite: false,
    allowedRoles: ["admin", "teacher", "receptionist", "admissions_officer", "accountant"],
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Student name or admission number substring.",
        },
        limit: {
          type: "number",
          description: "Max results (default 15, max 50).",
        },
      },
    },
  },
  {
    name: "list_users_for_messaging",
    description:
      "List staff, teachers, parents, or students in the active school so you can find a recipient's user_id before sending a message.",
    isWrite: false,
    allowedRoles: [],
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Optional name or email search filter.",
        },
        role: {
          type: "string",
          description: "Optional role filter: admin, teacher, parent, student, accountant, receptionist.",
        },
      },
    },
  },
  {
    name: "send_message",
    description:
      "Send a real direct message or inquiry in Orbitus Chat and create an in-app notification for the recipient.",
    isWrite: true,
    allowedRoles: [],
    parameters: {
      type: "object",
      properties: {
        recipient_id: {
          type: "string",
          description: "UUID of the recipient user (from list_users_for_messaging).",
        },
        recipient_name: {
          type: "string",
          description: "Display name of the recipient for confirmation preview.",
        },
        channel: {
          type: "string",
          enum: ["direct", "parent_inquiry", "student_doubt", "staff_circular"],
          description: "Message channel type (default: direct).",
        },
        subject: {
          type: "string",
          description: "Short subject line.",
        },
        body: {
          type: "string",
          description: "The message body text.",
        },
      },
      required: ["recipient_id", "body"],
    },
  },
  {
    name: "publish_notice",
    description:
      "Publish an official school notice/circular to the Notice Board and notify the target audience.",
    isWrite: true,
    allowedRoles: ["admin", "teacher", "receptionist"],
    parameters: {
      type: "object",
      properties: {
        title: { type: "string", description: "Notice headline." },
        content: { type: "string", description: "Full notice body." },
        category: {
          type: "string",
          enum: ["general", "urgent", "academic", "transport", "event", "administrative"],
          description: "Notice category (default: general).",
        },
        priority: {
          type: "string",
          enum: ["low", "normal", "high", "urgent", "critical"],
          description: "Priority level (default: normal).",
        },
        target_audience: {
          type: "string",
          enum: ["all", "student", "parent", "teacher", "staff"],
          description: "Target audience (default: all).",
        },
      },
      required: ["title", "content"],
    },
  },
  {
    name: "get_fee_status",
    description:
      "Check fee invoices and payment status. Can filter by status (unpaid, overdue, partial, paid) or student name.",
    isWrite: false,
    allowedRoles: ["admin", "accountant", "parent", "student"],
    parameters: {
      type: "object",
      properties: {
        status: {
          type: "string",
          enum: ["unpaid", "overdue", "partial", "paid", "all"],
          description: "Filter by invoice status (default: overdue/unpaid).",
        },
        student_query: {
          type: "string",
          description: "Optional student name or admission_no.",
        },
        limit: {
          type: "number",
          description: "Max invoices to return (default 20).",
        },
      },
    },
  },
  {
    name: "send_fee_reminder",
    description:
      "Send a fee reminder notification to a student/parent for an unpaid or overdue invoice.",
    isWrite: true,
    allowedRoles: ["admin", "accountant"],
    parameters: {
      type: "object",
      properties: {
        invoice_id: { type: "string", description: "UUID of the invoice." },
        invoice_no: { type: "string", description: "Invoice number for display." },
        student_name: { type: "string", description: "Student name." },
        amount: { type: "number", description: "Pending amount." },
        custom_note: { type: "string", description: "Optional custom reminder message." },
      },
      required: ["invoice_id"],
    },
  },
  {
    name: "record_fee_payment",
    description:
      "Record a verified fee payment (cash, UPI, NEFT, cheque, card) against an invoice and mark the invoice paid/partial.",
    isWrite: true,
    allowedRoles: ["admin", "accountant"],
    parameters: {
      type: "object",
      properties: {
        invoice_id: { type: "string", description: "UUID of the invoice." },
        amount: { type: "number", description: "Amount received." },
        method: {
          type: "string",
          enum: ["upi", "cash", "neft", "cheque", "card"],
          description: "Payment method.",
        },
        utr: { type: "string", description: "Optional UTR / reference number." },
      },
      required: ["invoice_id", "amount", "method"],
    },
  },
  {
    name: "get_attendance_report",
    description:
      "Get attendance records for a specific date (YYYY-MM-DD) or student.",
    isWrite: false,
    allowedRoles: ["admin", "teacher", "receptionist", "admissions_officer"],
    parameters: {
      type: "object",
      properties: {
        date: { type: "string", description: "YYYY-MM-DD date (default today)." },
        student_id: { type: "string", description: "Optional student UUID." },
      },
    },
  },
  {
    name: "mark_attendance",
    description:
      "Mark or update attendance for one or more students on a given date.",
    isWrite: true,
    allowedRoles: ["admin", "teacher"],
    parameters: {
      type: "object",
      properties: {
        date: { type: "string", description: "YYYY-MM-DD date (default today)." },
        records: {
          type: "array",
          description: "List of { student_id, student_name?, status: 'present'|'absent'|'late'|'excused', notes? }",
          items: {
            type: "object",
            properties: {
              student_id: { type: "string" },
              student_name: { type: "string" },
              status: { type: "string", enum: ["present", "absent", "late", "excused"] },
              notes: { type: "string" },
            },
            required: ["student_id", "status"],
          },
        },
      },
      required: ["records"],
    },
  },
  {
    name: "create_assignment",
    description:
      "Create a new academic assignment for a class or subject.",
    isWrite: true,
    allowedRoles: ["admin", "teacher"],
    parameters: {
      type: "object",
      properties: {
        title: { type: "string", description: "Assignment title." },
        description: { type: "string", description: "Instructions for students." },
        due_date: { type: "string", description: "Due date ISO string or YYYY-MM-DD." },
        max_marks: { type: "number", description: "Maximum marks (default 100)." },
      },
      required: ["title", "due_date"],
    },
  },
  {
    name: "log_visitor_or_incident",
    description:
      "Log a campus visitor check-in OR report a campus incident.",
    isWrite: true,
    allowedRoles: ["admin", "teacher", "receptionist"],
    parameters: {
      type: "object",
      properties: {
        entry_type: { type: "string", enum: ["visitor", "incident"] },
        name_or_title: { type: "string", description: "Visitor name or incident title." },
        details: { type: "string", description: "Purpose of visit or incident description." },
        phone_or_severity: {
          type: "string",
          description: "Visitor phone number OR incident severity (low, medium, high, critical).",
        },
      },
      required: ["entry_type", "name_or_title", "details"],
    },
  },
];

function hasRoleAccess(ctx: ApiUserContext, allowedRoles: string[]): boolean {
  if (ctx.isSuperAdmin || allowedRoles.length === 0) return true;
  const userRoles = new Set<string>([ctx.role, ...(ctx.roles || [])].map((r) => r.toLowerCase()));
  return allowedRoles.some((r) => userRoles.has(r.toLowerCase()));
}

export function getAuthorizedToolsForUser(ctx: ApiUserContext): WorkspaceToolDef[] {
  return WORKSPACE_TOOLS.filter((t) => hasRoleAccess(ctx, t.allowedRoles));
}

async function writeAuditLog(
  supabase: any,
  ctx: ApiUserContext,
  action: string,
  resource: string,
  details: Record<string, any>
) {
  if (!ctx.schoolId) return;
  try {
    await supabase.from("audit_logs").insert({
      school_id: ctx.schoolId,
      user_id: ctx.dbUserId,
      actor_email: ctx.user.email || null,
      action,
      resource,
      details: { ...details, source: "orbai_workspace" },
      status: "success",
    });
  } catch {
    // Non-fatal audit fallback
  }
}

export async function executeWorkspaceTool(
  toolName: string,
  args: Record<string, any>,
  ctx: ApiUserContext,
  options: { autopilot?: boolean; confirmed?: boolean } = {}
): Promise<{ output: any; actionRecord?: ExecutedAction }> {
  const toolDef = WORKSPACE_TOOLS.find((t) => t.name === toolName);
  if (!toolDef) {
    return { output: { error: `Unknown tool: ${toolName}` } };
  }
  if (!hasRoleAccess(ctx, toolDef.allowedRoles)) {
    return {
      output: {
        error: `Access denied: Your role (${ctx.role}) cannot run ${toolName}.`,
      },
    };
  }
  if (!ctx.schoolId) {
    return { output: { error: "No active school context found for this account." } };
  }

  const isWrite = WRITE_TOOLS.has(toolName);
  if (isWrite && !options.autopilot && !options.confirmed) {
    const previewSummary = buildPreviewSummary(toolName, args);
    return {
      output: {
        status: "pending_confirmation",
        message: `Action "${toolName}" is staged for user confirmation: ${previewSummary}`,
      },
      actionRecord: {
        id: crypto.randomUUID(),
        tool: toolName,
        status: "pending_confirmation",
        summary: previewSummary,
        args,
        timestamp: new Date().toISOString(),
      },
    };
  }

  const supabase = await createSupabaseServerClient();
  const schoolId = ctx.schoolId;
  const nowIso = new Date().toISOString();

  try {
    switch (toolName) {
      case "get_campus_overview": {
        const targetDate = typeof args.date === "string" && args.date ? args.date : nowIso.slice(0, 10);
        const [
          { count: studentCount },
          { data: attendanceRows },
          { data: invoiceRows },
          { data: noticeRows },
          { data: incidentRows },
          { data: visitorRows },
        ] = await Promise.all([
          supabase.from("students").select("id", { count: "exact", head: true }).eq("school_id", schoolId).eq("is_active", true),
          supabase.from("attendance").select("status").eq("school_id", schoolId).eq("session_date", targetDate),
          supabase.from("invoices").select("status, total_amount").eq("school_id", schoolId),
          supabase.from("notices").select("id, title, priority, created_at").eq("school_id", schoolId).order("created_at", { ascending: false }).limit(5),
          supabase.from("incidents").select("id, title, severity, status").eq("school_id", schoolId).neq("status", "resolved").limit(10),
          supabase.from("visitors").select("id, name, purpose, status").eq("school_id", schoolId).order("created_at", { ascending: false }).limit(5),
        ]);

        const attBreakdown = (attendanceRows || []).reduce(
          (acc: Record<string, number>, r: any) => {
            acc[r.status] = (acc[r.status] || 0) + 1;
            return acc;
          },
          {}
        );

        const unpaidInvoices = (invoiceRows || []).filter((i: any) => ["unpaid", "overdue", "partial"].includes(i.status));
        const pendingFeeTotal = unpaidInvoices.reduce((sum: number, i: any) => sum + Number(i.total_amount || 0), 0);

        return {
          output: {
            date: targetDate,
            active_students: studentCount ?? 0,
            attendance_today: attBreakdown,
            unpaid_or_overdue_invoices: unpaidInvoices.length,
            pending_fee_amount: pendingFeeTotal,
            recent_notices: noticeRows || [],
            open_incidents: incidentRows || [],
            recent_visitors: visitorRows || [],
          },
        };
      }

      case "search_students": {
        const limit = Math.min(Number(args.limit) || 15, 50);
        let q = supabase
          .from("students")
          .select("id, full_name, admission_no, roll_no, status, sections(name, classes(name))")
          .eq("school_id", schoolId)
          .eq("is_active", true)
          .limit(limit);

        if (args.query && String(args.query).trim()) {
          const term = String(args.query).trim();
          q = q.or(`full_name.ilike.%${term}%,admission_no.ilike.%${term}%`);
        }
        const { data, error } = await q;
        if (error) return { output: { error: error.message } };
        return { output: { students: data || [] } };
      }

      case "list_users_for_messaging": {
        let q = supabase
          .from("users")
          .select("id, full_name, email, role")
          .eq("school_id", schoolId)
          .limit(25);

        if (args.role) {
          q = q.eq("role", String(args.role).toLowerCase());
        }
        if (args.query && String(args.query).trim()) {
          const term = String(args.query).trim();
          q = q.or(`full_name.ilike.%${term}%,email.ilike.%${term}%`);
        }
        const { data, error } = await q;
        if (error) return { output: { error: error.message } };
        return { output: { users: data || [] } };
      }

      case "send_message": {
        const recipientId = String(args.recipient_id);
        const bodyText = String(args.body || "").trim();
        const subject = args.subject ? String(args.subject).trim() : "Message via OrbAI";
        const channel = ["direct", "parent_inquiry", "student_doubt", "staff_circular"].includes(args.channel)
          ? args.channel
          : "direct";

        const { data: msg, error } = await supabase
          .from("messages")
          .insert({
            school_id: schoolId,
            channel,
            sender_id: ctx.dbUserId,
            recipient_id: recipientId,
            subject,
            body: bodyText,
          })
          .select()
          .single();

        if (error) return { output: { error: error.message } };

        await supabase.from("notifications").insert({
          school_id: schoolId,
          user_id: recipientId,
          event_type: "NEW_MESSAGE",
          title: subject,
          body: bodyText.slice(0, 160),
          urgency: "normal",
          channel: "in_app",
          reference_type: "message",
          reference_id: msg.id,
        });

        await writeAuditLog(supabase, ctx, "mcp.send_message", "messages", {
          message_id: msg.id,
          recipient_id: recipientId,
        });

        return {
          output: { success: true, message_id: msg.id, recipient_id: recipientId },
          actionRecord: {
            id: msg.id,
            tool: toolName,
            status: "executed",
            summary: `Sent ${channel} message to ${args.recipient_name || recipientId}: "${subject}"`,
            data: msg,
            link: "/chat",
            linkLabel: "Open Messages",
            timestamp: nowIso,
          },
        };
      }

      case "publish_notice": {
        const title = String(args.title || "").trim();
        const content = String(args.content || "").trim();
        const category = args.category || "general";
        const priority = args.priority || "normal";
        const target = args.target_audience || "all";

        const { data: notice, error } = await supabase
          .from("notices")
          .insert({
            school_id: schoolId,
            title,
            content,
            category,
            priority,
            target_roles: target === "all" ? ["all"] : [target],
            published_by: ctx.dbUserId,
            published_at: nowIso,
          })
          .select()
          .single();

        if (error) return { output: { error: error.message } };

        await writeAuditLog(supabase, ctx, "mcp.publish_notice", "notices", {
          notice_id: notice.id,
          title,
          target,
        });

        return {
          output: { success: true, notice_id: notice.id, title, priority, target },
          actionRecord: {
            id: notice.id,
            tool: toolName,
            status: "executed",
            summary: `Published ${priority} ${category} notice "${title}" to ${target}`,
            data: notice,
            link: "/notices",
            linkLabel: "View Notice Board",
            timestamp: nowIso,
          },
        };
      }

      case "get_fee_status": {
        const limit = Math.min(Number(args.limit) || 20, 50);
        let q = supabase
          .from("invoices")
          .select("id, invoice_no, total_amount, due_date, status, student_id, students(full_name, admission_no)")
          .eq("school_id", schoolId)
          .order("due_date", { ascending: true })
          .limit(limit);

        if (args.status && args.status !== "all") {
          q = q.eq("status", args.status);
        } else if (!args.status) {
          q = q.in("status", ["unpaid", "overdue", "partial"]);
        }

        const { data, error } = await q;
        if (error) return { output: { error: error.message } };

        let rows = data || [];
        if (args.student_query) {
          const sq = String(args.student_query).toLowerCase();
          rows = rows.filter(
            (r: any) =>
              r.students?.full_name?.toLowerCase().includes(sq) ||
              r.students?.admission_no?.toLowerCase().includes(sq)
          );
        }

        return { output: { invoices: rows, count: rows.length } };
      }

      case "send_fee_reminder": {
        const invoiceId = String(args.invoice_id);
        const { data: inv, error: invErr } = await supabase
          .from("invoices")
          .select("id, invoice_no, total_amount, due_date, student_id, students(full_name, student_parents(parent_id))")
          .eq("id", invoiceId)
          .eq("school_id", schoolId)
          .single();

        if (invErr || !inv) return { output: { error: "Invoice not found in this school" } };

        const parentLinks = (inv as any).students?.student_parents || [];
        const targetUserIds: string[] = parentLinks.map((p: any) => p.parent_id).filter(Boolean);
        const studentName = (inv as any).students?.full_name || args.student_name || "Student";
        const msgBody =
          args.custom_note ||
          `Fee Reminder: Invoice ${inv.invoice_no} for ${studentName} (₹${inv.total_amount}) is due${inv.due_date ? ` on ${inv.due_date}` : ""}. Please complete payment at your earliest convenience.`;

        if (targetUserIds.length > 0) {
          await supabase.from("notifications").insert(
            targetUserIds.map((uid) => ({
              school_id: schoolId,
              user_id: uid,
              event_type: "FEE_REMINDER",
              title: `Fee Reminder: ${inv.invoice_no}`,
              body: msgBody,
              urgency: "high",
              channel: "in_app",
              reference_type: "invoice",
              reference_id: inv.id,
            }))
          );
        }

        await writeAuditLog(supabase, ctx, "mcp.send_fee_reminder", "invoices", {
          invoice_id: inv.id,
          notified_parents: targetUserIds.length,
        });

        return {
          output: {
            success: true,
            invoice_no: inv.invoice_no,
            notified_parents: targetUserIds.length,
            message_preview: msgBody,
          },
          actionRecord: {
            id: inv.id,
            tool: toolName,
            status: "executed",
            summary: `Sent fee reminder for ${inv.invoice_no} (${studentName}, ₹${inv.total_amount}) to ${targetUserIds.length} linked parent(s)`,
            link: "/accounting",
            linkLabel: "Open Accounting",
            timestamp: nowIso,
          },
        };
      }

      case "record_fee_payment": {
        const invoiceId = String(args.invoice_id);
        const amount = Number(args.amount);
        const method = args.method || "upi";

        const { data: inv } = await supabase
          .from("invoices")
          .select("id, invoice_no, total_amount, status")
          .eq("id", invoiceId)
          .eq("school_id", schoolId)
          .single();

        if (!inv) return { output: { error: "Invoice not found" } };

        const { data: payment, error: pErr } = await supabase
          .from("payments")
          .insert({
            school_id: schoolId,
            invoice_id: invoiceId,
            amount,
            method,
            utr: args.utr || null,
            status: "verified",
            verified_at: nowIso,
            verification_meta: { recorded_via: "orbai_workspace", recorded_by: ctx.dbUserId },
          })
          .select()
          .single();

        if (pErr) return { output: { error: pErr.message } };

        const newStatus = amount >= Number(inv.total_amount) ? "paid" : "partial";
        await supabase.from("invoices").update({ status: newStatus }).eq("id", invoiceId);

        await writeAuditLog(supabase, ctx, "mcp.record_fee_payment", "payments", {
          payment_id: payment.id,
          invoice_id: invoiceId,
          amount,
          method,
        });

        return {
          output: { success: true, payment_id: payment.id, invoice_no: inv.invoice_no, new_status: newStatus },
          actionRecord: {
            id: payment.id,
            tool: toolName,
            status: "executed",
            summary: `Recorded ₹${amount} (${method.toUpperCase()}) for ${inv.invoice_no} — marked ${newStatus}`,
            link: "/accounting",
            linkLabel: "View Ledger",
            timestamp: nowIso,
          },
        };
      }

      case "get_attendance_report": {
        const date = args.date || nowIso.slice(0, 10);
        let q = supabase
          .from("attendance")
          .select("student_id, status, session_date, notes, students(full_name, admission_no)")
          .eq("school_id", schoolId)
          .eq("session_date", date);

        if (args.student_id) q = q.eq("student_id", args.student_id);
        const { data, error } = await q.limit(100);
        if (error) return { output: { error: error.message } };
        return { output: { date, count: (data || []).length, records: data || [] } };
      }

      case "mark_attendance": {
        const date = args.date || nowIso.slice(0, 10);
        const records = Array.isArray(args.records) ? args.records : [];
        if (records.length === 0) return { output: { error: "No attendance records provided" } };

        const rows = records.map((r: any) => ({
          school_id: schoolId,
          student_id: r.student_id,
          marked_by: ctx.dbUserId,
          status: r.status,
          session_date: date,
          notes: r.notes || null,
        }));

        const { data, error } = await supabase
          .from("attendance")
          .upsert(rows, { onConflict: "student_id,session_date" })
          .select();

        if (error) return { output: { error: error.message } };

        await writeAuditLog(supabase, ctx, "mcp.mark_attendance", "attendance", {
          date,
          count: rows.length,
        });

        return {
          output: { success: true, date, updated_count: data?.length ?? rows.length },
          actionRecord: {
            id: `${date}-${rows.length}`,
            tool: toolName,
            status: "executed",
            summary: `Marked attendance for ${rows.length} student(s) on ${date}`,
            link: "/attendance",
            linkLabel: "Open Attendance",
            timestamp: nowIso,
          },
        };
      }

      case "create_assignment": {
        const { data, error } = await supabase
          .from("assignments")
          .insert({
            school_id: schoolId,
            teacher_id: ctx.dbUserId,
            title: String(args.title),
            description: args.description || "",
            due_date: args.due_date,
            max_marks: Number(args.max_marks) || 100,
          })
          .select()
          .single();

        if (error) return { output: { error: error.message } };

        await writeAuditLog(supabase, ctx, "mcp.create_assignment", "assignments", {
          assignment_id: data.id,
          title: data.title,
        });

        return {
          output: { success: true, assignment: data },
          actionRecord: {
            id: data.id,
            tool: toolName,
            status: "executed",
            summary: `Created assignment "${data.title}" due ${args.due_date}`,
            link: "/academics",
            linkLabel: "View Academics",
            timestamp: nowIso,
          },
        };
      }

      case "log_visitor_or_incident": {
        if (args.entry_type === "visitor") {
          const { data, error } = await supabase
            .from("visitors")
            .insert({
              school_id: schoolId,
              name: String(args.name_or_title),
              purpose: String(args.details),
              phone: args.phone_or_severity || null,
              status: "checked_in",
              host_user_id: ctx.dbUserId,
            })
            .select()
            .single();

          if (error) return { output: { error: error.message } };
          return {
            output: { success: true, visitor: data },
            actionRecord: {
              id: data.id,
              tool: toolName,
              status: "executed",
              summary: `Checked in visitor ${data.name} (${args.details})`,
              link: "/reception",
              linkLabel: "Open Reception",
              timestamp: nowIso,
            },
          };
        } else {
          const { data, error } = await supabase
            .from("incidents")
            .insert({
              school_id: schoolId,
              reported_by: ctx.dbUserId,
              title: String(args.name_or_title),
              description: String(args.details),
              severity: ["low", "medium", "high", "critical"].includes(args.phone_or_severity)
                ? args.phone_or_severity
                : "medium",
              status: "open",
            })
            .select()
            .single();

          if (error) return { output: { error: error.message } };
          return {
            output: { success: true, incident: data },
            actionRecord: {
              id: data.id,
              tool: toolName,
              status: "executed",
              summary: `Logged incident "${data.title}" (${data.severity})`,
              link: "/incidents",
              linkLabel: "View Incidents",
              timestamp: nowIso,
            },
          };
        }
      }

      default:
        return { output: { error: `Tool ${toolName} not implemented` } };
    }
  } catch (err: any) {
    return { output: { error: err?.message || "Tool execution failed" } };
  }
}

function buildPreviewSummary(toolName: string, args: Record<string, any>): string {
  switch (toolName) {
    case "send_message":
      return `Send ${args.channel || "direct"} message to ${args.recipient_name || args.recipient_id}: "${args.subject || "Message"}"`;
    case "publish_notice":
      return `Publish ${args.priority || "normal"} notice "${args.title}" to ${args.target_audience || "all"}`;
    case "send_fee_reminder":
      return `Send fee reminder for invoice ${args.invoice_no || args.invoice_id} (${args.student_name || "student"})`;
    case "record_fee_payment":
      return `Record ₹${args.amount} (${args.method}) payment for invoice ${args.invoice_id}`;
    case "mark_attendance":
      return `Mark attendance for ${Array.isArray(args.records) ? args.records.length : 0} student(s) on ${args.date || "today"}`;
    case "create_assignment":
      return `Create assignment "${args.title}" (due ${args.due_date})`;
    case "log_visitor_or_incident":
      return `Log ${args.entry_type}: "${args.name_or_title}"`;
    default:
      return `Execute ${toolName}`;
  }
}
