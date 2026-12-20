import express from 'express';
import userRoutes from './routes/users.routes.ts';
import { routeNotFound, handleError } from './middleware/errors.middleware.ts';

const app = express();
const port = Number(process.env.PORT ?? 3001);

app.use(express.json());
app.use('/users', userRoutes);
app.use(routeNotFound);
app.use(handleError);

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
