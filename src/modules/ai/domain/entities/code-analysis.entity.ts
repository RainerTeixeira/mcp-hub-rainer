export class CodeAnalysisEntity {
  constructor(
    public id: string,
    public code: string,
    public language: string,
    public metrics: any,
    public createdAt: Date,
    public updatedAt: Date,
    public suggestions?: any,
    public userId?: string,
  ) {}
}
