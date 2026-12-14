package com.example.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountBalance
import androidx.compose.material.icons.filled.AccountBalanceWallet
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.ReceiptLong
import androidx.compose.material.icons.filled.TrendingDown
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import com.example.data.model.AccountingOverview
import com.example.data.model.InvoiceRecord
import com.example.ui.components.EmptyStateCard
import com.example.ui.components.KpiMetricCard
import com.example.ui.components.OrbitusCard
import com.example.ui.components.SectionHeader
import com.example.ui.components.SkeletonList
import com.example.ui.components.StatusPill
import com.example.ui.components.StatusTone
import com.example.ui.components.formatCurrency
import com.example.ui.theme.OrbitusThemeExtras

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AccountantHomeScreen(
    overview: AccountingOverview,
    isLoading: Boolean,
    onRefresh: () -> Unit,
    onOpenInvoices: () -> Unit,
    onOpenExpenses: () -> Unit
) {
    val semantic = OrbitusThemeExtras.semantic
    PullToRefreshBox(
        isRefreshing = isLoading,
        onRefresh = onRefresh,
        modifier = Modifier.fillMaxSize()
    ) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .testTag("accountant_home_list"),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                SectionHeader(
                    title = "Fees & Expenses",
                    subtitle = "Summary of collections and school expenses"
                )
            }

            if (isLoading && overview.invoices.isEmpty() && overview.totalCollected == 0.0) {
                item { SkeletonList(count = 3, cardHeight = 104.dp) }
            } else {
                item {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        KpiMetricCard(
                            title = "Total Collected",
                            value = formatCurrency(overview.totalCollected, overview.currencySymbol),
                            subtitle = "${overview.invoices.count { it.status.equals("paid", true) }} paid invoices",
                            icon = Icons.Default.AccountBalanceWallet,
                            accentColor = semantic.success,
                            containerColor = semantic.successContainer,
                            modifier = Modifier.weight(1f)
                        )
                        KpiMetricCard(
                            title = "Pending Dues",
                            value = formatCurrency(overview.pendingDues, overview.currencySymbol),
                            subtitle = "${overview.invoices.count { !it.status.equals("paid", true) }} unpaid",
                            icon = Icons.Default.ReceiptLong,
                            accentColor = semantic.warning,
                            containerColor = semantic.warningContainer,
                            modifier = Modifier.weight(1f)
                        )
                    }
                }
                item {
                    KpiMetricCard(
                        title = "Total School Expenses",
                        value = formatCurrency(overview.totalExpenses, overview.currencySymbol),
                        subtitle = "${overview.expenses.size} expense vouchers logged",
                        icon = Icons.Default.TrendingDown,
                        accentColor = semantic.danger,
                        containerColor = semantic.dangerContainer,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }

            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Button(
                        onClick = onOpenInvoices,
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                    ) {
                        Text("Fee Ledger")
                    }
                    OutlinedButton(
                        onClick = onOpenExpenses,
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                    ) {
                        Text("Expenses")
                    }
                }
                Spacer(modifier = Modifier.height(72.dp))
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AccountantInvoicesScreen(
    overview: AccountingOverview,
    isLoading: Boolean,
    onRefresh: () -> Unit,
    onReconcileInvoice: (InvoiceRecord, paymentMode: String) -> Unit
) {
    var statusFilter by remember { mutableStateOf("All") }
    var selectedMode by remember { mutableStateOf("UPI") }
    val modes = listOf("UPI", "Cash", "Bank Transfer")

    val filtered = remember(overview.invoices, statusFilter) {
        overview.invoices.filter { inv ->
            when (statusFilter) {
                "Pending" -> !inv.status.equals("paid", true)
                "Paid" -> inv.status.equals("paid", true)
                else -> true
            }
        }
    }

    PullToRefreshBox(
        isRefreshing = isLoading,
        onRefresh = onRefresh,
        modifier = Modifier.fillMaxSize()
    ) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .testTag("accountant_invoices_list"),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                SectionHeader(
                    title = "Fee Payments",
                    subtitle = "Choose a payment method before marking paid"
                )
            }
            item {
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(listOf("All", "Pending", "Paid")) { f ->
                        FilterChip(
                            selected = statusFilter == f,
                            onClick = { statusFilter = f },
                            label = { Text(f) }
                        )
                    }
                }
            }
            item {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text("Mode:", style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    modes.forEach { mode ->
                        FilterChip(
                            selected = selectedMode == mode,
                            onClick = { selectedMode = mode },
                            label = { Text(mode) }
                        )
                    }
                }
            }

            if (isLoading && overview.invoices.isEmpty()) {
                item { SkeletonList(count = 4, cardHeight = 104.dp) }
            } else if (filtered.isEmpty()) {
                item {
                    EmptyStateCard(
                        icon = Icons.Default.ReceiptLong,
                        title = "No Matching Payments",
                        subtitle = "Pull down to refresh, or open the web portal for full reports.",
                        actionLabel = "Refresh",
                        onAction = onRefresh
                    )
                }
            } else {
                items(filtered, key = { it.id }) { invoice ->
                    val isPaid = invoice.status.equals("paid", true)
                    OrbitusCard {
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = invoice.studentName.ifBlank { invoice.title },
                                        style = MaterialTheme.typography.titleMedium
                                    )
                                    Text(
                                        text = "${invoice.invoiceNumber} • ${invoice.title}",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                                Text(
                                    text = formatCurrency(invoice.amount, invoice.currencySymbol),
                                    style = MaterialTheme.typography.titleMedium,
                                    color = MaterialTheme.colorScheme.primary
                                )
                            }
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    StatusPill(
                                        label = invoice.status.uppercase(),
                                        tone = if (isPaid) StatusTone.SUCCESS else StatusTone.WARNING
                                    )
                                    StatusPill(label = invoice.paymentMode, tone = StatusTone.INFO)
                                }
                                if (!isPaid) {
                                    Button(
                                        onClick = { onReconcileInvoice(invoice, selectedMode) },
                                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                                        modifier = Modifier.testTag("reconcile_invoice_${invoice.id}")
                                    ) {
                                        Icon(Icons.Default.CheckCircle, contentDescription = null, modifier = Modifier.size(16.dp))
                                        Spacer(modifier = Modifier.width(6.dp))
                                        Text("Mark Paid ($selectedMode)")
                                    }
                                }
                            }
                        }
                    }
                }
                item { Spacer(modifier = Modifier.height(72.dp)) }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AccountantExpensesScreen(
    overview: AccountingOverview,
    isLoading: Boolean,
    isSubmitting: Boolean,
    onRefresh: () -> Unit,
    onCreateExpense: (title: String, category: String, amount: Double, vendor: String, notes: String, onDone: () -> Unit) -> Unit
) {
    var showExpenseDialog by remember { mutableStateOf(false) }

    Scaffold(
        floatingActionButton = {
            FloatingActionButton(
                onClick = { showExpenseDialog = true },
                containerColor = MaterialTheme.colorScheme.primary,
                contentColor = MaterialTheme.colorScheme.onPrimary,
                modifier = Modifier
                    .padding(bottom = 58.dp)
                    .testTag("create_expense_fab")
            ) {
                Icon(Icons.Default.Add, contentDescription = "Log Expense")
            }
        }
    ) { padding ->
        PullToRefreshBox(
            isRefreshing = isLoading,
            onRefresh = onRefresh,
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
        ) {
            LazyColumn(
                modifier = Modifier
                    .fillMaxSize()
                    .testTag("accountant_expenses_list"),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                item {
                    SectionHeader(
                        title = "School Expenses",
                        subtitle = "${overview.expenses.size} vouchers tracked"
                    )
                }

                if (isLoading && overview.expenses.isEmpty()) {
                    item { SkeletonList(count = 3, cardHeight = 92.dp) }
                } else if (overview.expenses.isEmpty()) {
                    item {
                        EmptyStateCard(
                            icon = Icons.Default.AccountBalance,
                            title = "No Expenses Yet",
                            subtitle = "Tap + to record an expense. Detailed reports are available on the web portal.",
                            actionLabel = "Refresh",
                            onAction = onRefresh
                        )
                    }
                } else {
                    items(overview.expenses, key = { it.id }) { exp ->
                        val tone = when (exp.status.lowercase()) {
                            "approved", "paid" -> StatusTone.SUCCESS
                            "rejected" -> StatusTone.DANGER
                            else -> StatusTone.WARNING
                        }
                        OrbitusCard {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Text(exp.title, style = MaterialTheme.typography.titleMedium)
                                    Text(
                                        text = listOf(exp.category, exp.vendor, exp.date.take(10)).filter { it.isNotBlank() }.joinToString(" • "),
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                                Column(horizontalAlignment = Alignment.End, verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Text(
                                        text = formatCurrency(exp.amount, overview.currencySymbol),
                                        style = MaterialTheme.typography.titleMedium
                                    )
                                    StatusPill(label = exp.status.uppercase(), tone = tone)
                                }
                            }
                        }
                    }
                    item { Spacer(modifier = Modifier.height(72.dp)) }
                }
            }
        }
    }

    if (showExpenseDialog) {
        var title by remember { mutableStateOf("") }
        var category by remember { mutableStateOf("Operations") }
        var amount by remember { mutableStateOf("") }
        var vendor by remember { mutableStateOf("") }
        var notes by remember { mutableStateOf("") }

        AlertDialog(
            onDismissRequest = { showExpenseDialog = false },
            title = { Text("Submit School Expense") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text("Expense Title *") }, singleLine = true)
                    OutlinedTextField(value = category, onValueChange = { category = it }, label = { Text("Category") }, singleLine = true)
                    OutlinedTextField(value = amount, onValueChange = { amount = it }, label = { Text("Amount *") }, singleLine = true)
                    OutlinedTextField(value = vendor, onValueChange = { vendor = it }, label = { Text("Vendor / Payee") }, singleLine = true)
                    OutlinedTextField(value = notes, onValueChange = { notes = it }, label = { Text("Notes") }, singleLine = true)
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        val amt = amount.toDoubleOrNull() ?: return@Button
                        onCreateExpense(title, category, amt, vendor, notes) { showExpenseDialog = false }
                    },
                    enabled = !isSubmitting && title.isNotBlank() && (amount.toDoubleOrNull() ?: 0.0) > 0.0
                ) {
                    Text("Submit Expense")
                }
            },
            dismissButton = {
                TextButton(onClick = { showExpenseDialog = false }) { Text("Cancel") }
            }
        )
    }
}
