import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productsRouter from "./products";
import brainRouter from "./brain";
import learningRouter from "./learning";
import scoutRouter from "./scout";
import settingsRouter from "./settings";
import mcpRouter from "./mcp";
import bundlesRouter from "./bundles";
import demosRouter from "./demos";

const router: IRouter = Router();

router.use(healthRouter);
router.use(productsRouter);
router.use(brainRouter);
router.use(learningRouter);
router.use(scoutRouter);
router.use(settingsRouter);
router.use(mcpRouter);
router.use(bundlesRouter);
router.use(demosRouter);

export default router;
