import type { CreateSurveyDto } from "../dtos/survey/create.dto.js";
import type { Question } from "../entities/survey/types/Question.js";
import type { SurveyEntity } from "../entities/survey/survey.entity.js";

export abstract class SurveyRepository {

    abstract getSurveys(): Promise<SurveyEntity[]>;
    abstract getSurveyById(surveyId: string): Promise<SurveyEntity | null>;
    abstract getSurveyQuestions(surveyId: string): Promise<Question[] | null>;
    abstract createSurvey(dto: CreateSurveyDto): Promise<SurveyEntity>;

}
