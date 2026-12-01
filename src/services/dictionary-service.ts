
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

// Сортировка по name (order=1&orderBy=name) - для всех справочников
// (решение пользователя, 2026-12-01); бэкенд уже поддерживает эти query-
// параметры через rcmodel.PagingParseFromHttp (reader-client/model/paging.go).
const sortedByName = "order=1&orderBy=name";

export const dictionaryService = {
  getGenders: (): Promise<ApiResponse<Dictionary[]>> => getList(`/v1/dictionary/sex?${sortedByName}`),
  getNationalities: (): Promise<ApiResponse<Dictionary[]>> => getList(`/v1/dictionary/nationality?${sortedByName}`),
  getEducations: (): Promise<ApiResponse<Dictionary[]>> => getList(`/v1/dictionary/education?${sortedByName}`),
  getSocialStatuses: (): Promise<ApiResponse<Dictionary[]>> => getList(`/v1/dictionary/social-status?${sortedByName}`),
  getSpecializations: (): Promise<ApiResponse<Dictionary[]>> => getList(`/v1/dictionary/speciality?${sortedByName}`),
  getInstitutes: (): Promise<ApiResponse<Dictionary[]>> => getList(`/v1/dictionary/institution?${sortedByName}`),
  getFaculties: (): Promise<ApiResponse<Dictionary[]>> => getList(`/v1/dictionary/faculty?${sortedByName}`),
  getAcademicDegrees: (): Promise<ApiResponse<Dictionary[]>> => getList(`/v1/dictionary/academic-degree?${sortedByName}`),
};
