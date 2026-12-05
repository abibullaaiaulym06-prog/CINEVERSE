const { MongoServerError } = require("mongodb");

const HTTP_ERRORS = {
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  409: "Conflict",
  422: "Unprocessable Content",
  429: "Too Many Requests",
  500: "Internal Server Error",
  502: "Bad Gateway",
  503: "Service Unavailable"
};

function errorHandler(err, req, res, next) {
  let status = Number(err.status) || Number(err.statusCode) || 500;
  if (err.name === "ValidationError" || err.name === "CastError") status = 400;
  if (err.code === 11000) status = 409;
  if (err instanceof MongoServerError) status = status === 500 ? 503 : status;

  const message = err.publicMessage || (
    status === 400 ? "Енгізілген деректер дұрыс емес" :
    status === 401 ? "Аутентификация қажет немесе деректер дұрыс емес" :
    status === 403 ? "Бұл әрекетке рұқсат жоқ" :
    status === 404 ? "Ресурс табылмады" :
    status === 409 ? "Мұндай дерек бұрыннан бар" :
    status === 422 ? "Енгізілген мән жарамсыз" :
    status === 429 ? "Сұраулар саны шектен асты" :
    status === 503 ? "Қызмет уақытша қолжетімсіз" :
    "Серверде күтпеген қате пайда болды"
  );

  if (process.env.NODE_ENV !== "production") console.error(err);
  const payload = { success: false, status, error: HTTP_ERRORS[status] || "Error", message };
  if (req.originalUrl.startsWith("/api/") || req.headers.accept?.includes("application/json")) {
    return res.status(status).json(payload);
  }
  res.status(status).render("error", { message });
}

module.exports = errorHandler;
