import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { query } from "./db.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.use(cors());
app.use(express.json());

app.get("/api/health", (_request, response) => {
  response.json({ ok: true, service: "library-management-system" });
});

app.post("/api/login", (request, response) => {
  const { userId, password } = request.body as { userId?: string; password?: string };
  if (userId === "adm" && password === "adm") {
    response.json({ role: "admin", name: "Administrator" });
    return;
  }
  if (userId === "user" && password === "user") {
    response.json({ role: "user", name: "Library User" });
    return;
  }
  response.status(401).json({ message: "Invalid user id or password." });
});

app.get("/api/bootstrap", async (_request, response, next) => {
  try {
    const [catalog, memberships, issues, requests, users] = await Promise.all([
      query(`
        select serial_no, type, name, author, category, status, stock, cost, procurement_date
        from catalog_items
        order by serial_no
      `),
      query(`
        select membership_id, first_name, last_name, contact_number, contact_address,
               aadhar_card_no, start_date, end_date, status, pending_fine
        from memberships
        order by membership_id
      `),
      query(`
        select issue_id, serial_no, item_name, membership_id, issue_date, return_date,
               actual_return_date, fine_calculated, fine_paid
        from issues
        order by issue_date desc
      `),
      query(`
        select request_id, membership_id, item_name, requested_date, request_fulfilled_date, status
        from issue_requests
        order by requested_date desc
      `),
      query(`
        select name, active, admin
        from app_users
        order by name
      `)
    ]);
    response.json({ catalog, memberships, issues, requests, users });
  } catch (error) {
    next(error);
  }
});

app.get("/api/catalog", async (_request, response, next) => {
  try {
    const rows = await query(`
      select serial_no, type, name, author, category, status, stock, cost, procurement_date
      from catalog_items
      order by serial_no
    `);
    response.json(rows);
  } catch (error) {
    next(error);
  }
});

app.get("/api/memberships", async (_request, response, next) => {
  try {
    const rows = await query(`
      select membership_id, first_name, last_name, contact_number, contact_address,
             aadhar_card_no, start_date, end_date, status, pending_fine
      from memberships
      order by membership_id
    `);
    response.json(rows);
  } catch (error) {
    next(error);
  }
});

app.get("/api/issues", async (_request, response, next) => {
  try {
    const rows = await query(`
      select issue_id, serial_no, item_name, membership_id, issue_date, return_date, actual_return_date, fine_paid
      from issues
      order by issue_date desc
    `);
    response.json(rows);
  } catch (error) {
    next(error);
  }
});

app.get("/api/issue-requests", async (_request, response, next) => {
  try {
    const rows = await query(`
      select request_id, membership_id, item_name, requested_date, request_fulfilled_date, status
      from issue_requests
      order by requested_date desc
    `);
    response.json(rows);
  } catch (error) {
    next(error);
  }
});

app.patch("/api/issue-requests/:requestId", async (request, response, next) => {
  try {
    const { requestId } = request.params;
    const { status } = request.body as { status?: "Pending" | "Approved" | "Rejected" };
    if (!status || !["Pending", "Approved", "Rejected"].includes(status)) {
      response.status(400).json({ message: "Valid request status is required." });
      return;
    }
    const rows = await query(
      `update issue_requests
       set status = $2, request_fulfilled_date = case when $2 = 'Approved' then current_date else request_fulfilled_date end
       where request_id = $1
       returning request_id, membership_id, item_name, requested_date, request_fulfilled_date, status`,
      [requestId, status]
    );
    response.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

app.post("/api/catalog", async (request, response, next) => {
  try {
    const { serialNo, type, name, author, category, stock, cost, procurementDate } = request.body as Record<string, string | number>;
    if (!serialNo || !type || !name || !author || !category || !procurementDate) {
      response.status(400).json({ message: "Missing required catalog details." });
      return;
    }
    const rows = await query(
      `insert into catalog_items (serial_no, type, name, author, category, status, stock, cost, procurement_date)
       values ($1, $2, $3, $4, $5, 'Available', $6, $7, $8)
       returning serial_no`,
      [serialNo, type, name, author, category, stock ?? 1, cost ?? 0, procurementDate]
    );
    response.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
});

app.patch("/api/catalog/:serialNo/stock", async (request, response, next) => {
  try {
    const { serialNo } = request.params;
    const { delta } = request.body as { delta?: number };
    if (typeof delta !== "number") {
      response.status(400).json({ message: "Stock delta is required." });
      return;
    }
    const rows = await query(
      `update catalog_items
       set stock = greatest(0, stock + $2),
           status = case when greatest(0, stock + $2) > 0 then 'Available' else 'Issued' end
       where serial_no = $1
       returning serial_no, stock, status`,
      [serialNo, delta]
    );
    response.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

app.delete("/api/catalog/:serialNo", async (request, response, next) => {
  try {
    await query(`delete from catalog_items where serial_no = $1`, [request.params.serialNo]);
    response.status(204).send();
  } catch (error) {
    next(error);
  }
});

app.post("/api/issues", async (request, response, next) => {
  try {
    const { serialNo, itemName, membershipId, issueDate, returnDate, remarks } = request.body as Record<string, string>;
    if (!serialNo || !itemName || !membershipId || !issueDate || !returnDate) {
      response.status(400).json({ message: "Missing required issue details." });
      return;
    }
    const rows = await query(
      `insert into issues (serial_no, item_name, membership_id, issue_date, return_date, remarks)
       values ($1, $2, $3, $4, $5, $6)
       returning issue_id`,
      [serialNo, itemName, membershipId, issueDate, returnDate, remarks ?? ""]
    );
    await query(`update catalog_items set status = 'Issued' where serial_no = $1`, [serialNo]);
    response.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
});

app.post("/api/returns/:serialNo/pay-fine", async (request, response, next) => {
  try {
    const { serialNo } = request.params;
    const { actualReturnDate, fineCalculated, finePaid, remarks } = request.body as {
      actualReturnDate?: string;
      fineCalculated?: number;
      finePaid?: boolean;
      remarks?: string;
    };
    if (!actualReturnDate || ((fineCalculated ?? 0) > 0 && !finePaid)) {
      response.status(400).json({ message: "Fine must be paid before completing this return." });
      return;
    }
    await query(
      `update issues
       set actual_return_date = $2, fine_calculated = $3, fine_paid = $4, remarks = $5
       where serial_no = $1 and actual_return_date is null`,
      [serialNo, actualReturnDate, fineCalculated ?? 0, finePaid ?? false, remarks ?? ""]
    );
    await query(`update catalog_items set status = 'Available', stock = stock + 1 where serial_no = $1`, [serialNo]);
    response.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  console.error(error);
  response.status(500).json({ message: "Unexpected server error." });
});

app.listen(port, () => {
  console.log(`API listening on http://127.0.0.1:${port}`);
});
