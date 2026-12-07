import { CONFIG } from '../config.js';
import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { copyText } from '../utils/clipboard.js';
import { trackEvent } from '../utils/analytics.js';
import { VideoPlayer } from '../components/VideoPlayer.js';
import { SearchableSelect } from '../components/SearchableSelect.js';
import { toast } from '../components/Toast.js';
import { openModal } from '../components/Modal.js';
import { credentialsService } from '../services/credentialsService.js';

export default function renderStudentLogin({ standalone = true } = {}) {
  const cfg = CONFIG.student.login;
  const credsCfg = cfg.credentials;

  // View state
  let selectedDistrict = 'North Goa'; // Default to North Goa
  let selectedSchool = null;
  let selectedGrade = null;
  let enteredRollNo = '';

  /* --------------------------------------------------------------------------
   * SECTION 1: HOW TO LOGIN (Student YouTube Video — just below About the Program)
   * ----------------------------------------------------------------------- */
  const howCfg = cfg.howToLogin;

  const howToLoginSection = h('section', { class: 'why-login-section student-how-login-section', id: 'student-how-to-login' },
    h('div', { class: 'section-heading-wrap why-login-heading' },
      h('span', { class: 'hero-badge' }, howCfg.badge),
      h('h2', { class: 'section-title why-login-title' }, howCfg.title)),
    h('div', { class: 'why-login-card' },
      h('div', { class: 'why-login-video-wrap' },
        VideoPlayer({
          url: howCfg.videoUrl,
          title: howCfg.videoTitle,
          poster: howCfg.videoPoster,
          framed: false,
          placeholderText: 'Student login tutorial video coming soon',
          placeholderSub: 'Watch how to sign in to Adobe Express on school computers or personal devices.',
        })),
      h('div', { class: 'why-login-copy' },
        h('h3', { class: 'why-login-lead' }, howCfg.lead),
        h('p', { class: 'why-login-body' }, howCfg.body),
        h('div', { class: 'why-login-actions' },
          h('a', {
            class: 'btn btn-primary btn-pill',
            href: CONFIG.links.adobeExpressWeb,
            target: '_blank',
            rel: 'noopener noreferrer',
            onClick: () => trackEvent('adobe_login_click', { location: 'student_how_to_login', section: 'student' }),
          }, howCfg.cta || 'Go to Adobe Express Login', icon('external', { size: 16 }))))));

  /* --------------------------------------------------------------------------
   * SECTION 2: GET YOUR CREDENTIALS HEADER
   * ----------------------------------------------------------------------- */
  const credentialsHeader = standalone
    ? h('section', { class: 'page-header' },
        h('span', { class: 'hero-badge' }, cfg.badge),
        h('h1', { class: 'page-title' }, cfg.title),
        h('p', { class: 'page-lead' }, cfg.description))
    : h('div', { class: 'section-heading-wrap', style: { textAlign: 'center', marginBottom: '1.25rem' } },
        h('span', { class: 'hero-badge' }, cfg.badge),
        h('h2', { class: 'section-title', style: { fontSize: '1.85rem' } }, cfg.title),
        h('p', { class: 'section-desc', style: { maxWidth: '640px', margin: '0 auto' } }, cfg.description));

  /* --------------------------------------------------------------------------
   * STEP-BY-STEP CREDENTIALS FORM
   * Step 1: District (North Goa / South Goa)
   * Step 2: Select School (Searchable dropdown)
   * Step 3: Click Grade (Classes 4 to 12)
   * Step 4: Fill Roll No -> Get Credentials
   * ----------------------------------------------------------------------- */
  const messageArea = h('div', { class: 'flow-message', hidden: true });

  function showFlowError(msg) {
    messageArea.className = 'flow-message is-error';
    messageArea.replaceChildren(
      icon('alert-circle', { size: 20 }),
      h('span', null, msg),
    );
    messageArea.hidden = false;
    messageArea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function clearFlowError() {
    messageArea.hidden = true;
    messageArea.replaceChildren();
  }

  // --- Step 1: District Selection ---
  const districtOptions = [
    { id: 'North Goa', label: 'North Goa', count: '270 Schools', iconName: 'map-pin' },
    { id: 'South Goa', label: 'South Goa', count: '309 Schools', iconName: 'map-pin' },
  ];

  const districtBtns = [];
  const districtSelector = h('div', { class: 'district-pill-group', role: 'radiogroup', 'aria-label': 'Select District' });

  districtOptions.forEach((dist) => {
    const isSelected = dist.id === selectedDistrict;
    const btn = h('button', {
      type: 'button',
      class: `district-pill-btn ${isSelected ? 'is-selected' : ''}`,
      role: 'radio',
      'aria-checked': isSelected ? 'true' : 'false',
    },
      icon(dist.iconName, { size: 18 }),
      h('span', { class: 'district-pill-name' }, dist.label),
      h('span', { class: 'district-pill-count' }, dist.count),
    );

    btn.addEventListener('click', () => {
      if (selectedDistrict === dist.id) return;
      selectedDistrict = dist.id;
      districtBtns.forEach((b) => {
        b.classList.remove('is-selected');
        b.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('is-selected');
      btn.setAttribute('aria-checked', 'true');

      // Clear selected school and refresh search
      selectedSchool = null;
      schoolSelect.clear({ focus: false });
      schoolBadge.hidden = true;
      clearFlowError();
    });

    districtBtns.push(btn);
    districtSelector.append(btn);
  });

  const step1Block = h('div', { class: 'cred-step-block' },
    h('div', { class: 'cred-step-header' },
      h('span', { class: 'cred-step-badge' }, '1'),
      h('div', null,
        h('h4', { class: 'cred-step-title' }, 'Select District'),
        h('p', { class: 'cred-step-desc' }, 'Choose North Goa or South Goa to view schools in your district.'))),
    districtSelector,
  );

  // --- Step 2: Searchable School Selection ---
  const schoolBadge = h('div', { class: 'selected-school-pill', hidden: true });

  const schoolSelect = SearchableSelect({
    label: 'School',
    placeholder: 'Type your school name or UDISE code (e.g. Mae De Deus, Govt HS, Taleigao)...',
    hint: 'Type at least 2 letters of your school name or UDISE number.',
    emptyText: 'No school found in this district. Check the spelling or switch district above.',
    minChars: 0,
    async fetchOptions(query) {
      clearFlowError();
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
      clearFlowError();
      schoolBadge.replaceChildren(
        icon('check-circle', { size: 16, cls: 'school-check-icon' }),
        h('span', { class: 'school-pill-text' }, `${selectedSchool.name} (${selectedSchool.district})`),
        h('button', {
          type: 'button',
          class: 'school-pill-clear',
          'aria-label': 'Change school',
          onClick: () => {
            selectedSchool = null;
            schoolSelect.clear({ focus: true });
            schoolBadge.hidden = true;
          },
        }, icon('x', { size: 14 })),
      );
      schoolBadge.hidden = false;
    },
    onClear() {
      selectedSchool = null;
      schoolBadge.hidden = true;
    },
  });

  const step2Block = h('div', { class: 'cred-step-block' },
    h('div', { class: 'cred-step-header' },
      h('span', { class: 'cred-step-badge' }, '2'),
      h('div', null,
        h('h4', { class: 'cred-step-title' }, 'Select Your School'),
        h('p', { class: 'cred-step-desc' }, 'Search from all 579 schools across Goa.'))),
    schoolSelect.el,
    schoolBadge,
  );

  // --- Step 3: Grade Selection (Classes 4 to 12) ---
  const grades = [4, 5, 6, 7, 8, 9, 10, 11, 12];
  const gradeBtns = [];
  const gradeGrid = h('div', { class: 'grade-pill-grid', role: 'radiogroup', 'aria-label': 'Select Class or Grade' });

  grades.forEach((g) => {
    const btn = h('button', {
      type: 'button',
      class: 'grade-pill-btn',
      role: 'radio',
      'aria-checked': 'false',
    },
      h('span', { class: 'grade-pill-label' }, `Class ${g}`),
    );

    btn.addEventListener('click', () => {
      selectedGrade = String(g);
      gradeBtns.forEach((b) => {
        b.classList.remove('is-selected');
        b.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('is-selected');
      btn.setAttribute('aria-checked', 'true');
      clearFlowError();
    });

    gradeBtns.push(btn);
    gradeGrid.append(btn);
  });

  const step3Block = h('div', { class: 'cred-step-block' },
    h('div', { class: 'cred-step-header' },
      h('span', { class: 'cred-step-badge' }, '3'),
      h('div', null,
        h('h4', { class: 'cred-step-title' }, 'Click Your Grade'),
        h('p', { class: 'cred-step-desc' }, 'Available for all students from Class 4 through Class 12.'))),
    gradeGrid,
  );

  // --- Step 4: Fill Roll Number & Submit ---
  const rollInput = h('input', {
    type: 'number',
    class: 'ss-input roll-input-field',
    placeholder: 'e.g. 15',
    min: '1',
    max: '150',
    'aria-label': 'Student Roll Number',
    autocomplete: 'off',
  });

  rollInput.addEventListener('input', () => {
    enteredRollNo = rollInput.value.trim();
    clearFlowError();
  });

  rollInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      fetchCredentials();
    }
  });

  const submitBtn = h('button', {
    type: 'button',
    class: 'btn btn-primary btn-lg get-credentials-btn',
  },
    icon('key', { size: 18 }),
    h('span', null, 'Get Credentials'),
  );

  const resetBtn = h('button', {
    type: 'button',
    class: 'btn btn-secondary reset-form-btn',
    onClick: resetForm,
  },
    icon('rotate-ccw', { size: 16 }),
    h('span', null, 'Reset'),
  );

  submitBtn.addEventListener('click', fetchCredentials);

  const rollRow = h('div', { class: 'roll-input-row' },
    h('div', { class: 'roll-input-wrap' },
      h('label', { class: 'field-label' }, 'Student Roll Number'),
      h('div', { class: 'ss-control' },
        icon('user', { size: 20, cls: 'ss-icon' }),
        rollInput),
      h('p', { class: 'field-hint' }, 'Enter your assigned roll number in class (e.g. 1 to 45).')),
    h('div', { class: 'roll-actions-wrap' },
      submitBtn,
      resetBtn),
  );

  const step4Block = h('div', { class: 'cred-step-block' },
    h('div', { class: 'cred-step-header' },
      h('span', { class: 'cred-step-badge' }, '4'),
      h('div', null,
        h('h4', { class: 'cred-step-title' }, 'Fill Roll No & Get Credentials'),
        h('p', { class: 'cred-step-desc' }, 'Enter your class roll number to reveal your Adobe Express ID and password.'))),
    rollRow,
  );

  /* --------------------------------------------------------------------------
   * FETCH & REVEAL CREDENTIALS
   * ----------------------------------------------------------------------- */
  async function fetchCredentials() {
    clearFlowError();

    // 1. Validate School
    if (!selectedSchool) {
      showFlowError('Please select your school from Step 2 above.');
      schoolSelect.focus();
      return;
    }

    // 2. Validate Grade
    if (!selectedGrade) {
      showFlowError('Please click your Class / Grade (Class 4 to 12) in Step 3.');
      return;
    }

    // 3. Validate Roll Number
    const roll = parseInt(enteredRollNo, 10);
    if (!enteredRollNo || isNaN(roll) || roll < 1) {
      showFlowError('Please enter a valid student Roll Number (e.g. 1 to 45).');
      rollInput.focus();
      return;
    }

    // Show loading on button
    submitBtn.disabled = true;
    const originalText = submitBtn.innerHTML;
    submitBtn.replaceChildren(
      icon('loader', { size: 18, cls: 'is-spinning' }),
      h('span', null, 'Retrieving…'),
    );

    try {
      const creds = await credentialsService.getStudentCredentials({
        schoolId: selectedSchool.id,
        grade: selectedGrade,
        rollNo: roll,
      });

      openCredentialsModal(creds);
    } catch (err) {
      showFlowError(err.userMessage || credsCfg.errorMessage);
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  }

  function resetForm() {
    selectedSchool = null;
    selectedGrade = null;
    enteredRollNo = '';
    rollInput.value = '';
    schoolSelect.clear({ focus: false });
    schoolBadge.hidden = true;
    gradeBtns.forEach((b) => {
      b.classList.remove('is-selected');
      b.setAttribute('aria-checked', 'false');
    });
    clearFlowError();
  }

  /* --------------------------------------------------------------------------
   * CREDENTIALS REVEAL MODAL
   * ----------------------------------------------------------------------- */
  function openCredentialsModal(creds) {
    let passwordMasked = true;

    openModal({
      title: credsCfg.modalTitle,
      badge: credsCfg.modalBadge,
      size: 'md',
      content: (modalApi) => {
        const pwdDisplay = h('div', { class: 'credential-display is-masked' }, '••••••••••••');
        const eyeIcon = icon('eye', { size: 18 });
        const togglePwdBtn = h('button', {
          type: 'button',
          class: 'btn btn-secondary btn-sm',
          'aria-label': 'Show password',
        }, eyeIcon);

        togglePwdBtn.addEventListener('click', () => {
          passwordMasked = !passwordMasked;
          if (passwordMasked) {
            pwdDisplay.textContent = '••••••••••••';
            pwdDisplay.classList.add('is-masked');
            togglePwdBtn.replaceChildren(icon('eye', { size: 18 }));
            togglePwdBtn.setAttribute('aria-label', 'Show password');
          } else {
            pwdDisplay.textContent = creds.password;
            pwdDisplay.classList.remove('is-masked');
            togglePwdBtn.replaceChildren(icon('eye-off', { size: 18 }));
            togglePwdBtn.setAttribute('aria-label', 'Hide password');
          }
        });

        // Copy ID Button
        const copyIdBtn = h('button', {
          type: 'button',
          class: 'btn btn-secondary btn-sm',
        }, icon('copy', { size: 16 }), 'Copy ID');

        copyIdBtn.addEventListener('click', async () => {
          const ok = await copyText(creds.studentId);
          if (ok) toast('Login ID copied!');
          else toast('Could not copy', { type: 'error' });
        });

        // Copy Password Button
        const copyPwdBtn = h('button', {
          type: 'button',
          class: 'btn btn-secondary btn-sm',
        }, icon('copy', { size: 16 }), 'Copy Password');

        copyPwdBtn.addEventListener('click', async () => {
          const ok = await copyText(creds.password);
          if (ok) toast('Password copied!');
          else toast('Could not copy', { type: 'error' });
        });

        return h('div', { class: 'credentials-modal-body' },
          h('div', { class: 'student-name-banner' },
            h('strong', null, creds.name || `Student ${creds.rollNo}`),
            h('span', null, `${creds.schoolName} • ${creds.grade} (Roll No: ${creds.rollNo})`)),

          // Student ID field
          h('div', { class: 'credential-field' },
            h('label', { class: 'field-label' }, 'Student ID (Login Email)'),
            h('div', { class: 'credential-row' },
              h('div', { class: 'credential-display' }, creds.studentId),
              copyIdBtn)),

          // Password field
          h('div', { class: 'credential-field' },
            h('label', { class: 'field-label' }, 'Password'),
            h('div', { class: 'credential-row' },
              pwdDisplay,
              togglePwdBtn,
              copyPwdBtn)),

          // Privacy note
          h('div', { class: 'privacy-note' },
            icon('lock', { size: 18, cls: 'privacy-note-icon' }),
            h('span', null, credsCfg.privacyNote)),

          // Modal actions
          h('div', { style: { display: 'flex', gap: '0.75rem', marginTop: '1.25rem' } },
            h('a', {
              href: CONFIG.links.adobeExpressWeb,
              target: '_blank',
              rel: 'noopener noreferrer',
              class: 'btn btn-primary btn-block btn-pill',
            }, 'Sign in to Adobe Express', icon('external', { size: 16 })),
            h('button', {
              type: 'button',
              class: 'btn btn-secondary btn-pill',
              onClick: () => modalApi.close(),
            }, 'Close')),
        );
      },
    });
  }

  /* --------------------------------------------------------------------------
   * MAIN CREDENTIALS SECTION CARD (Standalone, separate from Why to Login?)
   * ----------------------------------------------------------------------- */
  const credentialsCard = h('div', { class: 'card credentials-card standalone-credentials-card' },
    messageArea,
    h('div', { class: 'cred-steps-flow' },
      step1Block,
      step2Block,
      step3Block,
      step4Block),
    h('div', { class: 'privacy-note' },
      icon('lock', { size: 18, cls: 'privacy-note-icon' }),
      h('span', null, credsCfg.privacyNote)));

  const credentialsSection = h('section', { class: 'credentials-section', id: 'get-ids' },
    credentialsHeader,
    credentialsCard);

  return h('div', { class: 'student-login-view', id: 'how-to-login' },
    howToLoginSection,
    /* Temporarily commented out — uncomment below to re-enable Student Get Your Credentials section:
    credentialsSection,
    */
  );
}
