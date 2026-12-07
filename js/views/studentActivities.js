import { CONFIG } from '../config.js';
import { h } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { copyText } from '../utils/clipboard.js';
import { trackEvent } from '../utils/analytics.js';
import { toast } from '../components/Toast.js';
import { openModal } from '../components/Modal.js';
import { openVideoModal } from '../components/VideoPlayer.js';
import { renderCertificateDataUrl } from '../utils/certificateGenerator.js';
import {
  submissionService,
  isValidAdobeUrl,
  normalizeAdobeUrl,
} from '../services/submissionService.js';

const ACTIVITIES = [
  {
    id: 'activity-1',
    num: 1,
    emoji: '🎨',
    title: 'Activity 1: Make a Comic Strip',
    linkLabel: 'Paste Your Activity 1: Comic Strip Adobe Express Link *',
    skills: ['Creative thinking', 'Storytelling', 'Visual communication', 'Digital design'],
    instructions:
      'Imagine you are a comic book author! Think of a short story set in Goa and create your own characters. Then type your story into the Adobe Express Comic Strip maker. Add fun dialogues and bright pictures to bring it to life.',
    ideasHeading: 'Story ideas from Goa (pick one or write your own):',
    ideas: [
      { title: 'The turtle guardians', text: 'Two friends in Morjim find Olive Ridley turtle eggs on the beach at night. They tell the forest guards and help protect the nest until the baby turtles walk to the sea.' },
      { title: 'Clean beach challenge', text: 'A girl in Calangute sees plastic bottles on the beach after the holidays. She starts a weekend clean-up with her class, and soon the whole village joins in.' },
      { title: 'The green Ganpati', text: 'A boy in Ponda wants a big Ganpati idol for Chavath. His grandmother shows him how to make a clay idol and a matoli with fruits from the garden, so the river stays clean.' },
      { title: "The poder's last loaf", text: 'Every morning the poder rides his cycle and honks his horn to sell poi. One day his cycle breaks, and the children of the waddo help him finish his round on time.' },
      { title: 'Shigmo dance practice', text: 'A shy girl in Mapusa is chosen for the Shigmo parade dance. She is scared to perform, but her friends help her practise every evening.' },
      { title: 'The mangrove mystery', text: 'Two cousins take the ferry to Chorao island and wonder why the trees grow in water. A birdwatcher shows them how mangroves protect the land and give a home to crabs, fish and birds.' },
      { title: "Grandpa's cashew orchard", text: "A city boy visits his grandfather's village in Sattari during cashew season. He learns how cashew apples are picked and how the nuts are dried, and he helps sell them at the market." },
      { title: 'Lost in Panaji', text: 'A tourist gets lost in Panaji. Three school friends show her around Fontainhas and the Mandovi riverside, and teach her a few Konkani words on the way.' },
    ],
    templateUrl: 'https://express.adobe.com/comic-strip?source=bts-task-row',
    ctaLabel: 'Make Your Comic Strip on Adobe Express',
    videoUrl: 'https://www.youtube.com/watch?v=yo18LrVT1jk',
    videoTitle: 'Activity 1: Comic Strip Tutorial',
    demoType: 'image',
    demoImage: 'assets/media/activity1-comic-strip.jpg',
    demoCaptionLabel: 'Prompt used for this demo',
    demoCaption: 'Every morning the poder rides his cycle and honks his horn to sell poi. One day his cycle breaks, and the children of the waddo help him finish his round on time.',
  },
  {
    id: 'activity-2',
    num: 2,
    emoji: '🖼️',
    title: 'Activity 2: Generate an Image of Goa',
    linkLabel: 'Paste Your Activity 2: Generated Image Adobe Express Link *',
    skills: ['Imagination', 'Prompt writing', 'Observation', 'Visual design'],
    instructions:
      'Think of a place, festival or moment in Goa that you love. Go to the Adobe Express homepage and click Generate image. Describe your picture in words: who or what is in it, where it is, and what style you want. Not happy with the result? Add more details and try again!',
    ideasHeading: 'Prompt ideas from Goa (pick one or write your own):',
    ideas: [
      { title: 'Fontainhas', text: 'A colourful street in Fontainhas, Panaji, with yellow, blue and red Portuguese-style houses, flower pots on the balconies and a cat sleeping on the steps, watercolour style.' },
      { title: 'Dudhsagar', text: 'Dudhsagar waterfall in the monsoon, white water falling down green hills, a train crossing the bridge in front, bright and realistic.' },
      { title: 'The poder', text: 'A poder riding a bicycle on a Goan village road in the early morning, a basket full of poi and pao, coconut palms and a small white chapel behind, cartoon style.' },
      { title: 'Shigmo', text: 'Children dancing in a Shigmo parade in Goa, bright costumes, drums, flags and colourful floats on the street, festive and joyful.' },
      { title: 'Monsoon paddy fields', text: 'Green paddy fields in Goa during the monsoon, a farmer wearing a kansul (cane hat), white egrets flying, dark clouds in the sky, oil painting style.' },
      { title: 'Fishermen at sunrise', text: 'Fishermen pulling a wooden canoe onto a Goan beach at sunrise, nets and baskets of fish on the sand, seagulls above, soft warm colours.' },
      { title: 'Baby turtles', text: 'Tiny Olive Ridley baby turtles crawling across Galgibaga beach towards the sea under the moonlight, gentle waves, calm and magical, 3D cartoon style.' },
      { title: 'Goan lunch', text: 'A Goan fish curry and rice plate with fried fish, a glass of pink sol kadi and pickle, on a wooden table, top view, bright and realistic.' },
    ],
    templateUrl: 'https://express.adobe.com/',
    ctaLabel: 'Generate Your Image on Adobe Express',
    demoType: 'collage',
    demoImages: [
      { src: 'assets/media/activity2-gen-1.jpg', alt: 'Generated image of Goa demo 1' },
      { src: 'assets/media/activity2-gen-2.jpg', alt: 'Generated image of Goa demo 2' },
      { src: 'assets/media/activity2-gen-3.jpg', alt: 'Generated image of Goa demo 3' },
      { src: 'assets/media/activity2-gen-4.jpg', alt: 'Generated image of Goa demo 4' },
    ],
    demoCaptionLabel: 'Prompt used for this demo',
    demoCaption: 'Fishermen pulling a wooden canoe onto a Goan beach at sunrise, nets and baskets of fish on the sand, seagulls above, soft warm colours.',
  },
  {
    id: 'activity-3',
    num: 3,
    emoji: '🎬',
    title: 'Activity 3: Animate a Character',
    linkLabel: 'Paste Your Activity 3: Animated Character Adobe Express Link *',
    skills: ['Public speaking', 'Scriptwriting', 'Confidence', 'Digital storytelling'],
    instructions:
      'Pick a cartoon character and give it your voice! Write a short script about Goa, record it in your own voice, and watch your character speak. Keep it under 30 seconds, and speak slowly and clearly.',
    ideasHeading: 'Script ideas from Goa (pick one or write your own):',
    ideas: [
      { title: 'Saving Olive Ridley turtles', text: '"Namaskar! I am Riya from Morjim. Every winter, Olive Ridley turtles come to our beach to lay their eggs. I help the forest guards protect the nests. Please keep our beaches clean and dark at night, so the baby turtles can find the sea!"' },
      { title: 'Our coconut trees', text: '"Hello friends! I am Anil. My grandfather has a coconut farm in Canacona. Coconut trees give us coconuts for fish curry, leaves for roofs, and shade on hot days. Please don\'t cut them down. Plant one more instead!"' },
      { title: 'The village poder', text: '"Pom pom! Good morning! I am Pedro, your village poder. Every morning I ride my cycle with fresh poi and pao. My family has baked bread for three generations. Next time you hear my horn, come out and say hello!"' },
      { title: 'My trip to Dudhsagar', text: '"Hello! I am Sneha. Last monsoon I visited Dudhsagar waterfall. Its name means \'sea of milk\'. The water falls from the Western Ghats on the Goa and Karnataka border and shines bright white. If you visit, please don\'t leave any plastic behind!"' },
      { title: 'The mangroves of Chorao', text: '"Hi! I am Rohan. I took the ferry to Chorao island and saw trees growing in salty water. They are called mangroves. Their roots hold the riverbank together and give a home to crabs, fish and birds. They even protect our homes from floods. Please don\'t throw garbage in the river!"' },
      { title: 'Cashew season', text: '"Hello! I am Savita, and I grow cashews on my farm in Sattari. First the juicy yellow cashew apple grows, with the nut hanging below it. In summer we pick them and dry the nuts in the sun. Next time you eat a cashew, remember the farmers who work hard for it!"' },
      { title: 'My home in Fontainhas', text: '"Bom dia! I am Maria, and I live in Fontainhas, Panaji. My house is 150 years old, with bright yellow walls and blue windows. Our street is full of colourful houses like mine. Please take care of old buildings. They are Goa\'s history!"' },
      { title: 'Welcome to my village', text: '"Kitem khobor? My name is ___ and I live in ___. In my village we have ___. My favourite festival is ___ because ___. Come and visit Goa!"' },
    ],
    templateUrl: 'https://express.adobe.com/home/tools/animate-from-audio?playlist=playlist%2Fexpress%2Fguided-activities&colorScheme=light',
    ctaLabel: 'Animate Your Character on Adobe Express',
    demoType: 'video',
    demoVideo: 'assets/media/activity3-animate-demo.mp4',
    demoCaptionLabel: 'Script used for this demo',
    demoCaption: 'The mangroves of Chorao (script 5).',
  },
];

function openImageZoom(src, title) {
  openModal({
    title,
    badge: '🖼️ Demo Preview',
    size: 'lg',
    content: h('div', { class: 'demo-zoom-wrap' },
      h('img', { src, alt: title, class: 'demo-zoom-img' })),
  });
}

function openCertificatePopup({ studentName, schoolName, studentClass, section, refId, activity1Link, submitPromise }) {
  const dateStr = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const dataUrl = renderCertificateDataUrl({ studentName, schoolName, studentClass, section, refId, dateStr });
  const safeName = studentName.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'Student';
  const filename = `Creative_Activity_Certificate_${safeName}.png`;
  let markedDownloaded = false;

  const downloadCert = async () => {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();

    toast('Certificate downloaded!', 'success');
    trackEvent('certificate_downloaded', { grade: studentClass });

    // Wait for the sheet save to finish (if still in flight), then flip "Certificate Downloaded" from No → Yes
    if (!markedDownloaded) {
      markedDownloaded = true;
      try {
        const saveResult = submitPromise ? await submitPromise : null;
        const rowNumber = saveResult?.rowNumber || 0;
        if (rowNumber || activity1Link) {
          await submissionService.markCertificateDownloaded({ rowNumber, activity1Link, studentName });
        }
      } catch { /* non-blocking — PNG download already completed cleanly */ }
    }
  };

  openModal({
    title: 'Congratulations! Your Certificate of Participation is Ready',
    badge: '🏆 Certificate of Participation',
    size: 'lg',
    content: h('div', { class: 'cert-modal-wrap' },
      h('p', { class: 'cert-modal-sub' },
        `Well done, ${studentName}! All 3 Adobe Express activities have been submitted. Download and save your Certificate of Participation below.`),
      h('div', { class: 'cert-modal-frame' },
        h('img', { src: dataUrl, alt: `Certificate of Participation for ${studentName}`, class: 'cert-modal-img' })),
      h('div', { class: 'cert-modal-actions' },
        h('button', { type: 'button', class: 'btn btn-primary btn-pill cert-download-btn', onClick: downloadCert },
          h('span', { 'aria-hidden': 'true' }, '📥'),
          h('span', null, 'Download Certificate (PNG)')))),
  });
}

export default function renderStudentActivities({ standalone = true } = {}) {
  const HeadingTag = standalone ? 'h1' : 'h2';

  const header = h('div', { class: `dcais-header-banner${standalone ? ' is-standalone' : ''}` },
    h('div', { class: 'dcais-header-inner' },
      h('span', { class: 'dcais-kicker-pill' },
        h('span', { class: 'dcais-kicker-icon', 'aria-hidden': 'true' }, '🏆'),
        h('span', null, 'Student Activities')),
      h(HeadingTag, { class: 'dcais-heading' },
        'Earn Your ',
        h('span', { class: 'dcais-heading-accent' }, 'DCAIS Certificate')),
      h('p', { class: 'dcais-subtitle' },
        'Hello, young creators of Goa! Complete all three Adobe Express activities, add each creation link in its activity box, and submit to download your certificate.'),
      h('div', { class: 'dcais-valid-wrap' },
        h('span', { class: 'dcais-valid-pill' },
          h('span', { class: 'dcais-valid-dot', 'aria-hidden': 'true' }),
          h('span', { class: 'dcais-valid-icon', 'aria-hidden': 'true' }, '📅'),
          h('span', { class: 'dcais-valid-label' }, 'Valid:'),
          h('strong', { class: 'dcais-valid-dates' }, '5 December – 31 December')))));

  const formMsg = h('div', { class: 'flow-message', hidden: true });
  function showFormMsg(text, type = 'error', { scroll = true } = {}) {
    formMsg.hidden = false;
    formMsg.className = `flow-message is-${type}`;
    formMsg.replaceChildren(
      icon(type === 'error' ? 'alert-circle' : 'check-circle', { size: 18 }),
      h('span', null, text),
    );
    if (scroll) {
      formMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
  function clearFormMsg() {
    formMsg.hidden = true;
    formMsg.replaceChildren();
  }

  /* --------------------------------------------------------------------------
   * TOP CARD: STUDENT DETAILS (NAME, SCHOOL, GRADE/CLASS, SECTION + CHECKBOX)
   * ----------------------------------------------------------------------- */
  const nameInput = h('input', { type: 'text', id: 'sub-student-name', class: 'sub-input', required: true, placeholder: 'Enter your full name (for certificate)' });
  const schoolInput = h('input', { type: 'text', id: 'sub-school-name', class: 'sub-input', required: true, placeholder: 'e.g. Mae De Deus High School, Corjuem' });
  const classSelect = h('select', { id: 'sub-class', class: 'sub-input sub-select', required: true },
    h('option', { value: '' }, 'Select Grade / Class…'),
    ...[4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => h('option', { value: `Class ${g}` }, `Class ${g}`)));
  const sectionInput = h('input', { type: 'text', id: 'sub-section', class: 'sub-input', placeholder: 'e.g. A, B, C (optional)' });
  const agreeCheckbox = h('input', { type: 'checkbox', id: 'sub-agree', required: true });
  const consentCard = h('label', { class: 'sub-consent-card' },
    agreeCheckbox,
    h('span', null, 'I agree that my name will be used for my completion certificate. *'));

  nameInput.addEventListener('input', () => {
    nameInput.classList.remove('is-invalid');
    clearFormMsg();
  });
  schoolInput.addEventListener('input', () => {
    schoolInput.classList.remove('is-invalid');
    clearFormMsg();
  });
  classSelect.addEventListener('change', () => {
    classSelect.classList.remove('is-invalid');
    clearFormMsg();
  });
  agreeCheckbox.addEventListener('change', () => {
    consentCard.classList.remove('is-invalid');
    clearFormMsg();
  });

  const studentDetailsCard = h('div', { class: 'activity-stacked-card student-details-top-card' },
    h('div', { class: 'sub-step-head' },
      h('span', { class: 'cred-step-badge' }, '★'),
      h('div', null,
        h('h3', { class: 'activity-panel-title', style: { marginBottom: '0.15rem', fontSize: '1.2rem' } },
          'Goa X Adobe Express for Education — Student Details'),
        h('p', { class: 'sub-step-sub', style: { margin: 0 } },
          'Enter your details carefully — your name and school will be printed on your completion certificate.'))),
    h('div', { class: 'sub-grid-4' },
      h('div', { class: 'sub-field' },
        h('label', { for: 'sub-student-name', class: 'sub-label' }, 'Name of the Student *'),
        h('div', { class: 'sub-input-icon-wrap' }, icon('user', { size: 15, cls: 'sub-field-icon' }), nameInput)),
      h('div', { class: 'sub-field' },
        h('label', { for: 'sub-school-name', class: 'sub-label' }, 'Name of the School *'),
        h('div', { class: 'sub-input-icon-wrap' }, icon('school', { size: 15, cls: 'sub-field-icon' }), schoolInput)),
      h('div', { class: 'sub-field' },
        h('label', { for: 'sub-class', class: 'sub-label' }, 'Grade / Class *'),
        classSelect),
      h('div', { class: 'sub-field' },
        h('label', { for: 'sub-section', class: 'sub-label' }, 'Section'),
        sectionInput)),
    consentCard);

  /* --------------------------------------------------------------------------
   * 3 SEPARATE ACTIVITY BOXES (EACH WITH INLINE LINK INPUT + SUBMIT BUTTON)
   * Each Submit button verifies the pasted link is a valid Adobe Express URL.
   * Clicking "Get Certificate" below Activity 3 validates the entire form,
   * previews the certificate, saves the response to Google Sheet, and marks
   * "Yes" in the Certificate Downloaded column once downloaded.
   * ----------------------------------------------------------------------- */
  const linkValidators = [];
  let lastSavedKey = '';
  let lastSubmitPromise = null;

  const getCertBtn = h('button', {
    type: 'button',
    class: 'btn btn-primary btn-pill get-cert-btn',
  },
  h('span', { 'aria-hidden': 'true' }, '🏆'),
  h('span', null, 'Get Certificate'));

  function updateGetCertReadyState() {
    const allSubmitted = linkValidators.length === 3 && linkValidators.every((lv) => lv.state === 'submitted');
    getCertBtn.classList.toggle('is-ready', allSubmitted);
  }

  function handleGetCertificateClick() {
    clearFormMsg();
    nameInput.classList.remove('is-invalid');
    schoolInput.classList.remove('is-invalid');
    classSelect.classList.remove('is-invalid');
    consentCard.classList.remove('is-invalid');

    const studentName = nameInput.value.trim();
    const schoolName = schoolInput.value.trim();
    const studentClass = classSelect.value.trim();
    const section = sectionInput.value.trim();

    // 1. Validate required Student Details fields
    if (!studentName || !schoolName || !studentClass) {
      if (!studentName) nameInput.classList.add('is-invalid');
      if (!schoolName) schoolInput.classList.add('is-invalid');
      if (!studentClass) classSelect.classList.add('is-invalid');

      const msg = 'Please fill in all required Student Details (Name, School Name, and Grade / Class) before getting your certificate.';
      showFormMsg(msg, 'error');
      toast(msg, 'error');
      const firstMissing = !studentName ? nameInput : !schoolName ? schoolInput : classSelect;
      firstMissing.focus();
      return;
    }

    // 2. Validate required consent checkbox
    if (!agreeCheckbox.checked) {
      consentCard.classList.add('is-invalid');
      const msg = 'Please tick the checkbox agreeing that your name will be used for your completion certificate.';
      showFormMsg(msg, 'error', { scroll: false });
      toast(msg, 'error');
      consentCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      agreeCheckbox.focus();
      return;
    }

    // 3. Validate all 3 required activity Adobe Express links
    for (const lv of linkValidators) {
      const val = lv.input.value.trim();
      if (!val) {
        const msg = `Please paste your ${lv.act.title} Adobe Express link before getting your certificate.`;
        lv.setInvalidFormatWarning(msg);
        showFormMsg(msg, 'error', { scroll: false });
        toast(msg, 'error');
        lv.input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        lv.input.focus();
        return;
      }
      if (!isValidAdobeUrl(val)) {
        lv.setInvalidFormatWarning(submissionService.INVALID_PREFIX_MSG);
        const msg = `Please paste a valid official Adobe Express link inside ${lv.act.title}.`;
        showFormMsg(msg, 'error', { scroll: false });
        toast(submissionService.INVALID_PREFIX_MSG, 'error');
        lv.input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        lv.input.focus();
        return;
      }
    }

    // Mark all 3 activities submitted
    linkValidators.forEach((lv) => lv.setSubmittedOk());
    updateGetCertReadyState();

    const activity1Link = linkValidators[0].input.value.trim();
    const activity2Link = linkValidators[1].input.value.trim();
    const activity3Link = linkValidators[2].input.value.trim();

    // 4. Open Certificate Preview immediately, then save response to Google Sheet
    const submissionKey = JSON.stringify([
      studentName,
      schoolName,
      studentClass,
      section,
      activity1Link,
      activity2Link,
      activity3Link,
    ]);

    let submitPromise;
    if (lastSavedKey === submissionKey && lastSubmitPromise) {
      submitPromise = lastSubmitPromise;
    } else {
      lastSavedKey = submissionKey;
      trackEvent('assignment_submitted', { grade: studentClass });
      submitPromise = submissionService.submitAssignment({
        studentName,
        schoolName,
        studentClass,
        section,
        activity1Link,
        activity2Link,
        activity3Link,
        agreed: true,
      }).then((res) => {
        if (!res || !res.ok) {
          lastSavedKey = '';
          lastSubmitPromise = null;
          toast(res?.message || 'Could not save your response to Google Sheet right now.', 'error');
          return null;
        }
        return res;
      }).catch(() => {
        lastSavedKey = '';
        lastSubmitPromise = null;
        toast('Could not reach the Google Sheet server right now.', 'error');
        return null;
      });
      lastSubmitPromise = submitPromise;
    }

    const refId = `AE-CA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    openCertificatePopup({
      studentName,
      schoolName,
      studentClass,
      section,
      refId,
      activity1Link,
      submitPromise,
    });
  }

  getCertBtn.addEventListener('click', handleGetCertificateClick);

  function buildActivityCard(act) {
    const skillsRow = h('div', { class: 'activity-skills-row' },
      h('span', { class: 'activity-skills-label' }, 'Skills in focus:'),
      ...act.skills.map((s) => h('span', { class: 'featured-tag-chip' }, s)));

    const ideasList = h('div', { class: 'activity-ideas-list' },
      ...act.ideas.map((idea, idx) => {
        const copyBtn = h('button', {
          type: 'button',
          class: 'idea-copy-btn',
          'aria-label': `Copy "${idea.title}" prompt`,
          onClick: async () => {
            await copyText(idea.text);
            trackEvent('activity_idea_copied', { activity_number: act.num });
            toast(`Copied "${idea.title}" idea!`, 'success');
          },
        }, icon('copy', { size: 13 }), 'Copy');

        return h('div', { class: 'activity-idea-item' },
          h('span', { class: 'activity-idea-num' }, String(idx + 1)),
          h('div', { class: 'activity-idea-body' },
            h('strong', null, `${idea.title}: `),
            h('span', null, idea.text)),
          copyBtn);
      }));

    const actions = h('div', { class: 'activity-cta-row' },
      h('a', {
        class: 'btn btn-primary btn-pill',
        href: act.templateUrl,
        target: '_blank',
        rel: 'noopener noreferrer',
        onClick: () => trackEvent('activity_template_click', { activity_number: act.num, activity_title: act.title }),
      }, act.ctaLabel, icon('external', { size: 16 })),
      act.videoUrl
        ? h('button', {
            type: 'button',
            class: 'btn btn-secondary btn-pill',
            onClick: () => openVideoModal({
              url: act.videoUrl,
              title: act.videoTitle,
              modalTitle: act.videoTitle,
            }),
          }, icon('play', { size: 16 }), 'Watch Video Tutorial')
        : null);

    // Inline Adobe Express link input + Submit button
    const statusBadge = h('span', { class: 'adobe-link-status' });
    const inlineWarning = h('div', { class: 'activity-link-warning', hidden: true });
    const linkInput = h('input', {
      type: 'url',
      id: `sub-link-${act.num}`,
      class: 'sub-input sub-link-input',
      required: true,
      placeholder: 'https://new.express.adobe.com/...',
    });

    const activitySubmitBtn = h('button', {
      type: 'button',
      class: 'btn btn-primary activity-submit-btn',
      'aria-label': `Submit ${act.title}`,
    },
    icon('check-circle', { size: 15 }),
    h('span', null, 'Submit'));

    const tracker = {
      act,
      input: linkInput,
      submitBtn: activitySubmitBtn,
      state: 'idle', // 'idle' | 'pending' | 'invalid' | 'submitted'
      lastSubmittedUrl: '',
      setInvalidFormatWarning,
      setSubmittedOk,
    };

    function showInlineWarning(msg) {
      inlineWarning.hidden = false;
      inlineWarning.replaceChildren(
        icon('alert-circle', { size: 15 }),
        h('span', null, msg),
      );
    }

    function clearInlineWarning() {
      inlineWarning.hidden = true;
      inlineWarning.replaceChildren();
    }

    function setSubmitBtnState(mode) {
      if (mode === 'submitted') {
        activitySubmitBtn.classList.add('is-submitted');
        activitySubmitBtn.replaceChildren(
          icon('check-circle', { size: 15 }),
          h('span', null, 'Submitted'),
        );
      } else {
        activitySubmitBtn.classList.remove('is-submitted');
        activitySubmitBtn.replaceChildren(
          icon('check-circle', { size: 15 }),
          h('span', null, 'Submit'),
        );
      }
    }

    function setInvalidFormatWarning(msg = submissionService.INVALID_PREFIX_MSG) {
      tracker.state = 'invalid';
      tracker.lastSubmittedUrl = '';
      statusBadge.textContent = '⚠ Invalid Adobe Express link';
      statusBadge.className = 'adobe-link-status is-invalid';
      linkInput.classList.add('is-invalid');
      linkInput.classList.remove('is-valid');
      setSubmitBtnState('default');
      showInlineWarning(msg);
      updateGetCertReadyState();
    }

    function setSubmittedOk() {
      tracker.state = 'submitted';
      tracker.lastSubmittedUrl = normalizeAdobeUrl(linkInput.value);
      statusBadge.textContent = '✓ Submitted';
      statusBadge.className = 'adobe-link-status is-valid';
      linkInput.classList.add('is-valid');
      linkInput.classList.remove('is-invalid');
      setSubmitBtnState('submitted');
      clearInlineWarning();
      updateGetCertReadyState();
    }

    function onLinkInputChange() {
      clearFormMsg();
      const val = linkInput.value.trim();
      const norm = normalizeAdobeUrl(val);

      if (!val) {
        tracker.state = 'idle';
        tracker.lastSubmittedUrl = '';
        statusBadge.textContent = '';
        statusBadge.className = 'adobe-link-status';
        linkInput.classList.remove('is-valid', 'is-invalid');
        setSubmitBtnState('default');
        clearInlineWarning();
        updateGetCertReadyState();
        return;
      }

      if (norm !== tracker.lastSubmittedUrl || tracker.state !== 'submitted') {
        tracker.state = 'pending';
        statusBadge.textContent = 'Click Submit';
        statusBadge.className = 'adobe-link-status is-pending';
        linkInput.classList.remove('is-valid', 'is-invalid');
        setSubmitBtnState('default');
        clearInlineWarning();
        updateGetCertReadyState();
      }
    }

    function onActivitySubmitClick() {
      clearFormMsg();
      const val = linkInput.value.trim();

      if (!val) {
        setInvalidFormatWarning(`Please paste your ${act.title} Adobe Express link first.`);
        linkInput.focus();
        return;
      }

      if (!isValidAdobeUrl(val)) {
        const msg = submissionService.INVALID_PREFIX_MSG;
        setInvalidFormatWarning(msg);
        toast(msg, 'error');
        linkInput.focus();
        return;
      }

      setSubmittedOk();
      trackEvent('activity_link_submitted', { activity_number: act.num });
      toast(`Activity ${act.num} submitted!`, 'success');
    }

    linkInput.addEventListener('input', onLinkInputChange);
    activitySubmitBtn.addEventListener('click', onActivitySubmitClick);
    linkInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        onActivitySubmitClick();
      }
    });

    linkValidators.push(tracker);

    const inlineLinkBox = h('div', { class: 'activity-inline-submit' },
      h('div', { class: 'sub-label-row' },
        h('label', { for: `sub-link-${act.num}`, class: 'sub-label' },
          h('span', { class: 'sub-label-emoji', 'aria-hidden': 'true' }, act.emoji),
          act.linkLabel),
        statusBadge),
      h('div', { class: 'activity-link-row' },
        linkInput,
        activitySubmitBtn),
      inlineWarning);

    // Right column: Demo Visual
    let demoVisual;
    if (act.demoType === 'image') {
      demoVisual = h('button', {
        type: 'button',
        class: 'activity-demo-img-btn',
        'aria-label': 'Click to enlarge comic strip demo',
        onClick: () => openImageZoom(act.demoImage, `${act.title} — Demo`),
      },
      h('img', { src: act.demoImage, alt: `${act.title} demo`, class: 'activity-demo-img', loading: 'eager', decoding: 'async' }),
      h('span', { class: 'demo-zoom-pill' }, icon('zoom-in', { size: 14 }), 'Click to enlarge'));
    } else if (act.demoType === 'collage') {
      demoVisual = h('div', { class: 'activity-collage-grid' },
        ...act.demoImages.map((img, i) =>
          h('button', {
            type: 'button',
            class: 'collage-tile',
            'aria-label': `Enlarge generated Goa image ${i + 1}`,
            onClick: () => openImageZoom(img.src, `Generated Image of Goa — Demo ${i + 1}`),
          },
          h('img', { src: img.src, alt: img.alt, loading: 'eager', decoding: 'async' }),
          h('span', { class: 'collage-zoom-icon', 'aria-hidden': 'true' }, icon('zoom-in', { size: 14 })))));
    } else {
      demoVisual = h('div', { class: 'activity-demo-video-wrap' },
        h('video', {
          src: act.demoVideo,
          controls: true,
          playsinline: true,
          preload: 'metadata',
          class: 'activity-demo-video',
        }));
    }

    const demoCol = h('div', { class: 'activity-demo-col' },
      h('div', { class: 'activity-demo-header' },
        h('span', { class: 'activity-demo-badge' },
          act.demoType === 'collage' ? '🖼️ 4-Image Demo Collage' : act.demoType === 'video' ? '🎬 Demo Video' : '🎨 Demo Creation')),
      demoVisual,
      h('div', { class: 'activity-demo-caption' },
        h('strong', null, `${act.demoCaptionLabel}: `),
        h('span', null, act.demoCaption)));

    return h('div', { class: 'activity-stacked-card', id: act.id },
      h('div', { class: 'activity-workspace-grid' },
        h('div', { class: 'activity-info-col' },
          h('div', { class: 'activity-box-title-row' },
            h('span', { class: 'cred-step-badge' }, String(act.num)),
            h('h3', { class: 'activity-panel-title', style: { margin: 0 } }, act.title)),
          skillsRow,
          h('p', { class: 'activity-instructions' }, act.instructions),
          h('p', { class: 'activity-ideas-heading' }, act.ideasHeading),
          ideasList,
          actions),
        demoCol),
      inlineLinkBox,
      act.num === 3 ? h('div', { class: 'get-cert-row' }, getCertBtn) : null);
  }

  const activityCards = ACTIVITIES.map(buildActivityCard);

  const assignmentForm = h('form', { class: 'activities-sequential-flow', novalidate: true },
    formMsg,
    studentDetailsCard,
    ...activityCards);

  assignmentForm.addEventListener('submit', (e) => {
    e.preventDefault();
  });

  // AIM Portal Capsule Banner (high-visibility spotlight directly below Student Activities)
  const aimCapsule = h('div', { class: 'aim-capsule-banner' },
    h('div', { class: 'aim-capsule-left' },
      h('span', { class: 'aim-capsule-star', 'aria-hidden': 'true' }, '⭐'),
      h('div', { class: 'aim-capsule-copy' },
        h('div', { class: 'aim-capsule-title-row' },
          h('strong', { class: 'aim-capsule-heading' }, 'To Explore more activities, Visit AIM'),
          h('span', { class: 'aim-capsule-tag' }, 'MORE STUDENT ACTIVITIES')),
        h('p', { class: 'aim-capsule-text' },
          'AIM — Activity Implementation Plan Portal'))),
    h('a', {
      class: 'aim-capsule-btn',
      href: CONFIG.links.aim,
      target: '_blank',
      rel: 'noopener noreferrer',
      onClick: () => trackEvent('aim_portal_click', { section: 'student' }),
    }, h('span', null, 'Click Here'), icon('external', { size: 15 })));

  // Spotlight entrance + shimmer highlight as soon as user scrolls to the AIM banner
  if (typeof IntersectionObserver !== 'undefined') {
    const aimObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          aimCapsule.classList.add('is-spotlight');
        } else {
          aimCapsule.classList.remove('is-spotlight');
        }
      });
    }, { threshold: 0.35 });
    aimObserver.observe(aimCapsule);
  } else {
    aimCapsule.classList.add('is-spotlight');
  }

  return h('section', { class: 'why-login-section student-activities-view', id: 'student-activities' },
    header,
    assignmentForm,
    aimCapsule);
}
