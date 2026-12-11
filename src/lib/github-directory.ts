export type GithubInstallationOption = { id: number; account: string };
export type GithubRepositoryOption = { id: number; fullName: string; private: boolean };
export type GithubDirectory = { installations: GithubInstallationOption[] };
export type GithubRepositoryPage = { repositories: GithubRepositoryOption[]; nextPage: number | null };
