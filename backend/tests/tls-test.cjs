const tls = require("node:tls");

const host = "ac-5aeshdq-shard-00-00.3juyyhq.mongodb.net";

console.log("Testing TLS connection...");
console.log("Host:", host);

const socket = tls.connect({
  host,
  port: 27017,
  servername: host,
  rejectUnauthorized: true,
});

socket.setTimeout(15000, () => {
  console.error("❌ TLS handshake timed out");
  socket.destroy();
});

socket.on("secureConnect", () => {
  console.log("✅ TLS handshake successful");
  console.log("Protocol:", socket.getProtocol());
  console.log("Authorized:", socket.authorized);

  socket.end();
});

socket.on("error", (error) => {
  console.error("❌ TLS error:", error.code, error.message);
});
