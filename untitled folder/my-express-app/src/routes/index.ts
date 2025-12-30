import { Router } from 'express';
import { IndexController } from '../controllers/index';
import { setAdminRoutes } from './admin';

const router = Router();
const indexController = new IndexController();

export function setRoutes(app) {
    router.get('/', indexController.getIndex.bind(indexController));
    setAdminRoutes(router);
    app.use(router);
}