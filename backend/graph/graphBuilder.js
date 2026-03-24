const fs = require("fs");
const path = require("path");

function loadFolder(folderName) {
  const folderPath = path.join(__dirname, "../data", folderName);

  const files = fs.readdirSync(folderPath);

  let data = [];

  files.forEach(file => {
    const filePath = path.join(folderPath, file);
    const content = fs.readFileSync(filePath, "utf-8");

    const lines = content.split("\n").filter(line => line.trim() !== "");

    lines.forEach(line => {
      try {
        const parsed = JSON.parse(line);
        data.push(parsed);
      } catch (err) {
        console.log("Error parsing line in:", file);
      }
    });
  });

  return data;
}

function buildGraph() {
  // 🔹 Load all required tables
  const orders = loadFolder("sales_order_headers");
  const deliveries = loadFolder("outbound_delivery_headers");
  const invoices = loadFolder("billing_document_headers");
  const payments = loadFolder("payments_accounts_receivable");

  const orderItems = loadFolder("sales_order_items");
  const deliveryItems = loadFolder("outbound_delivery_items");
  const billingItems = loadFolder("billing_document_items");

  let nodes = [];
  let edges = [];

  // 🔹 Avoid duplicate nodes
  const nodeSet = new Set();

  // =========================
  // 🔵 NODES
  // =========================

  // Orders
  orders.forEach(o => {
    if (!o.salesOrder) return;

    const id = "order_" + o.salesOrder;

    if (!nodeSet.has(id)) {
      nodes.push({ id, label: "Order", data: o });
      nodeSet.add(id);
    }
  });

  // Deliveries
  deliveries.forEach(d => {
    if (!d.deliveryDocument) return;

    const id = "delivery_" + d.deliveryDocument;

    if (!nodeSet.has(id)) {
      nodes.push({ id, label: "Delivery", data: d });
      nodeSet.add(id);
    }
  });

  // Invoices
  invoices.forEach(i => {
    if (!i.billingDocument) return;

    const id = "invoice_" + i.billingDocument;

    if (!nodeSet.has(id)) {
      nodes.push({ id, label: "Invoice", data: i });
      nodeSet.add(id);
    }
  });

  // Payments
  payments.forEach(p => {
    if (!p.accountingDocument) return;

    const id = "payment_" + p.accountingDocument;

    if (!nodeSet.has(id)) {
      nodes.push({ id, label: "Payment", data: p });
      nodeSet.add(id);
    }
  });

  // =========================
  // 🔗 EDGES (REAL LOGIC)
  // =========================

  // 🔹 Order → Delivery (via delivery items)
  deliveryItems.forEach(di => {
    if (di.referenceSdDocument && di.deliveryDocument) {
      edges.push({
        from: "order_" + di.referenceSdDocument,
        to: "delivery_" + di.deliveryDocument
      });
    }
  });

  // 🔹 Delivery → Invoice (via billing items)
  billingItems.forEach(bi => {
    if (bi.referenceSdDocument && bi.billingDocument) {
      edges.push({
        from: "delivery_" + bi.referenceSdDocument,
        to: "invoice_" + bi.billingDocument
      });
    }
  });

  // 🔹 Invoice → Payment (direct link)
  invoices.forEach(i => {
    if (i.billingDocument && i.accountingDocument) {
      edges.push({
        from: "invoice_" + i.billingDocument,
        to: "payment_" + i.accountingDocument
      });
    }
  });

  // =========================
  // 📊 DEBUG LOGS
  // =========================

  console.log("Nodes:", nodes.length);
  console.log("Edges:", edges.length);

  console.log("Sample Delivery Item:", deliveryItems[0]);
  console.log("Sample Billing Item:", billingItems[0]);

  return { nodes, edges };
}

module.exports = { buildGraph };