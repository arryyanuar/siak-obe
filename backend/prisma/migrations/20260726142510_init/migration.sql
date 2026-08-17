-- CreateTable
CREATE TABLE "roles" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "description" TEXT
);

-- CreateTable
CREATE TABLE "users" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "roleId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "users_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "roles" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "dosen" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nidn" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    CONSTRAINT "dosen_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "mahasiswa" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nim" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "cohortYear" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    CONSTRAINT "mahasiswa_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "mata_kuliah" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "credits" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "kelas" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "mataKuliahId" INTEGER NOT NULL,
    "dosenId" INTEGER NOT NULL,
    "semester" TEXT NOT NULL,
    CONSTRAINT "kelas_mataKuliahId_fkey" FOREIGN KEY ("mataKuliahId") REFERENCES "mata_kuliah" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "kelas_dosenId_fkey" FOREIGN KEY ("dosenId") REFERENCES "dosen" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "krs" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "mahasiswaId" INTEGER NOT NULL,
    "kelasId" INTEGER NOT NULL,
    CONSTRAINT "krs_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "krs_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "cpl" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT NOT NULL,
    "description" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "cpmk" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "cplId" INTEGER NOT NULL,
    "mataKuliahId" INTEGER NOT NULL,
    CONSTRAINT "cpmk_cplId_fkey" FOREIGN KEY ("cplId") REFERENCES "cpl" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "cpmk_mataKuliahId_fkey" FOREIGN KEY ("mataKuliahId") REFERENCES "mata_kuliah" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "sub_cpmk" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "weight" REAL NOT NULL,
    "cpmkId" INTEGER NOT NULL,
    CONSTRAINT "sub_cpmk_cpmkId_fkey" FOREIGN KEY ("cpmkId") REFERENCES "cpmk" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "instrumen_penilaian" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "aikenValidity" REAL,
    "isValid" BOOLEAN NOT NULL DEFAULT false,
    "subCpmkId" INTEGER NOT NULL,
    CONSTRAINT "instrumen_penilaian_subCpmkId_fkey" FOREIGN KEY ("subCpmkId") REFERENCES "sub_cpmk" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "nilai_mahasiswa" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "score" REAL NOT NULL,
    "mahasiswaId" INTEGER NOT NULL,
    "instrumenPenilaianId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "nilai_mahasiswa_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "nilai_mahasiswa_instrumenPenilaianId_fkey" FOREIGN KEY ("instrumenPenilaianId") REFERENCES "instrumen_penilaian" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "dim_student" (
    "student_key" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "mahasiswaId" INTEGER NOT NULL,
    "nim" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "cohortYear" INTEGER NOT NULL,
    CONSTRAINT "dim_student_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "dim_curriculum" (
    "curriculum_key" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "cplId" INTEGER NOT NULL,
    "cplCode" TEXT NOT NULL,
    CONSTRAINT "dim_curriculum_cplId_fkey" FOREIGN KEY ("cplId") REFERENCES "cpl" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "dim_instrument" (
    "instrument_key" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "instrumenPenilaianId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "subCpmkCode" TEXT NOT NULL,
    "cpmkCode" TEXT NOT NULL,
    CONSTRAINT "dim_instrument_instrumenPenilaianId_fkey" FOREIGN KEY ("instrumenPenilaianId") REFERENCES "instrumen_penilaian" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "fact_student_achievements" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "student_key" INTEGER NOT NULL,
    "curriculum_key" INTEGER NOT NULL,
    "instrument_key" INTEGER NOT NULL,
    "raw_score" REAL NOT NULL,
    "weighted_score" REAL NOT NULL,
    "achieved_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "fact_student_achievements_student_key_fkey" FOREIGN KEY ("student_key") REFERENCES "dim_student" ("student_key") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "fact_student_achievements_curriculum_key_fkey" FOREIGN KEY ("curriculum_key") REFERENCES "dim_curriculum" ("curriculum_key") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "fact_student_achievements_instrument_key_fkey" FOREIGN KEY ("instrument_key") REFERENCES "dim_instrument" ("instrument_key") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "roles_name_key" ON "roles"("name");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "dosen_nidn_key" ON "dosen"("nidn");

-- CreateIndex
CREATE UNIQUE INDEX "dosen_userId_key" ON "dosen"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "mahasiswa_nim_key" ON "mahasiswa"("nim");

-- CreateIndex
CREATE UNIQUE INDEX "mahasiswa_userId_key" ON "mahasiswa"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "mata_kuliah_code_key" ON "mata_kuliah"("code");

-- CreateIndex
CREATE UNIQUE INDEX "cpl_code_key" ON "cpl"("code");

-- CreateIndex
CREATE UNIQUE INDEX "dim_student_mahasiswaId_key" ON "dim_student"("mahasiswaId");

-- CreateIndex
CREATE UNIQUE INDEX "dim_curriculum_cplId_key" ON "dim_curriculum"("cplId");

-- CreateIndex
CREATE UNIQUE INDEX "dim_instrument_instrumenPenilaianId_key" ON "dim_instrument"("instrumenPenilaianId");
