export interface Survey {
  id: number;
  themeId: number;
  title: string;
  hidden: boolean;
  isCompleted?: boolean;
}
