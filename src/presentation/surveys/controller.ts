import type { Request, Response } from "express";
import { CreateSurveyDto } from "../../domain/dtos/survey/create.dto.js";
import { SubmitSurveyDto } from "../../domain/dtos/survey/submit.dto.js";
import type { SurveyRepository } from "../../domain/repositories/surveys.repository.js";
import { SurveyResponseModel } from "../../infrastructure/data/mongo/models/survey-response.model.js";

export class SurveyController {

    constructor(
        private readonly repository: SurveyRepository,
    ) { }

    public getSurveys = async (req: Request, res: Response) => {

        const surveys = await this.repository.getSurveys();

        res.status(200).json({ surveys });

    }

    public getSurveyById = async (req: Request, res: Response) => {

        const surveyId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        if (!surveyId) return res.status(400).json({ message: "Survey ID is required" });

        const survey = await this.repository.getSurveyById(surveyId);

        if (survey) {
            res.status(200).json(survey);
        } else {
            res.status(404).json({ message: "Survey not found" });
        }
    }

    public getSurveyQuestions = async (req: Request, res: Response) => {
        const surveyId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        if (!surveyId) return res.status(400).json({ message: "Survey ID is required" });

        const questions = await this.repository.getSurveyQuestions(surveyId);

        if (!questions) return res.status(404).json({ message: "Survey not found" });

        res.status(200).json({ questions });
    }

    public createSurvey = async (req: Request, res: Response) => {
        if (!req.body) return res.status(400).json({ message: "Request body is missing" });
        const authorId = Array.isArray(req.params.authorId) ? req.params.authorId[0] : req.params.authorId;

        if (authorId !== req.body.user?.id) {
            return res.status(403).json({ message: "Author ID must match the authenticated user" });
        }

        const { dto, error } = CreateSurveyDto.create({ ...req.body, authorId });

        if (error) {
            return res.status(400).json({ message: error });
        }

        if (!dto) return res.status(500).json({ message: "Error processing the request" });

        const newSurvey = await this.repository.createSurvey(dto);

        res.status(201).json({
            message: "Survey created successfully",
            survey: newSurvey,
            link: `/api/survey/${newSurvey.id}`
        });

    }

    public submitSurvey = async (req: Request, res: Response) => {
        const surveyId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        if (!surveyId) return res.status(400).json({ message: "Survey ID is required" });
        if (!req.body) return res.status(400).json({ message: "Request body is missing" });

        const { dto, error } = SubmitSurveyDto.create({ ...req.body, surveyId });

        if (error) return res.status(400).json({ message: error });
        if (!dto) return res.status(500).json({ message: "Error processing the request" });

        const survey = await this.repository.getSurveyById(surveyId);

        if (!survey) return res.status(404).json({ message: "Survey not found" });

        const response = await SurveyResponseModel.create({
            surveyId: dto.surveyId,
            answers: dto.answers
        });

        res.status(201).json({
            message: "Survey submitted successfully",
            responseId: response._id
        });

    }

}