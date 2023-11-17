const auth = jest.fn().mockImplementation(() => {
  return (req, res, next) => {
    next();
  }
});

const requiredScopes = jest.fn().mockImplementation(() => {
  return (req, res, next) => {
    next();
  }
});

export { auth, requiredScopes };
