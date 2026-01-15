function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!result.success) {
      const first = result.error.issues?.[0];
      const path = first?.path?.length ? first.path.join(".") : "request";
      const detail = first?.message ? `: ${first.message}` : "";
      return res.status(400).json({
        message: `Erreur de validation (${path})${detail}`,
        issues: result.error.issues,
      });
    }

    req.validated = result.data;
    return next();
  };
}

module.exports = { validate };
