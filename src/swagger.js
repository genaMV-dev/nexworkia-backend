import swaggerAutogen from 'swagger-autogen';

const doc = {
  info: {
    title: 'Nexworkia API',
    description: 'Nexworkia API',
  },
  host: 'https://nexworkia-backend.onrender.com',
};

const outputFile = './swagger.json';
const routes = [
  './routes/jobsRoutes.js',
  './routes/usersRoutes.js',
  './routes/authRoutes.js',
  './routes/interactionsRoutes.js',
];

/* NOTE: If you are using the express Router, you must pass in the 'routes' only the 
root file where the route starts, such as index.js, app.js, routes.js, etc ... */

swaggerAutogen({ openapi: '3.0.0' })(outputFile, routes, doc);
