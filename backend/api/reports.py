from fastapi import APIRouter, Response, HTTPException
from backend.services.pdf_engine import generate_invoice_pdf, generate_report_card_pdf
from datetime import datetime

router = APIRouter()

@router.get("/print/invoice/{invoice_id}")
def print_invoice(invoice_id: str, student_name: str = "Student", amount: int = 15000):
    try:
        date_str = datetime.now().strftime("%Y-%m-%d")
        pdf_bytes = generate_invoice_pdf(
            student_name=student_name,
            amount=amount,
            invoice_id=invoice_id,
            date=date_str
        )
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"inline; filename=invoice_{invoice_id}.pdf"
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/print/report-card/{student_id}")
def print_report_card(student_id: str, student_name: str = "Student"):
    try:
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

