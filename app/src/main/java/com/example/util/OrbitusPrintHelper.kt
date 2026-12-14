package com.example.util

import android.content.Context
import android.content.Intent
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.pdf.PdfDocument
import android.os.Bundle
import android.os.CancellationSignal
import android.os.ParcelFileDescriptor
import android.print.PageRange
import android.print.PrintAttributes
import android.print.PrintDocumentAdapter
import android.print.PrintDocumentInfo
import android.print.PrintManager
import java.io.FileOutputStream

object OrbitusPrintHelper {

    fun printDocument(
        context: Context,
        jobName: String,
        title: String,
        schoolName: String,
        lines: List<Pair<String, String>>
    ) {
        val printManager = context.getSystemService(Context.PRINT_SERVICE) as? PrintManager ?: return
        val adapter = object : PrintDocumentAdapter() {
            override fun onLayout(
                oldAttributes: PrintAttributes?,
                newAttributes: PrintAttributes,
                cancellationSignal: CancellationSignal?,
                callback: LayoutResultCallback,
                extras: Bundle?
            ) {
                if (cancellationSignal?.isCanceled == true) {
                    callback.onLayoutCancelled()
                    return
                }
                val info = PrintDocumentInfo.Builder("$jobName.pdf")
                    .setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT)
                    .setPageCount(1)
                    .build()
                callback.onLayoutFinished(info, true)
            }

            override fun onWrite(
                pages: Array<out PageRange>?,
                destination: ParcelFileDescriptor,
                cancellationSignal: CancellationSignal?,
                callback: WriteResultCallback
            ) {
                val pdf = PdfDocument()
                val pageInfo = PdfDocument.PageInfo.Builder(595, 842, 1).create()
                val page = pdf.startPage(pageInfo)
                val canvas: Canvas = page.canvas

                val headerBg = Paint().apply { color = Color.parseColor("#0F172A") }
                canvas.drawRect(0f, 0f, 595f, 110f, headerBg)

                val schoolPaint = Paint().apply {
                    color = Color.WHITE
                    textSize = 20f
                    isFakeBoldText = true
                }
                val titlePaint = Paint().apply {
                    color = Color.parseColor("#C7D2FE")
                    textSize = 14f
                }
                canvas.drawText(schoolName.ifBlank { "Orbitus Campus" }, 40f, 52f, schoolPaint)
                canvas.drawText(title, 40f, 82f, titlePaint)

                val labelPaint = Paint().apply {
                    color = Color.parseColor("#64748B")
                    textSize = 12f
                }
                val valuePaint = Paint().apply {
                    color = Color.parseColor("#0F172A")
                    textSize = 14f
                    isFakeBoldText = true
                }
                val dividerPaint = Paint().apply {
                    color = Color.parseColor("#E2E8F0")
                    strokeWidth = 1f
                }

                var y = 156f
                lines.forEach { (label, value) ->
                    canvas.drawText(label, 40f, y, labelPaint)
                    canvas.drawText(value, 220f, y, valuePaint)
                    canvas.drawLine(40f, y + 12f, 555f, y + 12f, dividerPaint)
                    y += 34f
                }

                pdf.finishPage(page)
                try {
                    FileOutputStream(destination.fileDescriptor).use { out ->
                        pdf.writeTo(out)
                    }
                    callback.onWriteFinished(arrayOf(PageRange.ALL_PAGES))
                } catch (e: Exception) {
                    callback.onWriteFailed(e.message)
                } finally {
                    pdf.close()
                }
            }
        }
        printManager.print(jobName, adapter, PrintAttributes.Builder().build())
    }

    fun sharePlainText(context: Context, subject: String, body: String) {
        val intent = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_SUBJECT, subject)
            putExtra(Intent.EXTRA_TEXT, body)
        }
        context.startActivity(Intent.createChooser(intent, subject))
    }
}
