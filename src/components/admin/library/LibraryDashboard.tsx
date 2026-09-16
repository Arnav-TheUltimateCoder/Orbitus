"use client";

import React, { useState, useEffect } from "react";
import { 
  Book, Search, Filter, BookOpen, Clock, 
  ArrowLeft, CheckCircle2, AlertTriangle, 
  BookUp, User, UserCheck, Check
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCampusStore } from "@/context/CampusContext";

interface LibraryBook {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  total_copies: number;
  available_copies: number;
  cover_url?: string;
}

interface IssueTransaction {
  id: string;
  bookTitle: string;
  studentName: string;
  issueDate: string;
  dueDate: string;
  status: "issued" | "returned" | "overdue";
}

const DEMO_BOOKS: LibraryBook[] = [
  { id: "b1", title: "The Great Gatsby", author: "F. Scott Fitzgerald", isbn: "978-0743273565", category: "Fiction", total_copies: 5, available_copies: 2 },
  { id: "b2", title: "Introduction to Algorithms", author: "Thomas H. Cormen", isbn: "978-0262033848", category: "Computer Science", total_copies: 3, available_copies: 0 },
  { id: "b3", title: "To Kill a Mockingbird", author: "Harper Lee", isbn: "978-0060935467", category: "Fiction", total_copies: 4, available_copies: 4 },
  { id: "b4", title: "A Brief History of Time", author: "Stephen Hawking", isbn: "978-0553380163", category: "Science", total_copies: 2, available_copies: 1 },
];

const DEMO_TRANSACTIONS: IssueTransaction[] = [
  { id: "t1", bookTitle: "Introduction to Algorithms", studentName: "Aarav Sharma", issueDate: "2026-09-01", dueDate: "2026-09-15", status: "overdue" },
  { id: "t2", bookTitle: "The Great Gatsby", studentName: "Ananya Iyer", issueDate: "2026-09-10", dueDate: "2026-09-24", status: "issued" },
  { id: "t3", bookTitle: "A Brief History of Time", studentName: "Meera Patel", issueDate: "2026-08-20", dueDate: "2026-09-03", status: "returned" },
];

export default function LibraryDashboard() {
  const router = useRouter();
  const { setRole } = useCampusStore();
  const [activeTab, setActiveTab] = useState<"catalog" | "issue_return">("catalog");
  
  const [books, setBooks] = useState<LibraryBook[]>([]);
  const [transactions, setTransactions] = useState<IssueTransaction[]>(DEMO_TRANSACTIONS);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function fetchBooks() {
      setLoading(true);
      try {
        const res = await fetch("/api/v1/library/books");
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        setBooks(data);
      } catch (err) {
        console.warn("Failed to fetch from FastAPI, using demo data", err);
        setBooks(DEMO_BOOKS);
      } finally {
        setLoading(false);
      }
    }
    fetchBooks();
  }, []);

  const filteredBooks = books.filter(b => 
    b.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    b.author.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <button onClick={() => setRole("admin")} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 mb-3">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Command Center
          </button>
          <h1 className="text-3xl font-black tracking-tight text-slate-950">Library Management</h1>
          <p className="mt-1 text-sm text-slate-500">Manage book catalog, issues, and returns</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-slate-100 rounded-xl w-fit">
        <button
          onClick={() => setActiveTab("catalog")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === "catalog"
              ? "bg-white text-emerald-700 shadow-sm ring-1 ring-slate-200/50"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
          }`}
        >
          <Book className="w-4 h-4" />
          Book Catalog
        </button>
        <button
          onClick={() => setActiveTab("issue_return")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === "issue_return"
              ? "bg-white text-emerald-700 shadow-sm ring-1 ring-slate-200/50"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
          }`}
        >
          <BookUp className="w-4 h-4" />
          Issue/Return Book
        </button>
      </div>

      {activeTab === "catalog" && (
        <div className="space-y-6">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search by book title or author..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
              />
            </div>
            <button className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold flex items-center gap-2 hover:bg-slate-50">
              <Filter className="w-4 h-4" /> Filter
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredBooks.map((book) => (
                <div key={book.id} className="group p-5 rounded-2xl bg-white border border-slate-200/60 shadow-sm hover:shadow-md transition-all flex flex-col h-full">
                  <div className="w-full aspect-[3/4] bg-slate-100 rounded-xl mb-4 flex items-center justify-center border border-slate-200/50 overflow-hidden shrink-0">
                    {book.cover_url ? (
                      <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
                    ) : (
                      <BookOpen className="w-12 h-12 text-slate-300" />
                    )}
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 line-clamp-1">{book.title}</h3>
                      <p className="text-sm text-slate-500 mb-3 line-clamp-1">{book.author}</p>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500">{book.category}</span>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        book.available_copies > 0 ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                      }`}>
                        {book.available_copies} / {book.total_copies} available
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "issue_return" && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <div className="p-6 rounded-2xl bg-white border border-slate-200/60 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <BookUp className="w-5 h-5 text-emerald-600" />
                Issue a Book
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1 block">Student ID / Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input type="text" placeholder="Search student..." className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-sm" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1 block">Book ISBN / Title</label>
                  <div className="relative">
                    <Book className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input type="text" placeholder="Search book..." className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-sm" />
                  </div>
                </div>
                <button className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-all">
                  Issue Book
                </button>
              </div>
            </div>
            
            <div className="p-6 rounded-2xl bg-white border border-slate-200/60 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Return a Book
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1 block">Book ID / ISBN</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input type="text" placeholder="Scan or enter ID..." className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-sm" />
                  </div>
                </div>
                <button className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold transition-all">
                  Process Return
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-bold text-slate-900">Recent Transactions</h3>
            <div className="rounded-2xl bg-white border border-slate-200/60 shadow-sm overflow-hidden overflow-x-auto">
              <table className="w-full text-left text-sm min-w-[600px]">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-slate-600">Book</th>
                    <th className="px-4 py-3 font-semibold text-slate-600">Student</th>
                    <th className="px-4 py-3 font-semibold text-slate-600">Issue Date</th>
                    <th className="px-4 py-3 font-semibold text-slate-600">Due Date</th>
                    <th className="px-4 py-3 font-semibold text-slate-600">Status</th>
                    <th className="px-4 py-3 font-semibold text-slate-600 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-4 py-3 font-medium text-slate-900">{tx.bookTitle}</td>
                      <td className="px-4 py-3 text-slate-600">{tx.studentName}</td>
                      <td className="px-4 py-3 text-slate-600">{new Date(tx.issueDate).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-slate-600">{new Date(tx.dueDate).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        {tx.status === "issued" && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700">
                            <Clock className="w-3 h-3" /> Issued
                          </span>
                        )}
                        {tx.status === "returned" && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                            <Check className="w-3 h-3" /> Returned
                          </span>
                        )}
                        {tx.status === "overdue" && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700">
                            <AlertTriangle className="w-3 h-3" /> Overdue
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {tx.status !== "returned" && (
                          <button className="text-emerald-600 hover:text-emerald-700 font-bold text-xs">
                            Return
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
