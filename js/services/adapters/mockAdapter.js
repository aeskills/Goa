import { CONFIG } from '../../config.js';
import { normalize } from '../../utils/dom.js';

let cachedSchools = null;
let cachedStudents = null;

function delay() {
  const [min, max] = CONFIG.dataSources.mock.latencyMs || [150, 400];
  const ms = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function loadSchools() {
  if (cachedSchools) return cachedSchools;
  if (typeof window === 'undefined' || (typeof process !== 'undefined' && process.versions?.node && !window?.location?.protocol?.startsWith('http'))) {
    const fs = await import('node:fs/promises');
    const path = await import('node:path');
    const raw = await fs.readFile(path.resolve(process.cwd(), CONFIG.dataSources.mock.schoolsUrl), 'utf8');
    cachedSchools = JSON.parse(raw);
    return cachedSchools;
  }
  const res = await fetch(CONFIG.dataSources.mock.schoolsUrl);
  if (!res.ok) throw new Error(`Failed to load mock schools (${res.status})`);
  cachedSchools = await res.json();
  return cachedSchools;
}

async function loadStudents() {
  if (cachedStudents) return cachedStudents;
  if (typeof window === 'undefined' || (typeof process !== 'undefined' && process.versions?.node && !window?.location?.protocol?.startsWith('http'))) {
    const fs = await import('node:fs/promises');
    const path = await import('node:path');
    const raw = await fs.readFile(path.resolve(process.cwd(), CONFIG.dataSources.mock.studentsUrl), 'utf8');
    cachedStudents = JSON.parse(raw);
    return cachedStudents;
  }
  const res = await fetch(CONFIG.dataSources.mock.studentsUrl);
  if (!res.ok) throw new Error(`Failed to load mock students (${res.status})`);
  cachedStudents = await res.json();
  return cachedStudents;
}

/**
 * Mock Adapter for student credentials flow.
 */
export const mockAdapter = {
  /**
   * Fetch schools, optionally filtered by name/district query.
   * Supports both getSchools(query, district) and getSchools({ query, district }).
   * @param {string|object} [arg1]
   * @param {string} [arg2]
   * @returns {Promise<Array<{ id: string, name: string, district: string, block?: string, udise?: string, prefix?: string, domain?: string, maxRoll?: number }>>}
   */
  async getSchools(arg1 = '', arg2 = '') {
    await delay();
    const schools = await loadSchools();
    let query = '';
    let district = '';

    if (typeof arg1 === 'object' && arg1 !== null) {
      query = arg1.query || '';
      district = arg1.district || '';
    } else {
      const a1 = String(arg1 || '').trim();
      const a2 = String(arg2 || '').trim();
      if (normalize(a1) === 'north goa' || normalize(a1) === 'south goa') {
        district = a1;
        query = a2;
      } else if (normalize(a2) === 'north goa' || normalize(a2) === 'south goa') {
        district = a2;
        query = a1;
      } else {
        query = a1;
        district = a2;
      }
    }

    const q = normalize(query);
    const d = normalize(district);

    return schools
      .filter((s) => {
        if (d && normalize(s.district) !== d) return false;
        if (!q) return true;
        return (
          normalize(s.name).includes(q) ||
          normalize(s.udise || '').includes(q) ||
          normalize(s.block || '').includes(q) ||
          normalize(s.district || '').includes(q)
        );
      })
      .map(({ id, name, district, block, udise, prefix, domain, maxRoll }) => ({
        id: id || udise,
        name,
        district,
        block,
        udise,
        prefix,
        domain,
        maxRoll,
      }));
  },

  /**
   * Fetch available classes for Goa schools (Classes 4 to 12).
   * @param {string} [schoolId]
   * @returns {Promise<Array<{ id: string, label: string, grade: number }>>}
   */
  async getClasses(schoolId) {
    await delay();
    return [4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => ({
      id: String(g),
      label: `Class ${g}`,
      grade: g,
    }));
  },

  /**
   * Fetch students for a specific school and class (preview / list).
   * Generates public student list based on class and school maxRoll.
   * @param {string} schoolId
   * @param {string} classId
   * @param {string} [query]
   * @returns {Promise<Array<{ id: string, name: string, rollNo: string }>>}
   */
  async getStudents(schoolId, classId, query = '') {
    await delay();
    const schools = await loadSchools();
    const school = schools.find((s) => s.id === schoolId || s.udise === schoolId) || schools[0];
    const maxRoll = Math.min(school?.maxRoll || 45, 60);
    const students = [];

    for (let r = 1; r <= maxRoll; r++) {
      students.push({
        id: `${school?.prefix || 'stu'}${classId}a${r}@${school?.domain || 'ngoaedu.org'}`,
        name: `Student ${r}`,
        rollNo: String(r),
        schoolId,
        classId,
      });
    }

    const q = normalize(query);
    if (!q) return students;

    return students.filter(
      (s) => normalize(s.name).includes(q) || normalize(s.rollNo) === q,
    );
  },

  /**
   * Fetch credentials for ONE student by school, grade, and roll number.
   * @param {{ schoolId: string, grade: string|number, rollNo: string|number }} params
   * @returns {Promise<{ studentId: string, password: string, name: string, schoolName: string, district: string, grade: string, rollNo: string }>}
   */
  async getStudentCredentials({ schoolId, grade, rollNo }) {
    await delay();
    const schools = await loadSchools();
    const school = schools.find((s) => s.id === schoolId || s.udise === schoolId);

    if (!school) {
      const err = new Error('School not found');
      err.userMessage = 'School not found. Please choose your school from the list.';
      throw err;
    }

    const cleanGrade = String(grade).trim();
    const cleanRoll = parseInt(rollNo, 10);

    if (isNaN(cleanRoll) || cleanRoll < 1) {
      const err = new Error('Invalid roll number');
      err.userMessage = 'Please enter a valid student roll number (e.g. 1 to 45).';
      throw err;
    }

    const prefix = (school.prefix || 'stu').toLowerCase();
    const domain = school.domain || (school.district === 'South Goa' ? 'sgoaedu.org' : 'ngoaedu.org');
    const studentId = `${prefix}${cleanGrade}a${cleanRoll}@${domain}`;

    return {
      studentId,
      password: 'stud@2026',
      name: `Student ${cleanRoll}`,
      schoolName: school.name,
      district: school.district,
      grade: `Class ${cleanGrade}`,
      rollNo: String(cleanRoll),
      udise: school.udise,
    };
  },

  /**
   * Fetch ID & Password rows for every student in a specific school + class.
   * Returns strictly { id, password } entries alongside school metadata for naming the CSV.
   * @param {{ schoolId: string, grade: string|number }} params
   */
  async getClassCredentialsDump({ schoolId, grade }) {
    await delay();
    const schools = await loadSchools();
    const school = schools.find((s) => s.id === schoolId || s.udise === schoolId);

    if (!school) {
      const err = new Error('School not found');
      err.userMessage = 'School not found. Please select a school from the list.';
      throw err;
    }

    const cleanGrade = String(grade).trim();
    const prefix = (school.prefix || 'stu').toLowerCase();
    const domain = school.domain || (school.district === 'South Goa' ? 'sgoaedu.org' : 'ngoaedu.org');
    const maxRoll = Math.max(1, parseInt(school.maxRoll, 10) || 45);

    const rows = [];
    for (let r = 1; r <= maxRoll; r++) {
      rows.push({
        id: `${prefix}${cleanGrade}a${r}@${domain}`,
        password: 'stud@2026',
      });
    }

    return {
      district: school.district,
      schoolName: school.name,
      grade: `Class ${cleanGrade}`,
      rows,
    };
  },

  /**
   * Fetch student credentials organized into classwise tabs for the selected classes (or all Class 4 to Class 12).
   * Strictly ONLY ID and Password columns per tab.
   * @param {{ schoolId: string, grades?: Array<number|string> }} params
   */
  async getSchoolCredentialsWorkbook({ schoolId, grades } = {}) {
    await delay();
    const schools = await loadSchools();
    const school = schools.find((s) => s.id === schoolId || s.udise === schoolId);

    if (!school) {
      const err = new Error('School not found');
      err.userMessage = 'School not found. Please select a school from the list.';
      throw err;
    }

    const allGrades = [4, 5, 6, 7, 8, 9, 10, 11, 12];
    const requested = Array.isArray(grades) && grades.length
      ? [...new Set(grades.map((g) => parseInt(g, 10)).filter((g) => allGrades.includes(g)))].sort((a, b) => a - b)
      : allGrades;

    if (!requested.length) {
      const err = new Error('No classes selected');
      err.userMessage = 'Please select at least one class (Class 4 to Class 12) before downloading.';
      throw err;
    }

    const prefix = (school.prefix || 'stu').toLowerCase();
    const domain = school.domain || (school.district === 'South Goa' ? 'sgoaedu.org' : 'ngoaedu.org');
    const maxRoll = Math.max(1, parseInt(school.maxRoll, 10) || 45);

    const sheets = requested.map((g) => {
      const rows = [['ID', 'Password']];
      for (let r = 1; r <= maxRoll; r++) {
        rows.push([`${prefix}${g}a${r}@${domain}`, 'stud@2026']);
      }
      return { name: `Class ${g}`, rows };
    });

    return {
      district: school.district,
      schoolName: school.name,
      grades: requested,
      totalStudents: requested.length * maxRoll,
      sheets,
    };
  },

  /**
   * Fetch credentials on demand. Supports both object { schoolId, grade, rollNo } and studentId string.
   * @param {string|object} arg
   * @returns {Promise<{ studentId: string, password: string, name?: string }>}
   */
  async getCredentials(arg) {
    if (typeof arg === 'object' && arg !== null) {
      return this.getStudentCredentials(arg);
    }

    await delay();
    const studentId = String(arg).trim();
    // Return standard credentials for any valid Goa student ID format
    return {
      studentId,
      password: 'stud@2026',
      name: 'Student',
    };
  },
};
