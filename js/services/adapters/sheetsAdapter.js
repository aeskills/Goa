/**
 * ============================================================================
 *  Google Sheets / Apps Script Adapter
 * ============================================================================
 *  This adapter provides the same interface as mockAdapter, allowing seamless
 *  backend transition by setting CONFIG.DATA_SOURCE = 'sheets' in js/config.js.
 *
 *  EXPECTED BACKEND IMPLEMENTATION:
 *  Deploy a Google Apps Script as a Web App (Execute as: "Me", Access: "Anyone").
 *  Endpoint: CONFIG.dataSources.sheets.endpoint
 *
 *  API CONTRACT (Apps Script doGet/doPost dispatcher):
 *  1. Action: getSchools
 *     Request: ?action=getSchools&query=<string>
 *     Response: [{ "id": "sch-001", "name": "Govt High School", "district": "North Goa" }, ...]
 *
 *  2. Action: getClasses
 *     Request: ?action=getClasses&schoolId=<schoolId>
 *     Response: [{ "id": "cls-6", "label": "Class 6" }, ...]
 *
 *  3. Action: getStudents (NO passwords sent!)
 *     Request: ?action=getStudents&schoolId=<schoolId>&classId=<classId>&query=<query>
 *     Response: [{ "id": "STU-001", "name": "Aarav Naik", "rollNo": "1", "admissionNo": "ADM-01" }, ...]
 *
 *  4. Action: getCredentials (Only on individual selection)
 *     Request: ?action=getCredentials&studentId=<studentId>
 *     Response: { "studentId": "STU-001", "password": "...", "name": "Aarav Naik" }
 * ============================================================================
 */

import { CONFIG } from '../../config.js';

async function fetchFromSheets(action, params = {}) {
  const endpoint = CONFIG.dataSources?.sheets?.endpoint;
  if (!endpoint) {
    const err = new Error('Google Sheets endpoint is not configured.');
    err.userMessage = 'Google Sheets connection is not configured yet. Please check js/config.js.';
    throw err;
  }

  const url = new URL(endpoint);
  url.searchParams.set('action', action);
  for (const [key, value] of Object.entries(params)) {
    if (value != null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  }

  const timeoutMs = CONFIG.dataSources?.sheets?.timeoutMs || 15000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`Sheets API returned status ${res.status}`);
    }

    const data = await res.json();
    if (data.error) {
      const err = new Error(data.error);
      err.userMessage = data.userMessage || data.error;
      throw err;
    }
    return data;
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') {
      const timeoutErr = new Error('Connection timed out');
      timeoutErr.userMessage = 'The server took too long to respond. Please check your connection.';
      throw timeoutErr;
    }
    throw err;
  }
}

export const sheetsAdapter = {
  /**
   * Fetch list of schools from Google Sheets.
   */
  async getSchools(query = '') {
    // TODO: Connects to Google Apps Script `getSchools` action.
    return fetchFromSheets('getSchools', { query });
  },

  /**
   * Fetch available classes for school from Google Sheets.
   */
  async getClasses(schoolId) {
    // TODO: Connects to Google Apps Script `getClasses` action.
    return fetchFromSheets('getClasses', { schoolId });
  },

  /**
   * Fetch student list for school and class from Google Sheets.
   * NOTE: Sheet should NOT return password column in this action!
   */
  async getStudents(schoolId, classId, query = '') {
    // TODO: Connects to Google Apps Script `getStudents` action.
    return fetchFromSheets('getStudents', { schoolId, classId, query });
  },

  /**
   * Fetch individual student credentials on demand.
   */
  async getCredentials(studentId) {
    // TODO: Connects to Google Apps Script `getCredentials` action.
    return fetchFromSheets('getCredentials', { studentId });
  },

  /**
   * Fetch credentials for student by school, grade and roll number.
   */
  async getStudentCredentials({ schoolId, grade, rollNo }) {
    // TODO: Connects to Google Apps Script `getStudentCredentials` action.
    return fetchFromSheets('getStudentCredentials', { schoolId, grade, rollNo });
  },
};
