from fastapi import APIRouter, Depends, Response, HTTPException
from backend.core.security import require_tenant_context
from backend.core.config import get_supabase
from backend.services.pdf_engine import generate_invoice_pdf, generate_report_card_pdf
from datetime import datetime

router = APIRouter()

@router.get("/print/invoice/{invoice_id}")
def print_invoice(invoice_id: str, context=Depends(require_tenant_context("admin","accountant","parent","student"))):
    try:
        invoice = (
            get_supabase()
            .table("invoices")
            .select("id, invoice_no, total_amount, students(full_name)")
            .eq("id", invoice_id)
            .eq("school_id", context.school_id)
            .limit(1)
            .execute()
        )
        if not invoice.data:
            raise HTTPException(status_code=404, detail="Invoice not found")
        row = invoice.data[0]
        db_student_name = (row.get("students") or {}).get("full_name") or "Student"
        db_amount = row.get("total_amount") or 0
        date_str = datetime.now().strftime("%Y-%m-%d")
        pdf_bytes = generate_invoice_pdf(
            student_name=db_student_name,
            amount=db_amount,
            invoice_id=row.get("invoice_no") or invoice_id,
            date=date_str
        )
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"inline; filename=invoice_{invoice_id}.pdf"
            }
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/print/report-card/{student_id}")
def print_report_card(student_id: str, student_name: str = "Student", academic_year_id: str = None, context=Depends(require_tenant_context("admin","teacher","parent","student"))):
    try:
        student = get_supabase().table("students").select("id").eq("id", student_id).eq("school_id", context.school_id).limit(1).execute()
        if not student.data:
            raise HTTPException(status_code=404, detail="Student not found")
        if not academic_year_id:
            year = get_supabase().table("academic_years").select("id").eq("school_id", context.school_id).eq("is_current", True).limit(1).execute()
            academic_year_id = year.data[0]["id"] if year.data else None
        summary = get_supabase().rpc(
            "get_student_academic_summary",
            {
                "p_student_id": student_id,
                "p_academic_year_id": academic_year_id,
            },
        ).execute()
        # Dummy grades for demo purposes
        grades = {
            "Mathematics": "A",
            "Science": "A-",
            "English Literature": "B+",
            "History": "A",
            "Computer Science": "O"
        }
        pdf_bytes = generate_report_card_pdf(
            student_name=student_name,
            grades=grades
        )
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"inline; filename=report_card_{student_id}.pdf"
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

