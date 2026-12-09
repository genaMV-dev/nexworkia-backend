import 'dotenv/config';
import dns from 'node:dns';
dns.setDefaultResultOrder('ipv4first');
import express from 'express';
// import swaggerUi from 'swagger-ui-express';
// import swaggerDocument from './swagger.json' with { type: 'json' };
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { logger } from './middleware/logger.js';
import { connectMongoDB } from './db/connectMongoDB.js';
import { notFoundHandler } from './middleware/notFoundHandler.js';
import { errorHandler } from './middleware/errorHandler.js';
import { errors } from 'celebrate';
import authRoutes from './routes/authRoutes.js';
import jobsRoutes from './routes/jobsRoutes.js';
import usersRoutes from './routes/usersRoutes.js';
import interactionsRoutes from './routes/interactionsRoutes.js';
import swaggerUi from 'swagger-ui-express';
import swaggerDocument from './swagger.json' with { type: 'json' };

const app = express();

app.use(
  cors({
    origin: ['http://localhost:5173', 'https://nexworkia.vercel.app/'],
    credentials: true,
  })
);
app.use(express.json());
app.use(logger);
app.use(cookieParser());

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use(authRoutes);
app.use(jobsRoutes);
app.use(usersRoutes);
app.use(interactionsRoutes);

app.use(notFoundHandler);

app.use(errors());
app.use(errorHandler);
await connectMongoDB();

app.listen(process.env.PORT || 3000, () => {
  console.log(`Server is running on: ${process.env.PORT || 3000}`);
});