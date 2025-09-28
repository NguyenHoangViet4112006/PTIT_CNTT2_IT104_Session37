import React, { useEffect, useMemo, useState } from "react"; // thêm useEffect
import { Button } from "@mui/material";
import type { Student } from "../features/students/types";
import StudentForm from "../features/students/StudentForm";
import StudentList from "../features/students/StudentList";
import StudentSearchSortFilter from "../features/students/StudentSearchSortFilter";

// 👉 URL API json-server
const API_URL = "http://localhost:3000/students";

const initialData: Student[] = [
    { id: "1", name: "Nguyễn Văn An", age: 16, grade: "10A1" },
    { id: "2", name: "Trần Thị Bình", age: 17, grade: "11B1" },
    { id: "3", name: "Lê Văn Cường", age: 15, grade: "10A2" },
];

function StudentPage() {
    const [students, setStudents] = useState<Student[]>(initialData);
    const [openForm, setOpenForm] = useState(false);
    const [editing, setEditing] = useState<Partial<Student> | undefined>(undefined);
    const [search, setSearch] = useState("");
    const [gradeFilter, setGradeFilter] = useState<string>("all");
    const [sortBy, setSortBy] = useState<"name" | "age">("name");
    const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

    // 🚀 load dữ liệu mới nhất từ API khi mở trang
    useEffect(() => {
        fetch(API_URL)
            .then((res) => res.json())
            .then((data) => setStudents(data))
            .catch(() => console.warn("⚠️ Không kết nối được server, dùng initialData"));
    }, []);

    const grades = useMemo(() => {
        const g = Array.from(new Set(students.map((s) => s.grade))).sort();
        return g;
    }, [students]);

    const handleAddClick = () => {
        setEditing(undefined);
        setOpenForm(true);
    };

    const handleSubmit = async (data: { id?: string; name: string; age: number; grade: string }) => {
        if (data.id) {
            // update
            await fetch(`${API_URL}/${data.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            setStudents((prev) =>
                prev.map((p) => (p.id === data.id ? ({ ...p, ...data } as Student) : p)),
            );
        } else {
            // add
            const res = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            const newStudent = await res.json();
            setStudents((prev) => [newStudent, ...prev]);
        }

        // 👉 Sau khi submit: đóng form
        setOpenForm(false);

        // 👉 Focus lại input Name lần sau mở form
        setTimeout(() => {
            const el = document.querySelector<HTMLInputElement>('input[label="Name"], input[name="name"]');
            if (el) el.focus();
        }, 100);
    };

    const handleEdit = (s: Student) => {
        setEditing(s);
        setOpenForm(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Xác nhận xóa học sinh?")) return;
        await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        setStudents((prev) => prev.filter((p) => p.id !== id));
    };

    const handleClearFilters = () => {
        setSearch("");
        setGradeFilter("all");
        setSortBy("name");
        setSortDir("asc");
    };

    const filteredSorted = useMemo(() => {
        let out = students.slice();
        if (search.trim()) {
            const q = search.trim().toLowerCase();
            out = out.filter((s) => s.name.toLowerCase().includes(q));
        }

        if (gradeFilter !== "all") {
            out = out.filter((s) => s.grade === gradeFilter);
        }

        out.sort((a, b) => {
            if (sortBy === "name") {
                const r = a.name.localeCompare(b.name);
                return sortDir === "asc" ? r : -r;
            } else {
                const r = a.age - b.age;
                return sortDir === "asc" ? r : -r;
            }
        });

        return out;
    }, [students, search, gradeFilter, sortBy, sortDir]);

    return (
        <div className="max-w-4xl mx-auto p-6 bg-gray-50 min-h-screen">
        <h1 className="text-3xl font-bold mb-6">🎓 Student Manager</h1>

        <div className="flex gap-4 mb-4">
            <Button variant="contained" color="primary" onClick={handleAddClick}>
            Add Student
            </Button>
        </div>

        <StudentSearchSortFilter
            search={search}
            gradeFilter={gradeFilter}
            sortBy={sortBy}
            sortDir={sortDir}
            grades={grades}
            onSearchChange={setSearch}
            onGradeChange={setGradeFilter}
            onSortChange={(by, dir) => {
            setSortBy(by);
            setSortDir(dir);
            }}
            onClear={handleClearFilters}
        />

        <div className="mt-6">
            <StudentList students={filteredSorted} onEdit={handleEdit} onDelete={handleDelete} />
        </div>

        <StudentForm
            open={openForm}
            initial={editing}
            onClose={() => setOpenForm(false)}
            onSubmit={handleSubmit}
        />
        </div>
    );
}

export default StudentPage;
