
from fastapi import APIRouter, Depends, HTTPException
from backend.core.security import verify_token
from backend.core.config import get_supabase
from backend.models.schemas import BookCreate, BookIssueCreate

router = APIRouter()

@router.get("/books")
async def list_books(user: dict = Depends(verify_token)):
    sb = get_supabase()
    school_id = user.get("school_id")
    res = sb.table("books").select("*").eq("school_id", school_id).eq("is_deleted", False).execute()
    return res.data

@router.post("/books")
async def add_book(book: BookCreate, user: dict = Depends(verify_token)):
    sb = get_supabase()
    payload = book.dict()
    payload["school_id"] = user.get("school_id")
    res = sb.table("books").insert(payload).execute()
    return res.data

@router.post("/issues")
async def issue_book(issue: BookIssueCreate, user: dict = Depends(verify_token)):
    sb = get_supabase()
    payload = issue.dict()
    payload["school_id"] = user.get("school_id")
    payload["created_by"] = user.get("user_id")
    res = sb.table("book_issues").insert(payload).execute()
    return res.data

