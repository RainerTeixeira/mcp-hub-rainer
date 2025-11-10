export class WorkflowEntity {
  constructor(
    public id: string,
    public title: string,
    public description: string | null,
    public type: string,
    public status: string,
    public createdById: string,
    public createdAt: Date,
    public updatedAt: Date,
  ) {}
}
