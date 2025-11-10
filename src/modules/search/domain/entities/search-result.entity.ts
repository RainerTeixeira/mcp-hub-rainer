export class SearchResultEntity {
  constructor(
    public query: string,
    public results: {
      users: any[];
      workflows: any[];
    },
    public total: number,
  ) {}
}
