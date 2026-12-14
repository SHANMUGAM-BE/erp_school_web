import type { School } from "../entities/School";
import type { SchoolWriteData } from "../types/SchoolWriteData";

export interface SchoolRepository {
  list(): Promise<School[]>;
  create(data: SchoolWriteData): Promise<School>;
  update(id: number, data: SchoolWriteData): Promise<School>;
}
