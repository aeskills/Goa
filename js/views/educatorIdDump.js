import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { SearchableSelect } from '../components/SearchableSelect.js';
import { toast } from '../components/Toast.js';
import { credentialsService } from '../services/credentialsService.js';
import { downloadMultiSheetXlsx } from '../utils/xlsxWriter.js';

function sanitizeFilePart(str) {
  return String(str || '')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function buildWorkbookFilename(district, schoolName) {
  return `${sanitizeFilePart(district)}_${sanitizeFilePart(schoolName)}_Student_Credentials.xlsx`;
}

export default function renderEducatorIdDump({ standalone = false } = {}) {
  let selectedDistrict = 'North Goa';
  let selectedSchool = null;

  const header = standalone
    ? h('section', { class: 'page-header' },
        h('span', { class: 'hero-badge' }, 'Student Credentials'),
        h('h1', { class: 'page-title' }, 'Student Credentials'),
        h('p', { class: 'page-lead' }, 'Get student credentials of your school'))
    : h('div', { class: 'section-heading-wrap', style: { textAlign: 'center', marginBottom: '1.25rem' } },
        h('span', { class: 'hero-badge' }, 'Student Credentials'),
        h('h2', { class: 'section-title', style: { fontSize: '1.85rem' } }, 'Student Credentials'),
        h('p', { class: 'section-desc', style: { maxWidth: '640px', margin: '0 auto' } },
          'Get student credentials of your school'));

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
   * STEP 3: DOWNLOAD WHOLE-SCHOOL EXCEL (CLASS 4 TO 12 TABS, ONLY ID & PASS)
   * ----------------------------------------------------------------------- */
  const filePreviewText = h('span', { class: 'dump-file-preview-name' }, 'Select your school to prepare Excel workbook (Class 4 – Class 12 tabs)');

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
    if (selectedSchool) {
      const filename = buildWorkbookFilename(selectedSchool.district, selectedSchool.name);
      filePreviewText.textContent = `${filename}  (9 Tabs: Class 4 – Class 12)`;
      filePreviewText.classList.add('is-ready');
    } else {
      filePreviewText.textContent = 'Select your school to prepare Excel workbook (Class 4 – Class 12 tabs)';
      filePreviewText.classList.remove('is-ready');
    }
  }

  const step3Block = h('div', { class: 'cred-step-block cred-step-span-full' },
    h('div', { class: 'cred-step-header' },
      h('span', { class: 'cred-step-badge' }, '3'),
      h('div', null,
        h('h4', { class: 'cred-step-title' }, 'Download Whole-School Student Credentials (Excel)'),
        h('p', { class: 'cred-step-desc' }, 'Downloads one Excel (.xlsx) file with separate tabs for Class 4 through Class 12 — containing only Student ID and Password columns.'))),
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
    clearMessage();
    renderSchoolSummary();
    schoolSelectApi.clear({ focus: false });
    updateDownloadPreview();
    toast('Selection reset.', 'info');
  }

  async function handleDownloadExcel() {
    clearMessage();

    if (!selectedSchool) {
      showMessage('Please select your school first (Step 2).', 'error');
      schoolSelectApi.el.querySelector('input')?.focus();
      return;
    }

    downloadBtn.disabled = true;
    const origHtml = downloadBtn.innerHTML;
    downloadBtn.textContent = 'Generating Excel…';

    try {
      const wb = await credentialsService.getSchoolCredentialsWorkbook({
        schoolId: selectedSchool.id,
      });

      const filename = buildWorkbookFilename(wb.district, wb.schoolName);
      downloadMultiSheetXlsx(filename, wb.sheets);

      showMessage(
        `Downloaded ${filename} (${wb.sheets.length} class tabs: Class 4 – Class 12, ${wb.totalStudents} student IDs & passwords).`,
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

  const credsCard = h('div', { class: 'card credentials-card standalone-credentials-card' },
    messageArea,
    h('div', { class: 'cred-steps-flow' },
      step1Block,
      step2Block,
      step3Block),
    h('div', { class: 'privacy-note' },
      icon('lock', { size: 18, cls: 'privacy-note-icon' }),
      h('span', null, 'Each class tab (Class 4 to Class 12) contains strictly Student ID and Password columns — no other student information is included.')));

  return h('section', { class: 'credentials-section educator-id-dump-view', id: 'student-id-dump' },
    header,
    credsCard);
}
