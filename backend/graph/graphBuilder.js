const fs = require("fs");
const path = require("path");

let nodes = [];
let edges = [];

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

  const orders = loadFolder("sales_order_headers");
  const deliveries = loadFolder("outbound_delivery_headers");
  const invoices = loadFolder("billing_document_headers");
  const payments = loadFolder("payments_accounts_receivable");

  let nodes = [];
  let edges = [];

  // 🔹 Orders
  orders.forEach(o => {
    if (!o.salesOrder) return;

    nodes.push({
      id: "order_" + o.salesOrder,
      label: "Order",
      data: o
    });
  });

  // 🔹 Deliveries → Orders
deliveries.forEach(d => {
  if (!d.deliveryDocument) return;

  nodes.push({
    id: "delivery_" + d.deliveryDocument,
    label: "Delivery",
    data: d
  });

  // IMPORTANT FIX
  if (d.referenceSDDocument) {
    edges.push({
      from: "order_" + d.referenceSDDocument,
      to: "delivery_" + d.deliveryDocument
    });
  }
});


// 🔹 Invoices → Deliveries
invoices.forEach(i => {
  if (!i.billingDocument) return;

  nodes.push({
    id: "invoice_" + i.billingDocument,
    label: "Invoice",
    data: i
  });

  if (i.referenceSDDocument) {
    edges.push({
      from: "delivery_" + i.referenceSDDocument,
      to: "invoice_" + i.billingDocument
    });
  }
});


// 🔹 Payments → Invoices
payments.forEach(p => {
  if (!p.accountingDocument) return;

  nodes.push({
    id: "payment_" + p.accountingDocument,
    label: "Payment",
    data: p
  });

  if (p.referenceDocument) {
    edges.push({
      from: "invoice_" + p.referenceDocument,
      to: "payment_" + p.accountingDocument
    });
  }
});

  console.log("Nodes:", nodes.length);
  console.log("Edges:", edges.length);

  return { nodes, edges };
}


module.exports = { buildGraph };