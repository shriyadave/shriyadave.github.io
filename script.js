document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{
  document.querySelectorAll('.filter').forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
  document.querySelectorAll('.project').forEach(project=>{project.hidden=button.dataset.filter!=='all'&&!project.dataset.category.split(' ').includes(button.dataset.filter);});
}));
const photos=[...document.querySelectorAll('.photo')];
const dialog=document.querySelector('#photo-dialog');
const dialogImg=document.querySelector('#dialog-img');
const caption=document.querySelector('#dialog-caption');
let current=0;
let opener;
function showPhoto(index){current=(index+photos.length)%photos.length;const photo=photos[current];dialogImg.parentElement.className="dialog-image-window"+(photo.dataset.crop?" photo-crop "+photo.dataset.crop:"");dialogImg.src=photo.dataset.image;dialogImg.alt=photo.querySelector('img').alt;caption.textContent=photo.dataset.caption+' · '+(current+1)+' of '+photos.length;}
photos.forEach((photo,i)=>photo.addEventListener('click',()=>{opener=photo;showPhoto(i);dialog.showModal();document.body.style.overflow='hidden';}));
dialog.querySelector('.close-dialog').addEventListener('click',()=>dialog.close());
dialog.querySelector('.gallery-prev').addEventListener('click',()=>showPhoto(current-1));
dialog.querySelector('.gallery-next').addEventListener('click',()=>showPhoto(current+1));
dialog.addEventListener('keydown',event=>{if(event.key==='ArrowLeft')showPhoto(current-1);if(event.key==='ArrowRight')showPhoto(current+1);});
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
dialog.addEventListener('close',()=>{document.body.style.overflow='';opener?.focus();});

// Read all original PDF page previews in one continuous, scrollable document.
const documentDialog = document.querySelector('#document-dialog');
const documentTitle = document.querySelector('#document-title');
const documentOriginal = document.querySelector('#document-original');
const documentDownload = document.querySelector('#document-download');
const documentCount = document.querySelector('#document-count');
const documentZoom = document.querySelector('#document-zoom');
const documentScroll = document.querySelector('#document-page-scroll');
const documentPages = document.querySelector('#document-pages');
let documentOpener = null;

function setDocumentZoom(preservePosition = false) {
  const previousRange = Math.max(1, documentScroll.scrollHeight - documentScroll.clientHeight);
  const position = documentScroll.scrollTop / previousRange;
  const zoom = Number(documentZoom.value);
  documentPages.style.width = 'min(' + zoom + '%, ' + (850 * zoom / 100) + 'px)';
  if (preservePosition) {
    requestAnimationFrame(() => {
      documentScroll.scrollTop = position * Math.max(0, documentScroll.scrollHeight - documentScroll.clientHeight);
    });
  }
}

function createDocumentPage(record, title, pageNumber) {
  const figure = document.createElement('figure');
  figure.className = 'document-page';
  figure.setAttribute('role', 'listitem');
  const image = document.createElement('img');
  image.alt = title + ', page ' + pageNumber + ' of ' + record.pages;
  const size = record.pageSizes?.[pageNumber - 1] || [1224, 1584];
  image.width = size[0];
  image.height = size[1];
  image.loading = pageNumber <= 2 ? 'eager' : 'lazy';
  image.decoding = 'async';
  const error = document.createElement('p');
  error.className = 'document-page-error';
  error.hidden = true;
  error.textContent = 'This page could not be displayed. Select Open original PDF or Download PDF above.';
  image.addEventListener('error', () => {
    image.hidden = true;
    error.hidden = false;
  });
  image.src = record.pageRoot + '/page-' + pageNumber + '.webp';
  const label = document.createElement('figcaption');
  label.textContent = 'Page ' + pageNumber + ' of ' + record.pages;
  figure.append(image, error, label);
  return figure;
}

function openDocument(slug, trigger) {
  const record = portfolioDocuments[slug];
  if (!record || documentDialog.open) return;
  const card = document.querySelector('[data-document="' + slug + '"]');
  documentOpener = trigger;
  const title = card.querySelector('h3').textContent.trim();
  documentTitle.textContent = title;
  documentOriginal.href = record.file;
  documentDownload.href = record.file;
  documentDownload.download = record.file.split('/').pop();
  documentCount.textContent = record.pages + (record.pages === 1 ? ' page' : ' pages');
  const content = document.createDocumentFragment();
  for (let page = 1; page <= record.pages; page++) {
    content.append(createDocumentPage(record, title, page));
  }
  documentPages.replaceChildren(content);
  documentZoom.value = '100';
  setDocumentZoom();
  documentDialog.showModal();
  document.body.style.overflow = 'hidden';
  documentScroll.scrollTop = 0;
  documentScroll.scrollLeft = 0;
  documentScroll.focus({preventScroll: true});
}

document.querySelectorAll('[data-open-document]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openDocument(link.dataset.openDocument, link);
  });
});
document.querySelectorAll('.project[data-document]').forEach(card => {
  card.addEventListener('click', event => {
    if (event.target.closest('a,button,summary,details,select') || String(window.getSelection()).trim()) return;
    const titleLink = card.querySelector('.project-title-link');
    if (card.hasAttribute('data-slideshow')) {
      titleLink.click();
      return;
    }
    openDocument(card.dataset.document, titleLink);
  });
});
documentZoom.addEventListener('change', () => setDocumentZoom(true));
document.querySelector('#document-close').addEventListener('click', () => documentDialog.close());
documentDialog.addEventListener('click', event => {
  if (event.target === documentDialog) documentDialog.close();
});
documentDialog.addEventListener('close', () => {
  document.body.style.overflow = '';
  documentPages.replaceChildren();
  documentOpener?.focus();
});

// The complete presentation is hosted as local slide images.
const slideshowDialog = document.querySelector('#slideshow-dialog');
const slideshowImage = document.querySelector('#slideshow-image');
const slideshowClose = document.querySelector('#slideshow-close');
const slideshowPrev = document.querySelector('#slideshow-prev');
const slideshowNext = document.querySelector('#slideshow-next');
const slideshowCount = document.querySelector('#slideshow-count');
const slideshowAlt = ["S. 7 (Life, Liberty, and Security of the Person) November 9th, 2026 Clinical Trials, Autonomy & Section 77 Section Patient autonomy, informed consent, and access to experimental treatment Bhavika, Menna, Shriya, Viona & Wardah", "Clinical Trials Definition Q & A: Clinical trials evaluate health interventions in If an experimental drug might save your life, people to learn about their effects, safety or should the government be able to stop you effectiveness. [1] from taking it? Section 7 protects life, liberty and security of Yes / No / Unsure? the person. [2]", "Health Canada Drug Trials Trials in in Reviews sponsors’ clinical trial applications Drug under the federal Food and Drug Regulations, including drug quality, safety evidence and the Canada proposed protocol. [3,4] Canada REB Approval An REB must approve the trial at each site before it begins. It reviews consent, risks and participant safeguards. [4,5] Scientific Validity Trials need a scientifically sound protocol and reliable methods. Authorization permits research, but does not establish individual benefit. [1,3,4]", "Consent and Consent and Safety Safety Consent Consent Maya Maya Free, informed and ongoing. Maya seeks individual reconsideration of Participants may withdraw and must monitored access after suspension. receive important new information. Whether monitoring can prevent serious [4,6] harm remains uncertain. Safety Safety Section 77 Section Sponsors monitor and report serious Identify the restriction’s objective. Test unexpected reactions. Health Canada arbitrariness, overbreadth and gross can suspend trials to prevent harm. disproportionality. Section 1 addresses [4,5] justification separately. [2]", "Section 7: Section 7: Life, Life, Liberty, & Liberty, & Security Security of the of the Person Person [2] [2] LIFE LIFE TWO-STEP ANALYSIS TWO-STEP ANALYSIS Government action that causes or increases the risk of death. 1.Has government action deprived LIBERTY LIBERTY someone of a protected interest? Protects fundamental personal decisions, including certain medical 2.Does the deprivation violate the choices and bodily autonomy . principles of fundamentsal justice? SECURITY OF SECURITY OF THE THE PERSON PERSON Protects physical and psychological A sufficient causal connection between integrity against serious state-caused harm. government action and the deprivation is required.", "Principles of Principles of [2] Fundamental Justice Justice [2] Fundamental Before applying the three tests, courts identify the purpose of the challenged law or government action. ARBITRARINESS A deprivation is arbitrary when it has no rational connection to the government’s objective. OVERBREADTH A measure is oberbroad when it extends to circumstances that have no connection to its objective. GROSS DISPROPORTIONALITY A deprivation is grossly disproportionate when its effects on Section 7 rights are so severe that they are completely out of proportion to the government’s objective.", "Section 1: Section 1: Justifying Justifying aa Charter Infringement Infringement [2] Charter WHERE DOES WHERE DOES SECTION SECTION 11 FIT? FIT? If a Section 7 violation is established, courts may separately consider whether the infringement is demonstrably justified under Section 1 of the Charter. Section 7 violations are rarely justified under Section 1.", "A Section 7 violation can arise from a breach of any one principle of fundamental justice. [7] [7] [8] [8] CARTER v. CARTER v. CANADA CANADA (2015 (2015 SCC SCC 5) 5) CANADA v. CANADA v. PHS PHS (2011 (2011 SCC SCC 44) 44) Overbreadth Arbitrariness & Gross Disproportionality Challenged the blanket prohibition on physician- Challenged the refusal to exempt a supervised assisted dying. injection facility from federal drug laws. The prohibition aimed to protect vulnerable Evidence showed that the facility saved lives individuals but also restricted competent adults without undermining public safety. who fell outside that protective objective. FINDING: The refusal was arbitrary and grossly FINDING: The prohibition was overbroad and disproportionate. violated Section 7. Section 77 in Section in Practice: Practice: Carter & Carter & PHS PHS", "When standard When standard treatment treatment options options are are exhausted, should exhausted, should patients patients be be allowed allowed Experimental to accept to accept serious serious risks risks for for aa possible possible Experimental chance at chance at survival? survival? Medical Treatments Medical Treatments Patient Autonomy Informed Consent Choice, Risk Choice, Risk & & Fairness Fairness Patient Safety Fairness in clinical research", "Patient Autonomy Patient Autonomy & & Informed Consent Patient Autonomy Patients have the right to make decisions about their healthcare. Experimental treatments may offer hope when standard options fail. Patients should be able to accept risks if they understand the possible consequences. Doctors must balance patient choice with their responsibility to prevent harm. Informed Consent Understand the purpose of the clinical trial. Know the potential benefits and risks. Understand placebo and control groups. Know that participation is voluntary and withdrawal is allowed.", "Henrietta Lacks When Consent Was Never Given The Story Diagnosed with cervical cancer at Johns Hopkins Hospital in 1951. Her cells were taken and used for research without her knowledge or consent. Those cells became the HeLa cell line and transformed biomedical research. Why It Why It Matters Matters Consent to medical treatment is not the same as consent to research. Scientific benefit does not erase the ethical problem of non-consensual use. Her story raises questions about autonomy, dignity, and control over the body. Key question: Can the scientific benefits of research justify using someone's biological material without their knowledge or consent? Historical research-ethics example, not a Charter court case.", "HeLa Cells HeLa Cells & & Why Why They They Matter HeLa Cells First immortal human cell line. Used in vaccine development, cancer research, genetics, and virology. Helped transform modern biomedical research. TCPS 22 (2022) TCPS (2022) •• Article Article 12.22 12.22 TCPS 2, Article 12.22 allows an exemption from REB review for research relying exclusively on the re-use of identified human somatic cell lines when all specified conditions are met. 1. Cell line is publicly available and identified. 2. Consent is impossible or impractical to seek. 3. Known consent terms are respected. 4. Research is unlikely to harm the participant. Key Distinction : Exemption for re-use ≠ permission to collect tissue without consent Historical research-ethics example, not a Charter court case.", "Weiss c. Weiss c. Solomon Solomon 1989 The Case Mr. Weiss joined a research protocol after cataract surgery. The study required three fluorescein angiograms and offered no RESEARCH therapeutic benefit. N S E N T F ORM CO After a fluorescein injection, he suffered cardiac arrest and died. The rare but fatal risk had not been adequately disclosed. Research Study es Procedur Why It Matters Risks (including rare risks ) n efit Duty of disclosure: In non-therapeutic research, investigators o T he ra peutic Be N n must disclose all known risks, including rare or remote risks with n ta ry Participatio Volu serious consequences. Scope of consent: Disclosure must cover risks associated with nt Signature Date ticipa research procedures, including tests used to monitor the study. Par Institutional responsibility: The court held the researcher and hospital responsible for inadequate risk disclosure and participant protection. Key question: If a participant signs a consent form but is not told HEALTH LAW about a rare, potentially fatal risk, can their consent truly be & RESEARCH E T H IC S considered informed? Legal significance: Weiss c. Solomon, [1989] R.J.Q. 731 (Que. S.C.) | Research consent and institutional liability | Not a Charter section 7 case.", "Weiss c.c. Solomon Weiss Solomon & & Research Consent Key Takeaways A signed consent form is not necessarily sufficient. Researchers must disclose known serious risks, even where the likelihood is low. Research-related procedures and institutional safety responsibilities matter. Key distinction: valid research consent depends on meaningful disclosure, not just participation. Weiss c. Solomon (1989) • informed consent in non-therapeutic research", "Section 7: Life, Liberty, and the Security of the Person Bridging the Bridging the Cases Cases From the absence of consent to the adequacy of risk disclosure Henrietta Lacks (1951) Weiss v. Solomon (1989) Tissue was used for A research research without her participant was not knowledge or consent. adequately informed of serious risks associated with research procedures. Was there informed permission Focus: for research use? Focus: Was the disclosure sufficient for meaningful research consent? Historical research-ethics example Canadian research-consent court decision The connection: Both examples concern informed research participation. Neither establishes a section 7 right to experimental treatment. Maya Chen's case asks a different question: when can the government constitutionally restrict access despite a patient's informed choice?", "The The Facts Facts Maya Chen, 24, has relapsed leukaemia and has exhausted Maya Chen Maya standard treatments. She is enrolled in a Phase II clinical trial of NX-17 and has Chen already experienced a partial response. Two of 45 participants develop serious cardiac complications. Health Canada suspends the trial pending investigation. A Section A Section 7 7 Charter Charter Challenge Challenge Maya's oncologist estimates that she may have four to six months to live without another effective treatment. What What Is Is Maya Maya Challenging? Challenging? Maya accepts the initial emergency suspension. She challenges its continuation and Health Canada's handling of a request C Cl li in ni ic ca toassess the restriction. al l T Tr ri ia al l Experimental C What Is What Is She She Seeking? Coon Experimental nt iin t nuue Seeking? e T T r riia al Drug S Suus l sppe (Phase II (Phase II Trial) e n ndd T Tr Trial) r iia all An individualized, evidence-based reconsideration, not an automatic right to receive NX-17.", "Maya Chen Case Study Let’s Split Up For the next part of the session, you will work in two groups Class to analyze the Maya Chen case from different perspectives. Class Breakout Breakout Group A Group B Maya’s Side Health Canada’s Side Argue that the suspension Argue that the of the trial violates Maya’s suspension is a justified Section 7 rights. and lawful decision. Before arguing, both teams must identify: The government decision being challenged, its safety objective, the section 7 deprivation, the strongest principle of fundamental justice, and the remedy or outcome their side seeks.", "Argue Argue for for Maya Maya Chen Chen Then invite Health Canada to challenge her claim Your task Explain how the continued Next Next step step suspension could affect Maya's life, liberty or security of the person. Challenge from Health Canada: Is there sufficient Select the strongest section 7 principle and explain why it evidence to distinguish Maya applies. from other participants? How would Health Canada Consider whether individualized reassessment is different from defend the suspension? demanding a constitutional right to NX-17. What safety concerns or legal limits weaken Maya’s claim? Identify what remedy Maya should request. Discussion prompt: First argue for the patient, then switch roles and let Health Canada respond.", "Health Canada Health Canada Team: Team: Instructions Instructions Your role: Represent Health Canada and defend the decision to suspend the NX-17 trial. Your Tasks Build Your Build Your Case Case Use Evidence Use Evidence Prepare to Prepare to Respond Respond Explain why continued Consider the serious Challenge Maya's claim that suspension may remain cardiac events, an individualized exception necessary to prevent serious uncertainty about their would necessarily be safe or harm. causes and the limits of constitutionally required. monitoring. Remember: Your goal is to show why the continued restriction remains connected to the legitimate safety objective, even when Maya faces serious personal consequences.", "Maya Chen Progressive Fact Reveals Reveal One: The Safety Risk New information One of the two participants who developed cardiac complications has died. The other recovered. The cause of the events remains uncertain. Ask Yourself: Does this strengthen Health Canada’s position? Is there still an argument against continuing the suspension?", "Maya Chen Progressive Fact Reveals Reveal Two: Maya’s Individual Risk Profile New information Maya’s cardiologist finds she does not have the pre-existing cardiac features seen in the two affected participants. However, researchers have not established whether those features caused the complications. Ask Yourself: Does this support an overbreadth argument? Or is there still insufficient evidence that Maya falls outside the relevant safety risk?", "Maya Chen Progressive Fact Reveals Reveal Three: Can Monitoring Prevent Harm? New information The sponsor proposes continuing NX-17 only for participants already responding to treatment, with intensive ECG monitoring and immediate clinical backup. Health Canada remains concerned because the previous complications progressed rapidly and monitoring has not been shown to provide adequate warning. Ask Yourself: Is continued suspension justified, or should Health Canada reconsider a narrower approach? What additional evidence would change your position?", "Final Research consent and constitutional rights answer different questions. Takeaway Henrietta Lacks demonstrates the importance of permission and respect in research. Weiss establishes duties of meaningful risk disclosure. Maya’s case asks whether a government’s continuing safety restriction violates section 7. The answer depends on the specific decision, the government’s objective, the evidence, the applicable principle of fundamental justice and the appropriate remedy.", "Thank You", "References 1. Health Canada. Clinical trials and drug safety [Internet]. Ottawa (ON): Government of Canada; [cited 2026 Nov 5]. Available from: https://www.canada.ca/en/health-canada/services/clinical-trials.html 2. Department of Justice Canada. Charterpedia: section 7 – life, liberty and security of the person [Internet]. Ottawa (ON): Government of Canada; [cited 2026 Nov 5]. Available from: https://justice.gc.ca/eng/csj- sjc/rfc-dlc/ccrf-ccdl/check/art7.html 3. Health Canada. Guidance document for clinical trial sponsors: clinical trial applications [Internet]. Ottawa (ON): Government of Canada; 2013 [cited 2026 Nov 5]. Available from: https://www.canada.ca/en/health-canada/services/drugs-health-products/drug-products/applications-submissions/guidance-documents/clinical-trials/clinical-trial-sponsors-applications.html 4. Food and Drug Regulations, C.R.C., c. 870 (Can.) [Internet]. [cited 2026 Nov 5]. Available from: https://laws-lois.justice.gc.ca/eng/regulations/C.R.C.,_c._870/ 5. Canadian Institutes of Health Research, Natural Sciences and Engineering Research Council of Canada, Social Sciences and Humanities Research Council of Canada. Tri-Council policy statement: ethical conduct for research involving humans – TCPS 2 (2022). Chapter 11: clinical trials [Internet]. Ottawa (ON): Government of Canada; 2022 [cited 2026 Nov 5]. Available from: https://ethics.gc.ca/eng/tcps2- eptc2_2022_chapter11-chapitre11.html 6. Canadian Institutes of Health Research, Natural Sciences and Engineering Research Council of Canada, Social Sciences and Humanities Research Council of Canada. Tri-Council policy statement: ethical conduct for research involving humans – TCPS 2 (2022). Chapter 3: the consent process [Internet]. Ottawa (ON): Government of Canada; 2022 [cited 2026 Nov 5]. Available from: https://ethics.gc.ca/eng/tcps2- eptc2_2022_chapter3-chapitre3.html 7. Carter v Canada (Attorney General), 2015 SCC 5, [2015] 1 SCR 331. 8. Canada (Attorney General) v PHS Community Srvices Society, 2011 SCC 44, [2011] 3 SCR 134. 9. Berg R. Experimental treatments – supporting patient choice while protecting them from harm [Internet]. Nuffield Council on Bioethics; 2024 Oct 9 [cited 2026 Nov 6]. Available from: https://www.nuffieldbioethics.org/news-blog/experimental-treatments-supporting-patient-choice-while-protecting-them-from-harm/ 10. Center for Drug Evaluation and Research. Enhancing participation in clinical trials: eligibility criteria, enrollment practices, and trial designs [Internet]. US Food and Drug Administration; 2025 Dec 15 [cited 2026 Nov 6]. Available from: https://www.fda.gov/regulatory-information/search-fda-guidance-documents/enhancing-participation-clinical-trials-eligibility-criteria-enrollment-practices-and-trial-designs 11. Government of Canada. Tri-Council policy statement: ethical conduct for research involving humans – TCPS 2 (2022) – Chapter 1: Ethics framework [Internet]. 2023 Jan 11 [cited 2026 Nov 6]. Available from: https://ethics.gc.ca/eng/tcps2-eptc2_2022_chapter1-chapitre1.html 12. Government of Canada. Tri-Council policy statement: ethical conduct for research involving humans – TCPS 2 (2022) – Chapter 11: Clinical trials [Internet]. 2023 Jan 11 [cited 2026 Nov 6]. Available from: https://ethics.gc.ca/eng/tcps2-eptc2_2022_chapter11-chapitre11.html 13. Gupta U, Verma M. Placebo in clinical trials. Perspect Clin Res. 2013;4(1):49-52. doi:10.4103/2229-3485.106383. 14. Health Canada. Research Ethics Board: consent process [Internet]. Health Canada; 2022 Jan 13 [cited 2026 Nov 6]. Available from: https://www.canada.ca/en/health-canada/services/science-research/science- advice-decision-making/research-ethics-board/consent-process.html 15. Johnson FR, Özdemir S, Mansfield C, Hass S, Siegel CA, Sands BE. Are adult patients more tolerant of treatment risks than parents of juvenile patients? Risk Anal. 2009;29(1):121-36. doi:10.1111/j.1539- 6924.2008.01135.x. 16. Sedig L. What’s the role of autonomy in patient- and family-centered care when patients and family members don’t agree? AMA J Ethics. 2020;18(1):12-17. doi:10.1001/journalofethics.2017.18.1.ecas2-1601. 17. Ubel PA, Scherr KA, Fagerlin A. Autonomy: what’s shared decision making have to do with it? Am J Bioeth. 2019;18(2):11-12. doi:10.1080/15265161.2017.1409844. 18. Canadian Charter of Rights and Freedoms, ss 1, 7, Part I of the Constitution Act, 1982, being Schedule B to the Canada Act 1982 (UK), 1982, c 11 [Internet]. [cited 2026 Nov 5]. Available from: https://laws- lois.justice.gc.ca/eng/const/fulltext.html 19. Health Canada. Guidance document: Part C, Division 5 of the Food and Drug Regulations: Drugs for Clinical Trials Involving Human Subjects (GUI-0100). Version 4 [Internet]. Ottawa (ON): Health Canada; 2026 [cited 2026 Nov 5]. Available from: https://www.canada.ca/en/health-canada/services/drugs-health-products/compliance-enforcement/good-clinical-practices/guidance-documents/guidance-drugs- clinical-trials-human-subjects-gui-0100.html 20. Canada (Attorney General) v Bedford, 2013 SCC 72, [2013] 3 SCR 1101. 21. National Institutes of Health. The NIH-Lacks Family Agreement [Internet]. Bethesda (MD): National Institutes of Health; [cited 2026 Nov 5]. Available from: https://grants.nih.gov/policy-and-compliance/policy- topics/sharing-policies/dms/privacy/nih-lacks-family-agreement 22. Canadian Institutes of Health Research; Natural Sciences and Engineering Research Council of Canada; Social Sciences and Humanities Research Council of Canada. Tri-Council Policy Statement: Ethical Conduct for Research Involving Humans: TCPS 2 (2022) [Internet]. Ottawa (ON): Government of Canada; 2022 [cited 2026 Nov 5]. Available from: https://ethics.gc.ca/eng/documents/tcps2-2022-en.pdf 23. Weiss c Solomon, [1989] RJQ 731 (Que CS)."];
const slideshowTotal = slideshowAlt.length;
let slideshowOpener = null;
let slideIndex = 0;
function showSlide(index) {
  slideIndex = Math.max(0, Math.min(slideshowTotal - 1, index));
  slideshowImage.src = 'documents/slides/clinical-trials/slide-' + (slideIndex + 1) + '.webp';
  slideshowImage.alt = 'Slide ' + (slideIndex + 1) + ': ' + slideshowAlt[slideIndex];
  slideshowCount.textContent = 'Slide ' + (slideIndex + 1) + ' of ' + slideshowTotal;
  slideshowPrev.disabled = slideIndex === 0;
  slideshowNext.disabled = slideIndex === slideshowTotal - 1;
  if (slideIndex < slideshowTotal - 1) {
    new Image().src = 'documents/slides/clinical-trials/slide-' + (slideIndex + 2) + '.webp';
  }
}
document.querySelectorAll('[data-open-slideshow]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    if (slideshowDialog.open) return;
    slideshowOpener = link;
    showSlide(0);
    slideshowDialog.showModal();
    document.body.style.overflow = 'hidden';
    slideshowClose.focus();
  });
});
slideshowPrev.addEventListener('click', () => showSlide(slideIndex - 1));
slideshowNext.addEventListener('click', () => showSlide(slideIndex + 1));
slideshowDialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') { event.preventDefault(); showSlide(slideIndex - 1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); showSlide(slideIndex + 1); }
  if (event.key === 'Home') { event.preventDefault(); showSlide(0); }
  if (event.key === 'End') { event.preventDefault(); showSlide(slideshowTotal - 1); }
});
slideshowClose.addEventListener('click', () => slideshowDialog.close());
slideshowDialog.addEventListener('click', event => {
  if (event.target === slideshowDialog) slideshowDialog.close();
});
slideshowDialog.addEventListener('close', () => {
  slideshowImage.removeAttribute('src');
  document.body.style.overflow = '';
  slideshowOpener?.focus();
});
