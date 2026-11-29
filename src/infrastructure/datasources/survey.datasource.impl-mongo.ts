import type { SurveyDatasource } from "../../domain/datasources/surveys.datasource.js";
import type { CreateSurveyDto } from "../../domain/dtos/survey/create.dto.js";
import type { Question } from "../../domain/entities/survey/types/Question.js";
import { SurveyEntity } from "../../domain/entities/survey/survey.entity.js";
import { SurveyModel } from "../data/mongo/models/survey.model.js";

export class SurveyDatasourceImplMongo implements SurveyDatasource {

    async getSurveys(): Promise<SurveyEntity[]> {
        try {
            const surveys = await SurveyModel.find();
            return surveys.map(survey => SurveyEntity.fromObject(survey));
        } catch {
            throw new Error("Error getting surveys");
        }
    }

    async getSurveyById(surveyId: string): Promise<SurveyEntity | null> {
        try {
            const survey = await SurveyModel.findOne({ id: surveyId });

            if (!survey) return null;

            return SurveyEntity.fromObject(survey);
        } catch {
            throw new Error("Error getting survey");
        }
    }

    async getSurveyQuestions(surveyId: string): Promise<Question[] | null> {
        try {
            const survey = await SurveyModel.findOne({ id: surveyId }).select({ _id: 0, questions: 1 });

            if (!survey) return null;

            return survey.questions;
        } catch {
            throw new Error("Error getting survey questions");
        }
    }

    async createSurvey(dto: CreateSurveyDto): Promise<SurveyEntity> {
        try {
            const survey = new SurveyEntity(dto);
            await SurveyModel.create(survey);
            return survey;
        } catch {
            throw new Error("Error creating survey");
        }
    }

}
