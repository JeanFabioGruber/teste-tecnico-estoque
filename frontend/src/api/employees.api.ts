import { PAGE_SIZE } from './api.constants';
import type { Employee, EmployeeInput, Page } from './api.types';
import { request, requestWithoutContent } from './http';

export function listEmployees(offset: number, limit = PAGE_SIZE): Promise<Page<Employee>> {
  return request(`/employees?limit=${limit}&offset=${offset}`);
}

export function createEmployee(input: EmployeeInput): Promise<Employee> {
  return request('/employees', { method: 'POST', body: input });
}

export function updateEmployee(id: string, input: EmployeeInput): Promise<Employee> {
  return request(`/employees/${encodeURIComponent(id)}`, { method: 'PUT', body: input });
}

export function deleteEmployee(id: string): Promise<void> {
  return requestWithoutContent(`/employees/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
