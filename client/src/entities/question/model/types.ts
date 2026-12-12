export type AnswerType = 'open' | 'single' | 'multiple';
export interface Question {
  id: number;
  questionText: string;
  answerType: AnswerType;
}
export interface CreateQuestion extends Omit<Question, 'id'> {
  answerOptions: string[];
}
