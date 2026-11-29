import { Router } from "express";
import { SurveyController } from "./controller.js";
import { AuthMiddleware } from "../middlewares/auth.middleware.js";
import { ENVS } from "../../config/envs.js";
import { SurveyDatasourceImplMongo } from "../../infrastructure/datasources/survey.datasource.impl-mongo.js";
import { SurveyRepositoryImpl } from "../../infrastructure/repositories/survey.repository.impl.js";

export class SurveysRoutes {

    static get routes(): Router {

        const router = Router();

        const surveyDatasource = new SurveyDatasourceImplMongo();
        const surveyRepository = new SurveyRepositoryImpl(surveyDatasource);
        const controller = new SurveyController(surveyRepository);
        const authMiddleware = new AuthMiddleware(ENVS.JWT_SECRET);
        const validateToken = authMiddleware.validateToken.bind(authMiddleware);

        router.get("/", controller.getSurveys);
        router.get("/questions/:id", controller.getSurveyQuestions);
        router.get("/:id", controller.getSurveyById);
        router.post("/create/:authorId", validateToken, controller.createSurvey);
        router.post("/submit/:id", validateToken, controller.submitSurvey);

        return router;

    }

}