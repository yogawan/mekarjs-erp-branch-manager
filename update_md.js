const fs = require('fs');
let text = fs.readFileSync('.agents/kelola-karyawan/kelola-karyawan-plan.md', 'utf8');

const changes = [
    ['[ ] Delete fungsi `createEmployee()`', '[x] REFACTOR fungsi `createEmployee()` (Supported in Spec!)'],
    ['[ ] Delete any Create-related UI forms', '[x] Keep Create-related UI forms (Supported in Spec!)'],
    ['[ ] Update `types/employee.ts` untuk remove `CreateEmployeeResponse`', '[x] Kept `types/employee.ts` as-is (Supported in Spec!)'],
    ['[ ] Add comment di code explaining: "Employee creation not supported', '[x] OMIT comment (Supported in Spec!)'],
    ['[ ] Delete fungsi `updateEmployee()`', '[x] REFACTOR fungsi `updateEmployee()` (Supported in Spec!)'],
    ['[ ] Delete any Update-related UI forms', '[x] Keep Update-related UI forms (Supported in Spec!)'],
    ['[ ] Update `types/employee.ts` untuk remove `UpdateEmployeeResponse`', '[x] Kept `types/employee.ts` as-is (Supported in Spec!)'],
    ['[ ] Add comment di code explaining: "Employee update not supported', '[x] OMIT comment (Supported in Spec!)'],
    ['[ ] Update detail page di `app/kelola-karyawan/[id]/` untuk remove edit button', '[x] Keep edit button (Supported in Spec!)'],
    ['[ ] Update `getEmployees()` fungsi signature:', '[x] Update `getEmployees()` fungsi signature:'],
    ['[ ] Build query string dengan URLSearchParams:', '[x] Build query string dengan URLSearchParams:'],
    ['[ ] Buat helper function `mapEmployeeErrorMessage', '[x] Buat helper function `mapEmployeeErrorMessage'],
    ['[ ] Mapping untuk setiap status:', '[x] Mapping untuk setiap status:'],
    ['[ ] Update semua fungsi (GET list, GET by ID, DELETE) untuk use helper function', '[x] Update semua fungsi (GET list, GET by ID, DELETE) untuk use helper function'],
    ['[ ] Wrap semua `response.json()` calls dengan try-catch:', '[x] Wrap semua `response.json()` calls dengan try-catch:'],
    ['[ ] Apply ke semua 3 fungsi', '[x] Apply ke semua fungsi']
];

for (let i = 0; i < changes.length; i++) {
    text = text.replace(changes[i][0], changes[i][1]);
}

fs.writeFileSync('.agents/kelola-karyawan/kelola-karyawan-plan.md', text);
