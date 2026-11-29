import type { SurveyDatasource } from "../../domain/datasources/surveys.datasource.js";
import type { CreateSurveyDto } from "../../domain/dtos/survey/create.dto.js";
import type { Question } from "../../domain/entities/survey/types/Question.js";
import type { SurveyEntity } from "../../domain/entities/survey/survey.entity.js";
import type { SurveyRepository } from "../../domain/repositories/surveys.repository.js";

export class SurveyRepositoryImpl implements SurveyRepository {

    constructor(
        private readonly datasource: SurveyDatasource,
    ) { }

    getSurveys(): Promise<SurveyEntity[]> {
        return this.datasource.getSurveys();
    }

    getSurveyById(surveyId: string): Promise<SurveyEntity | null> {
        return this.datasource.getSurveyById(surveyId);
    }

    getSurveyQuestions(surveyId: string): Promise<Question[] | null> {
        return this.datasource.getSurveyQuestions(surveyId);
    }

    createSurvey(dto: CreateSurveyDto): Promise<SurveyEntity> {
        return this.datasource.createSurvey(dto);
    }

}
