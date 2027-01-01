const { loadConfig } = require("./config");
const { createPool } = require("./db/pool");
const { createApp } = require("./app");

async function main() {
  const config = loadConfig();
  const pool = createPool(config);
  const app = createApp({ pool, config });
  const server = app.listen(config.port, config.host, () => {
    console.log("RusTuristo API listening on " + config.host + ":" + config.port);
  });

  let shuttingDown = false;
  const shutdown = signal => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(signal + " received; shutting down");
    const forceExit = setTimeout(() => {
      console.error("Graceful shutdown timed out");
      process.exit(1);
    }, 10000);
    forceExit.unref();

    server.close(async error => {
      try {
        await pool.end();
        if (error) throw error;
        clearTimeout(forceExit);
        process.exit(0);
      } catch (shutdownError) {
        console.error("Shutdown failed:", shutdownError.message);
        process.exit(1);
      }
    });
  };

  server.on("error", error => {
    console.error("HTTP server failed:", error.message);
    shutdown("SERVER_ERROR");
  });
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

main().catch(error => {
  console.error("Server startup failed:", error.message);
  process.exit(1);
});
