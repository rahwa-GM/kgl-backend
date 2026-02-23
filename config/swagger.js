const swaggerJsDoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "KGL API",
      version: "1.0.0",
      description: "API documentation for KGL",
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
    servers: [
      {
        url: "http://localhost:3000",
      },
    ],
  },
  apis: ["./routes/*.js"], // 👈 where swagger reads your route comments
};

const swaggerSpec = swaggerJsDoc(options);

module.exports = swaggerSpec;
