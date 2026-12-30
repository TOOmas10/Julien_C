/* eslint-disable @typescript-eslint/no-require-imports */
// Point d'entrée pour o2switch (cPanel → Setup Node.js App → startup file).

// Les dates du site sont saisies et stockées en « heure murale » UTC : le
// serveur doit tourner en UTC, sinon les soirées bloquent le mauvais jour.
process.env.TZ = "UTC";
process.env.NODE_ENV = "production";

const { createServer } = require("node:http");
const next = require("next");

const port = Number.parseInt(process.env.PORT || "3000", 10);
const app = next({ dev: false, dir: __dirname });
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    createServer((req, res) => handle(req, res)).listen(port);
  })
  .catch((err) => {
    console.error("Démarrage impossible :", err);
    process.exit(1);
  });
