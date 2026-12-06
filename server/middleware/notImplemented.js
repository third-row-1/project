function notImplemented(req, res) {
  res.status(501).json({ message: 'This endpoint is not implemented yet.' });
}

module.exports = notImplemented;