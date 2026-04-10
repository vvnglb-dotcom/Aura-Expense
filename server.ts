import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import * as XLSX from "xlsx";
import cors from "cors";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(cors());

const DATA_FILE = path.join(process.cwd(), "backend_data.xlsx");

// Initialize Excel file if it doesn't exist
function initExcelFile() {
  if (!fs.existsSync(DATA_FILE)) {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([]), "Expenses");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([]), "Budgets");
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    fs.writeFileSync(DATA_FILE, buffer);
  }
}

initExcelFile();

// API Routes
app.get("/api/data", (req, res) => {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return res.json({ expenses: [], budgets: [] });
    }
    const fileBuffer = fs.readFileSync(DATA_FILE);
    const wb = XLSX.read(fileBuffer, { type: "buffer" });
    
    const expensesSheet = wb.Sheets["Expenses"];
    const expenses = expensesSheet ? XLSX.utils.sheet_to_json(expensesSheet) : [];
    
    const budgetsSheet = wb.Sheets["Budgets"];
    const budgets = budgetsSheet ? XLSX.utils.sheet_to_json(budgetsSheet) : [];
    
    res.json({ expenses, budgets });
  } catch (error) {
    console.error("Error reading Excel:", error);
    res.status(500).json({ error: "Failed to read data" });
  }
});

app.post("/api/sync", (req, res) => {
  try {
    const { expenses, budgets } = req.body;
    
    const wb = XLSX.utils.book_new();
    
    // Format expenses for Excel
    const expensesData = expenses.map((e: any) => ({
      ID: e.id,
      Date: e.date,
      Category: e.category,
      Amount: e.amount,
      Type: e.type || 'expense',
      Notes: e.notes || '',
      Recurring: e.isRecurring ? 'Yes' : 'No',
      CreatedAt: e.createdAt
    }));
    const wsExpenses = XLSX.utils.json_to_sheet(expensesData);
    XLSX.utils.book_append_sheet(wb, wsExpenses, "Expenses");

    // Format budgets for Excel
    const budgetsData = budgets.map((b: any) => ({
      Category: b.category,
      Limit: b.limit,
      Spent: b.spent
    }));
    const wsBudgets = XLSX.utils.json_to_sheet(budgetsData);
    XLSX.utils.book_append_sheet(wb, wsBudgets, "Budgets");

    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    fs.writeFileSync(DATA_FILE, buffer);
    
    res.json({ success: true });
  } catch (error) {
    console.error("Error writing Excel:", error);
    res.status(500).json({ error: "Failed to save data" });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
