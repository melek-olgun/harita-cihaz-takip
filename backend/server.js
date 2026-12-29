const http = require("http");
const fs = require("fs");
const path = require("path");

const DATA_DIR = process.env.DATA_DIR || "/data";
const DATA_FILE = path.join(DATA_DIR, "devices.json");

const seedDevices = [
  { name: "Karamürsel Sunucu", ip: "192.168.1.10", city: "Karamürsel / Kocaeli", lat: 40.6916, lng: 29.6155, status: "online" },
  { name: "Gölcük Sunucu", ip: "192.168.1.11", city: "Gölcük / Kocaeli", lat: 40.7167, lng: 29.8167, status: "online" },
  { name: "Başiskele Sunucu", ip: "192.168.1.12", city: "Başiskele / Kocaeli", lat: 40.7160, lng: 29.9360, status: "offline" },
  { name: "İzmit Merkez", ip: "192.168.1.13", city: "İzmit / Kocaeli", lat: 40.7654, lng: 29.9408, status: "online" },
  { name: "Derince Sunucu", ip: "192.168.1.14", city: "Derince / Kocaeli", lat: 40.7560, lng: 29.8300, status: "online" },
  { name: "Gebze Sunucu", ip: "192.168.1.15", city: "Gebze / Kocaeli", lat: 40.8028, lng: 29.4307, status: "offline" }
];

function loadDevices() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    }
  } catch (e) {
    console.log("Dosya okunamadi, hazir cihazlar kullaniliyor");
  }
  return seedDevices;
}

function saveDevices(devices) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(devices, null, 2));
}

let devices = loadDevices();
saveDevices(devices);

const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  if (req.url === "/api/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ status: "ok" }));
  }

  if (req.url === "/api/devices" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify(devices));
  }

  if (req.url === "/api/devices" && req.method === "POST") {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      const device = JSON.parse(body);
      devices.push(device);
      saveDevices(devices);
      res.writeHead(201, { "Content-Type": "application/json" });
      res.end(JSON.stringify(device));
    });
    return;
  }

  if (req.url.startsWith("/api/devices/") && req.method === "DELETE") {
    const index = parseInt(req.url.split("/").pop());
    devices.splice(index, 1);
    saveDevices(devices);
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ ok: true }));
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "not found" }));
});

server.listen(3000, () => {
  console.log("Backend calisiyor: http://localhost:3000");
});