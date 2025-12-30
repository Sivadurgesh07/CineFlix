import { Router, Request, Response } from 'express';

const router = Router();

const getAdminDashboard = (req: Request, res: Response) => {
    res.send('Welcome to the Admin Dashboard');
};

export const setAdminRoutes = (app: Router) => {
    app.get('/admin', getAdminDashboard);
};