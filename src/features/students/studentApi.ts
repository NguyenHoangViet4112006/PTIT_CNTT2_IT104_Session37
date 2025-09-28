// src/features/students/studentApi.ts
import type { Student } from "./types";

const API_URL = "http://localhost:3000/students";

export async function fetchStudents(): Promise<Student[]> {
  const res = await fetch(API_URL);
  return res.json();
}

export async function addStudent(student: Omit<Student, "id">): Promise<Student> {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(student),
  });
  return res.json();
}

export async function updateStudent(student: Student): Promise<Student> {
  const res = await fetch(`${API_URL}/${student.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(student),
  });
  return res.json();
}

export async function deleteStudent(id: string): Promise<void> {
  await fetch(`${API_URL}/${id}`, { method: "DELETE" });
}
