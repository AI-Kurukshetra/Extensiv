export type CrudFieldType = "text" | "number" | "email" | "textarea" | "date" | "select";

export interface CrudField {
  name: string;
  label: string;
  type: CrudFieldType;
  placeholder?: string;
  required?: boolean;
  options?: string[];
}

export type CrudRecordValue = string | number;

export type CrudRecord = {
  id: string;
  [key: string]: CrudRecordValue;
};

export interface CrudModuleConfig {
  slug: string;
  title: string;
  description: string;
  listColumns: string[];
  fields: CrudField[];
  sampleItems: CrudRecord[];
}
