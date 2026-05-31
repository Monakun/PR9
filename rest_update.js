const http = require("http");
const fs = require("fs");

const PORT = process.argv[2] || 3000;

const server = http.createServer((req, res) => {
  if (req.method === "PUT" && req.url.startsWith("/items/")) {
    const id = Number(req.url.split("/")[2]);
    let body = "";

    req.on("data", chunk => {
      body += chunk;
    });

    req.on("end", () => {
      const updates = JSON.parse(body);

      fs.readFile("data.json", "utf8", (err, data) => {
        if (err) {
          res.writeHead(500, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ error: "Failed to read file" }));
        }

        const items = JSON.parse(data);
        const index = items.findIndex(item => item.id === id);

        if (index === -1) {
          res.writeHead(404, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ error: "Not found" }));
        }

        items[index] = { ...items[index], ...updates };

        fs.writeFile("data.json", JSON.stringify(items, null, 2), err => {
          if (err) {
            res.writeHead(500, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ error: "Failed to write file" }));
          }

          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify(items[index]));
        });
      });
    });

    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Not found" }));
});

server.listen(PORT);