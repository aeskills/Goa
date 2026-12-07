import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { SearchableSelect } from '../components/SearchableSelect.js';
import { toast } from '../components/Toast.js';
import { credentialsService } from '../services/credentialsService.js';
import { downloadMultiSheetXlsx } from '../utils/xlsxWriter.js';
import { trackEvent } from '../utils/analytics.js';

const ALL_GRADES = [4, 5, 6, 7, 8, 9, 10, 11, 12];

function sanitizeFilePart(str) {
  return String(str || '')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function getSortedGrades(gradeSet) {
  return ALL_GRADES.filter((g) => gradeSet.has(g));
}

function buildWorkbookFilename(district, schoolName, sortedGrades) {
  const base = `${sanitizeFilePart(district)}_${sanitizeFilePart(schoolName)}`;
  if (sortedGrades.length === ALL_GRADES.length) {
    return `${base}_All_Classes_Student_Credentials.xlsx`;
  }
  if (sortedGrades.length === 1) {
    return `${base}_Class_${sortedGrades[0]}_Student_Credentials.xlsx`;
  }
  return `${base}_Classes_${sortedGrades.join('_')}_Student_Credentials.xlsx`;
}

function formatTabsSummary(sortedGrades) {
  if (sortedGrades.length === 0) return 'No classes selected';
  if (sortedGrades.length === ALL_GRADES.length) return '9 Tabs: Class 4 – Class 12';
  if (sortedGrades.length === 1) return `1 Tab: Class ${sortedGrades[0]}`;
  return `${sortedGrades.length} Tabs: ${sortedGrades.map((g) => `Class ${g}`).join(', ')}`;
}

export default function renderEducatorIdDump({ standalone = false } = {}) {
  let selectedDistrict = 'North Goa';
  let selectedSchool = null;
  // Start with no classes pre-selected — let the teacher pick specific classes or click "Select All Classes (4–12)".
  const selectedGrades = new Set();

  const header = standalone
    ? h('section', { class: 'page-header credentials-hero-heading' },
        h('h1', { class: 'page-title credentials-hero-title' }, 'Student Credentials'),
        h('span', { class: 'credentials-hero-accent', 'aria-hidden': 'true' }))
    : h('div', { class: 'section-heading-wrap credentials-hero-heading' },
        h('h1', { class: 'section-title credentials-hero-title' }, 'Student Credentials'),
        h('span', { class: 'credentials-hero-accent', 'aria-hidden': 'true' }));

  const messageArea = h('div', { class: 'flow-message', hidden: true });

  function showMessage(text, type = 'info') {
    messageArea.hidden = false;
    messageArea.className = `flow-message is-${type}`;
    messageArea.replaceChildren(
      icon(type === 'error' ? 'alert-circle' : type === 'success' ? 'check-circle' : 'info', { size: 18 }),
      h('span', null, text),
    );
  }

  function clearMessage() {
    messageArea.hidden = true;
    messageArea.replaceChildren();
  }

  /* --------------------------------------------------------------------------
   * STEP 1: DISTRICT (NORTH GOA / SOUTH GOA)
   * ----------------------------------------------------------------------- */
  const districtCounts = { 'North Goa': '270 Schools', 'South Goa': '309 Schools' };
  const districtButtons = new Map();

  const districtGroup = h('div', { class: 'district-pill-group', role: 'radiogroup', 'aria-label': 'Select District for Student Credentials' },
    ...['North Goa', 'South Goa'].map((dist) => {
      const btn = h('button', {
        type: 'button',
        class: `district-pill-btn ${dist === selectedDistrict ? 'is-selected' : ''}`,
        role: 'radio',
        'aria-checked': dist === selectedDistrict ? 'true' : 'false',
        onClick: () => selectDistrict(dist),
      },
      icon('map-pin', { size: 18, cls: 'district-pill-icon' }),
      h('span', { class: 'district-pill-name' }, dist),
      h('span', { class: 'district-pill-count' }, districtCounts[dist]));
      districtButtons.set(dist, btn);
      return btn;
    }),
  );

  const step1Block = h('div', { class: 'cred-step-block' },
    h('div', { class: 'cred-step-header' },
      h('span', { class: 'cred-step-badge' }, '1'),
      h('div', null,
        h('h4', { class: 'cred-step-title' }, 'Select District'),
        h('p', { class: 'cred-step-desc' }, 'Choose North Goa or South Goa to view schools in your district.'))),
    districtGroup);

  /* --------------------------------------------------------------------------
   * STEP 2: SCHOOL SEARCHABLE DROPDOWN
   * ----------------------------------------------------------------------- */
  const schoolSummary = h('div', { class: 'selected-school-summary', hidden: true });

  const schoolSelectApi = SearchableSelect({
    id: 'educator-school-creds-select',
    label: 'School',
    placeholder: 'Type your school name or UDISE code (e.g. Mae De Deus, Govt HS)...',
    emptyText: 'No school found in this district. Check spelling or switch district.',
    minChars: 0,
    async fetchOptions(query) {
      clearMessage();
      const schools = await credentialsService.getSchools(selectedDistrict, query);
      return schools.map((s) => ({
        value: s.id,
        label: s.name,
        meta: `${s.district}${s.block ? ` • ${s.block}` : ''}${s.udise ? ` • UDISE: ${s.udise}` : ''}`,
        data: s,
      }));
    },
    onSelect(option) {
      selectedSchool = option.data;
      clearMessage();
      renderSchoolSummary();
      updateDownloadPreview();
    },
  });

  function renderSchoolSummary() {
    if (!selectedSchool) {
      schoolSummary.hidden = true;
      return;
    }
    schoolSummary.hidden = false;
    schoolSummary.replaceChildren(
      h('div', { class: 'summary-pill' },
        icon('check-circle', { size: 16, cls: 'summary-check-icon' }),
        h('span', null,
          h('strong', null, selectedSchool.name),
          ` (${selectedSchool.district})`),
        h('button', {
          type: 'button',
          class: 'summary-clear-btn',
          'aria-label': 'Change school',
          onClick: () => {
            selectedSchool = null;
            schoolSelectApi.clear({ focus: true });
            renderSchoolSummary();
            updateDownloadPreview();
          },
        }, 'Change')),
    );
  }

  const step2Block = h('div', { class: 'cred-step-block' },
    h('div', { class: 'cred-step-header' },
      h('span', { class: 'cred-step-badge' }, '2'),
      h('div', null,
        h('h4', { class: 'cred-step-title' }, 'Select Your School'),
        h('p', { class: 'cred-step-desc' }, 'Search from all 579 schools across Goa.'))),
    schoolSelectApi.el,
    schoolSummary);

  /* --------------------------------------------------------------------------
   * STEP 3: SELECT CLASSES (SELECT ALL OR MULTI-SELECT CLASS 4–12)
   * ----------------------------------------------------------------------- */
  const gradeButtons = new Map();
  const countBadge = h('span', { class: 'class-count-badge' }, 'All 9 Classes');

  const selectAllBtn = h('button', {
    type: 'button',
    class: 'select-all-classes-btn',
    'aria-pressed': 'false',
    onClick: () => {
      clearMessage();
      if (selectedGrades.size === ALL_GRADES.length) {
        selectedGrades.clear();
      } else {
        ALL_GRADES.forEach((g) => selectedGrades.add(g));
      }
      syncClassUi();
    },
  },
  h('span', { class: 'class-check-box', 'aria-hidden': 'true' }, '✓'),
  h('span', null, 'Select All Classes (4–12)'));

  const clearClassesBtn = h('button', {
    type: 'button',
    class: 'clear-classes-btn',
    hidden: true,
    onClick: () => {
      clearMessage();
      selectedGrades.clear();
      syncClassUi();
    },
  }, 'Clear');

  const gradeGrid = h('div', {
    class: 'multi-grade-grid',
    role: 'group',
    'aria-label': 'Select one, multiple, or all classes from Class 4 to Class 12',
  },
  ...ALL_GRADES.map((g) => {
    const btn = h('button', {
      type: 'button',
      class: 'grade-pill-btn multi-grade-pill',
      'aria-pressed': 'false',
      onClick: () => {
        clearMessage();
        if (selectedGrades.has(g)) selectedGrades.delete(g);
        else selectedGrades.add(g);
        syncClassUi();
      },
    },
    h('span', { class: 'grade-check-dot', 'aria-hidden': 'true' }, '✓'),
    h('span', null, `Class ${g}`));
    gradeButtons.set(g, btn);
    return btn;
  }));

  function syncClassUi() {
    const count = selectedGrades.size;
    const allSelected = count === ALL_GRADES.length;

    selectAllBtn.classList.toggle('is-selected', allSelected);
    selectAllBtn.setAttribute('aria-pressed', allSelected ? 'true' : 'false');
    clearClassesBtn.hidden = count === 0;

    if (allSelected) {
      countBadge.textContent = 'All 9 Classes Selected';
      countBadge.className = 'class-count-badge is-all';
      countBadge.hidden = false;
    } else if (count === 0) {
      countBadge.textContent = '0 Selected';
      countBadge.className = 'class-count-badge is-empty';
      countBadge.hidden = true;
    } else if (count === 1) {
      const only = getSortedGrades(selectedGrades)[0];
      countBadge.textContent = `Class ${only} Selected`;
      countBadge.className = 'class-count-badge is-partial';
      countBadge.hidden = false;
    } else {
      countBadge.textContent = `${count} Classes Selected`;
      countBadge.className = 'class-count-badge is-partial';
      countBadge.hidden = false;
    }

    gradeButtons.forEach((btn, g) => {
      const active = selectedGrades.has(g);
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    updateDownloadPreview();
  }

  const step3Block = h('div', { class: 'cred-step-block cred-step-span-full' },
    h('div', { class: 'class-step-top-row' },
      h('div', { class: 'cred-step-header', style: { marginBottom: 0 } },
        h('span', { class: 'cred-step-badge' }, '3'),
        h('div', null,
          h('h4', { class: 'cred-step-title' }, 'Select Classes (Single, Multiple, or All)'),
          h('p', { class: 'cred-step-desc' }, 'Click individual classes to pick specific grades, or use Select All for the entire school.'))),
      h('div', { class: 'class-select-controls' },
        countBadge,
        selectAllBtn,
        clearClassesBtn)),
    gradeGrid);

  /* --------------------------------------------------------------------------
   * STEP 4: DOWNLOAD EXCEL (.XLSX) WITH CLASSWISE TABS (ONLY ID & PASSWORD)
   * ----------------------------------------------------------------------- */
  const filePreviewText = h('span', { class: 'dump-file-preview-name' }, 'Select your school to prepare Excel workbook (9 Tabs: Class 4 – Class 12)');

  const downloadBtn = h('button', {
    type: 'button',
    class: 'btn btn-primary btn-pill get-credentials-btn',
    onClick: handleDownloadExcel,
  }, icon('key', { size: 16 }), h('span', null, 'Download Student Credentials (.xlsx)'));

  const resetBtn = h('button', {
    type: 'button',
    class: 'btn btn-secondary btn-pill roll-reset-btn',
    onClick: resetForm,
  }, icon('rotate-ccw', { size: 15 }), 'Reset');

  function updateDownloadPreview() {
    const sorted = getSortedGrades(selectedGrades);
    const tabsText = formatTabsSummary(sorted);

    if (selectedSchool && sorted.length > 0) {
      const filename = buildWorkbookFilename(selectedSchool.district, selectedSchool.name, sorted);
      filePreviewText.textContent = `${filename}  (${tabsText})`;
      filePreviewText.classList.add('is-ready');
    } else if (!selectedSchool && sorted.length === 0) {
      filePreviewText.textContent = 'Select your school and classes (or Select All) to prepare Excel workbook';
      filePreviewText.classList.remove('is-ready');
    } else if (sorted.length === 0) {
      filePreviewText.textContent = 'Select one or more classes (or Select All) in Step 3 to prepare Excel workbook';
      filePreviewText.classList.remove('is-ready');
    } else {
      filePreviewText.textContent = `Select your school in Step 2 to prepare Excel workbook (${tabsText})`;
      filePreviewText.classList.remove('is-ready');
    }
  }

  const step4Block = h('div', { class: 'cred-step-block cred-step-span-full' },
    h('div', { class: 'cred-step-header' },
      h('span', { class: 'cred-step-badge' }, '4'),
      h('div', null,
        h('h4', { class: 'cred-step-title' }, 'Download Student Credentials (Excel)'),
        h('p', { class: 'cred-step-desc' }, 'Exports one Excel (.xlsx) workbook with a separate tab for each selected class — containing strictly Student ID and Password columns.'))),
    h('div', { class: 'roll-input-row dump-action-row' },
      h('div', { class: 'dump-file-preview', title: 'Generated Excel workbook filename' }, filePreviewText),
      h('div', { class: 'roll-actions-wrap' },
        downloadBtn,
        resetBtn)));

  /* --------------------------------------------------------------------------
   * LOGIC: DISTRICT SWITCH, RESET & GENERATE MULTI-TAB EXCEL (.XLSX)
   * ----------------------------------------------------------------------- */
  function selectDistrict(dist) {
    if (dist === selectedDistrict) return;
    selectedDistrict = dist;
    selectedSchool = null;
    clearMessage();

    districtButtons.forEach((btn, key) => {
      const isSelected = key === dist;
      btn.classList.toggle('is-selected', isSelected);
      btn.setAttribute('aria-checked', isSelected ? 'true' : 'false');
    });

    schoolSelectApi.clear({ focus: false });
    renderSchoolSummary();
    updateDownloadPreview();
  }

  function resetForm() {
    selectedSchool = null;
    selectedGrades.clear();
    clearMessage();
    renderSchoolSummary();
    schoolSelectApi.clear({ focus: false });
    syncClassUi();
    toast('Selection reset.', 'info');
  }

  async function handleDownloadExcel() {
    clearMessage();

    if (!selectedSchool) {
      showMessage('Please select your school first (Step 2).', 'error');
      schoolSelectApi.el.querySelector('input')?.focus();
      return;
    }

    const sorted = getSortedGrades(selectedGrades);
    if (sorted.length === 0) {
      showMessage('Please select at least one class in Step 3 (or click "Select All Classes").', 'error');
      return;
    }

    downloadBtn.disabled = true;
    const origHtml = downloadBtn.innerHTML;
    downloadBtn.textContent = 'Generating Excel…';

    try {
      const wb = await credentialsService.getSchoolCredentialsWorkbook({
        schoolId: selectedSchool.id,
        grades: sorted,
      });

      const filename = buildWorkbookFilename(wb.district, wb.schoolName, wb.grades || sorted);
      downloadMultiSheetXlsx(filename, wb.sheets);

      trackEvent('credentials_excel_downloaded', {
        district: wb.district || selectedDistrict,
        classes_count: sorted.length,
        all_classes: sorted.length === ALL_GRADES.length,
      });

      const label = wb.sheets.length === 1
        ? `1 tab: ${wb.sheets[0].name}`
        : `${wb.sheets.length} class tabs: ${wb.sheets[0].name} – ${wb.sheets[wb.sheets.length - 1].name}`;

      showMessage(
        `Downloaded ${filename} (${label}, ${wb.totalStudents} student IDs & passwords).`,
        'success',
      );
      toast(`Downloaded ${filename}`, 'success');
    } catch (err) {
      const msg = err?.userMessage || 'Unable to generate the Excel workbook right now. Please try again.';
      showMessage(msg, 'error');
    } finally {
      downloadBtn.disabled = false;
      downloadBtn.innerHTML = origHtml;
    }
  }

  // Initialize dynamic count badge & preview
  syncClassUi();

  const credsCard = h('div', { class: 'card credentials-card standalone-credentials-card' },
    messageArea,
    h('div', { class: 'cred-steps-flow' },
      step1Block,
      step2Block,
      step3Block,
      step4Block),
    h('div', { class: 'privacy-note' },
      icon('lock', { size: 18, cls: 'privacy-note-icon' }),
      h('span', null, 'Each selected class tab contains strictly Student ID and Password columns — no other student information is included.')));

  return h('section', { class: 'credentials-section educator-id-dump-view', id: 'student-id-dump' },
    header,
    credsCard);
}
