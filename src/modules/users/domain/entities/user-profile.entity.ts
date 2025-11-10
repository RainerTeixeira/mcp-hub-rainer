export class UserProfileEntity {
  constructor(
    public id: string,
    public name: string,
    public email: string,
    public role: string,
  ) {}
}
