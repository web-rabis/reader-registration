
import { RegistrationFormData,initRegistrationFormData} from "./registration";
import { Dictionary, dictionaryWithLabel } from "./dictionary";
import {number, string} from "zod";

export type { RegistrationFormData,Dictionary  };
export {initRegistrationFormData, dictionaryWithLabel};
export interface Error {
    status: string;
    code: number;
    message: string;
}
export interface ApiResponse<T> {
  data: T;
  error?: Error;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface RegistrationResponse {
  ticketNumber: number;
  // Бэкенд реально отдаёт "pending" | "active" | "rejected" (см.
  // reader-client/protobuf/reader.proto ReaderRegistrationResponse) -
  // "reregistration" он никогда не возвращал, это было мёртвое значение.
  status: "pending" | "active" | "rejected";
  // alreadyExists - true, если ticketNumber/status относятся к уже
  // существовавшей записи (активный читатель или ранее поданная
  // pending-заявка с тем же ИИН), а не к только что созданной этим
  // вызовом заявке.
  alreadyExists: boolean;
}

export interface RegistrationDetailsResponse extends RegistrationFormData {
  id: number;
  status: "pending" | "approved" | "rejected";
  date: string;
}
export interface Paging {
    skip?: number
    limit?: number
    orderBy?: string
    order?: number
}

export interface User{
    id: number;
    username: string;
    role: string;
    department: Department;
}

export interface Department {
    id: number;
    code: string;
    name: string;
};