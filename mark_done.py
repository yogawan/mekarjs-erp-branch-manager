file_path = ".agents/kelola-karyawan/presensi/presensi-plan.md"
with open(file_path, "r", encoding="utf-8") as f:
    text = f.read()

changes = [
    ("[ ] Buat file baru: `types/employeeAttendance.ts`", "[x] Buat file baru: `types/employeeAttendance.ts`"),
    ("[ ] Define interfaces:", "[x] Define interfaces:"),
    ("[ ] Buat file baru: `lib/actions/employeeAttendance.ts`", "[x] Buat file baru: `lib/actions/employeeAttendance.ts`"),
    ("[ ] Implement function `getEmployeeAttendances(filters?: GetAttendanceFilters)`:", "[x] Implement function `getEmployeeAttendances(filters?: GetAttendanceFilters)`:"),
    ("[ ] Implement function `createEmployeeAttendance(data: CreateAttendanceRequest)`:", "[x] Implement function `createEmployeeAttendance(data: CreateAttendanceRequest)`:"),
    ("[ ] Implement function `deleteEmployeeAttendance(id: string)`:", "[x] Implement function `deleteEmployeeAttendance(id: string)`:"),
    ("[ ] Status code specific error handling untuk setiap function:", "[x] Status code specific error handling untuk setiap function:"),
    ("[ ] Wrap setiap `response.json()` dalam try-catch:", "[x] Wrap setiap `response.json()` dalam try-catch:"),
    ("[ ] Throw error dengan context-aware message", "[x] Throw error dengan context-aware message"),
    ("[ ] Buat helper function `mapAttendanceErrorMessage(status: number, errorBody?: any, context?: string): string`", "[x] Buat helper function `mapAttendanceErrorMessage(...)`"),
    ("[ ] Map setiap status code ke user-friendly message", "[x] Map setiap status code ke user-friendly message"),
    ("[ ] Parse error body untuk extract specific validation messages jika available", "[x] Parse error body untuk extract specific validation messages jika available"),
    ("[ ] Use helper di semua server actions", "[x] Use helper di semua server actions"),
]

for old, new_s in changes:
    text = text.replace(old, new_s)
    # Handle regex slightly with regex
    import re
    text = re.sub(r'\[ \] (?=Buat helper function `mapAttendanceErrorMessage)', '[x] ', text)

with open(file_path, "w", encoding="utf-8") as f:
    f.write(text)
