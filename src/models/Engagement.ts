export type FormField = {
  id: string;
  label: string;
  type?: string;
  required?: boolean;
  options?: string[];
};
export type TeamForm = {
  id: string;
  title: string;
  description?: string;
  fields: FormField[];
  active: boolean;
};
export type Poll = { id: string; title?: string; options?: string[] };
export type PollResponse = {
  id: string;
  pollId?: string;
  userId?: string;
  option?: string;
};
export type FormResponse = {
  id: string;
  formId?: string;
  userId?: string;
  answers?: Record<string, string | boolean>;
};
export type ResponseUser = { id: string; displayName?: string; email?: string };
