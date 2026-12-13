from fastapi import APIRouter, Header, HTTPException
from backend.core.config import get_supabase, logger
from backend.models.schemas import WebhookPayload
import os
import hmac

router = APIRouter()

@router.post("/webhooks/npci")
def npci_webhook(payload: WebhookPayload, x_npci_secret: str = Header(None, alias="X-NPCI-Webhook-Secret")):
    configured_secret = os.environ.get("NPCI_WEBHOOK_SECRET")
    if not configured_secret or not x_npci_secret or not hmac.compare_digest(x_npci_secret, configured_secret):
        raise HTTPException(status_code=401, detail="Unauthorized webhook")
    try:
        supabase = get_supabase()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
    try:
        invoice = supabase.table("invoices").select("*").eq("id", payload.invoice_id).single().execute()
        
        if not invoice.data:
            raise HTTPException(status_code=404, detail="Invoice not found")
        
        if invoice.data["total_amount"] != payload.amount:
            logger.warning(f"Payment amount mismatch: expected={invoice.data['total_amount']}, received={payload.amount}")
            raise HTTPException(status_code=400, detail="Amount mismatch")
        
        supabase.table("payments").update({
            "status": "verified",
            "utr": payload.utr,
            "provider_ref": payload.provider_ref,
            "verified_at": "now()",
        }).eq("invoice_id", payload.invoice_id).eq("status", "pending").execute()
        
        supabase.table("invoices").update({
            "status": "paid",
        }).eq("id", payload.invoice_id).execute()
        
        logger.info(f"Payment verified: invoice={payload.invoice_id}, utr={payload.utr}")
        return {"success": True, "status": "verified", "utr": payload.utr}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Webhook processing failed: {e}")
        raise HTTPException(status_code=500, detail="Payment verification failed")

