
import { Dictionary, ApiResponse } from "@/types/api";
import apiClient from "./api-client";

// Бэкенд (reader-registration-api, internal/resource/http/dictionary/v1/*)
// оборачивает каждый список в model.ListResponse: {"result": [...], "count": N},
// а не отдаёт массив напрямую - apiClient.get(...).data всегда объект вида
// {result, count}, поэтому нужно брать именно .result (баг, пойманный
// 2026-12-01: "dictionaries.genders.map is not a function" - в dictionaries
// клались сырые {result, count} объекты вместо массивов).
async function getList(url: string): Promise<ApiResponse<Dictionary[]>> {
  const response = await apiClient.get<{ result: Dictionary[]; count: number }>(url);
  return { data: response.data.result };
}

export const dictionaryService = {
  getGenders: (): Promise<ApiResponse<Dictionary[]>> => getList("/v1/dictionary/sex"),
  getNationalities: (): Promise<ApiResponse<Dictionary[]>> => getList("/v1/dictionary/nationality"),
  getEducations: (): Promise<ApiResponse<Dictionary[]>> => getList("/v1/dictionary/education"),
  getSocialStatuses: (): Promise<ApiResponse<Dictionary[]>> => getList("/v1/dictionary/social-status"),
  getSpecializations: (): Promise<ApiResponse<Dictionary[]>> => getList("/v1/dictionary/speciality"),
  getInstitutes: (): Promise<ApiResponse<Dictionary[]>> => getList("/v1/dictionary/institution"),
  getFaculties: (): Promise<ApiResponse<Dictionary[]>> => getList("/v1/dictionary/faculty"),
  getAcademicDegrees: (): Promise<ApiResponse<Dictionary[]>> => getList("/v1/dictionary/academic-degree"),
};
