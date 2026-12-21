export const UNFOLDING_CASE_STUDIES = [
  {
    id: 'case-hf-digoxin',
    title: 'Acute Decompensated Heart Failure',
    patient: 'Elena M., 72 y/o Female',
    setting: 'Emergency Department → Telemetry Unit',
    category: 'Physiological Adaptation & Pharmacology',
    difficulty: 'Hard',
    summary:
      '72-year-old female with chronic HFrEF (EF 30%), atrial fibrillation, and CKD stage 3 presents with worsening orthopnea, 4.1 kg weight gain over 4 days, and new visual halos.',
    ehrTabs: {
      notes: [
        {
          unlockStep: 0,
          time: '08:00 — ED Triage',
          text: 'Client arrives via EMS sitting upright in tripod position. Reports needing 4 pillows to sleep for the past 3 nights and waking up gasping for air. States, "I feel nauseated and the hallway lights look like they have yellow-green rings around them." Home meds: furosemide 40 mg PO daily, digoxin 0.25 mg PO daily, lisinopril 10 mg PO daily, apixaban 5 mg PO BID. Reports doubling her furosemide on her own for 3 days because of ankle swelling.',
        },
        {
          unlockStep: 2,
          time: '08:25 — Focused Assessment',
          text: 'Bibasilar coarse crackles heard halfway up posterior lung fields. S3 ventricular gallop present at apex. Jugular venous distention (JVD) noted at 45 degrees. 3+ pitting edema bilaterally to mid-shin. Coughing up small amounts of pink-tinged frothy sputum. Apical pulse 52 bpm, irregular.',
        },
        {
          unlockStep: 5,
          time: '12:30 — Telemetry Reassessment (4 hrs post-interventions)',
          text: 'Client resting comfortably in semi-Fowler’s position (30°), speaking in full sentences. Breath sounds show faint crackles at extreme bases only. No further pink sputum. Urine output 1,150 mL clear pale yellow over the past 4 hours. Nausea and visual halos have improved; digoxin held and IV potassium chloride 40 mEq infused.',
        },
      ],
      vitals: [
        {
          unlockStep: 0,
          time: '08:00 (Arrival)',
          bp: '166/96 mmHg',
          hr: '52 bpm (irregular)',
          rr: '28 /min',
          spo2: '87% on room air',
          temp: '36.7 °C (98.1 °F)',
          flags: ['BP ↑', 'HR ↓', 'RR ↑', 'SpO2 ↓'],
        },
        {
          unlockStep: 3,
          time: '08:45 (On 4L O2 NC)',
          bp: '158/92 mmHg',
          hr: '50 bpm (PVCs noted)',
          rr: '24 /min',
          spo2: '93% on 4L NC',
          temp: '36.7 °C',
          flags: ['HR ↓', 'PVCs', 'RR ↑'],
        },
        {
          unlockStep: 5,
          time: '12:30 (4 hrs Post-Tx)',
          bp: '128/76 mmHg',
          hr: '68 bpm (controlled AFib)',
          rr: '18 /min',
          spo2: '96% on 2L NC',
          temp: '36.8 °C',
          flags: ['Improving'],
        },
      ],
      labs: [
        {
          unlockStep: 1,
          time: '08:15 — STAT Labs',
          values: [
            { name: 'BNP', value: '1,480 pg/mL', normal: '< 100', status: 'high' },
            { name: 'Potassium (K+)', value: '2.9 mEq/L', normal: '3.5 – 5.0', status: 'low' },
            { name: 'Magnesium (Mg2+)', value: '1.4 mEq/L', normal: '1.5 – 2.5', status: 'low' },
            { name: 'Digoxin Level', value: '2.6 ng/mL', normal: '0.5 – 0.9', status: 'high' },
            { name: 'Creatinine', value: '1.7 mg/dL', normal: '0.6 – 1.2', status: 'high' },
            { name: 'Troponin I', value: '0.02 ng/mL', normal: '< 0.04', status: 'normal' },
          ],
        },
        {
          unlockStep: 5,
          time: '12:15 — Repeat BMP',
          values: [
            { name: 'Potassium (K+)', value: '3.9 mEq/L', normal: '3.5 – 5.0', status: 'normal' },
            { name: 'Magnesium (Mg2+)', value: '2.0 mEq/L', normal: '1.5 – 2.5', status: 'normal' },
            { name: 'Creatinine', value: '1.6 mg/dL', normal: '0.6 – 1.2', status: 'high' },
          ],
        },
      ],
      orders: [
        {
          unlockStep: 3,
          time: '08:40 — Provider Orders',
          items: [
            'Continuous 5-lead telemetry & pulse oximetry',
            'Titrate supplemental O2 to maintain SpO2 ≥ 92%',
            'Hold digoxin; prepare digoxin immune Fab on standby if unstable dysrhythmias occur',
            'IV potassium chloride 10 mEq/hr × 4 hrs via infusion pump; IV magnesium sulfate 2 g over 2 hrs',
            'IV furosemide 40 mg push once K+ repletion initiated; strict I&O and daily weights',
          ],
        },
      ],
    },
    steps: [
      {
        cjmm: '1. Recognize Cues',
        type: 'sata',
        stem: 'Review the 08:00 ED Triage Nurses’ Note and Arrival Vital Signs. Which findings require IMMEDIATE follow-up by the nurse? Select all that apply.',
        options: [
          'SpO2 of 87% on room air with respiratory rate of 28/min.',
          'Reports nausea and yellow-green visual halos around lights.',
          'Apical heart rate of 52 bpm (irregular).',
          'Temperature of 36.7 °C (98.1 °F).',
          'Client doubled her home furosemide dose for 3 days.',
        ],
        correct: [0, 1, 2, 4],
        rationale:
          'Hypoxemia (SpO2 87%) and tachypnea (RR 28) signal acute pulmonary edema. Nausea, yellow-green halos (xanthopsia), and bradycardia (HR 52) are classic signs of digoxin toxicity, which is directly precipitated by self-doubling a loop diuretic (furosemide → potassium depletion). A temperature of 36.7 °C is normal.',
        takeaway: 'Always link medication history to cues: extra loop diuretic → low K+ → digoxin toxicity.',
      },
      {
        cjmm: '2. Analyze Cues',
        type: 'single',
        stem: 'Review the newly posted 08:15 STAT Labs. Which pathophysiologic relationship BEST explains this client’s digoxin level of 2.6 ng/mL?',
        options: [
          'Elevated BNP directly blocks hepatic metabolism of digoxin.',
          'Hypokalemia (2.9 mEq/L) and hypomagnesemia (1.4 mEq/L) increase digoxin binding to cardiac Na+/K+ ATPase pumps, intensifying toxicity.',
          'Normal Troponin I indicates digoxin is failing to reach myocardial tissue.',
          'Apixaban increases intestinal absorption of oral digoxin.',
        ],
        correct: [1],
        rationale:
          'Digoxin competes directly with potassium at the myocardial Na+/K+ ATPase receptor. When serum K+ (and Mg2+) drop from aggressive furosemide dosing—combined with impaired renal clearance (Cr 1.7 mg/dL)—digoxin binds excessively, triggering toxicity and dangerous ventricular dysrhythmias.',
        takeaway: 'Low K+ + Low Mg2+ + High Creatinine = extreme digoxin toxicity risk.',
      },
      {
        cjmm: '3. Prioritize Hypotheses',
        type: 'single',
        stem: 'After reviewing the 08:25 Focused Assessment (coarse crackles, pink frothy sputum, SpO2 87%, HR 52 with PVCs), which nursing priority comes FIRST?',
        options: [
          'Impaired gas exchange and acute hypoxemia from cardiogenic pulmonary edema.',
          'Deficient knowledge regarding safe home diuretic dosing.',
          'Impaired skin integrity related to 3+ bilateral lower-extremity pitting edema.',
          'Imbalanced nutrition related to nausea and anorexia.',
        ],
        correct: [0],
        rationale:
          'Using ABCs (Airway, Breathing, Circulation), acute pulmonary edema causing SpO2 87%, tachypnea (RR 28), and pink frothy sputum is an immediate threat to oxygenation and life. Teaching, skin integrity, and nutrition are addressed only after oxygenation and cardiac rhythm are stabilized.',
        takeaway: 'ABCs always win: restore oxygenation (high-Fowler’s + O2) and cardiac monitoring before education.',
      },
      {
        cjmm: '4. Generate Solutions',
        type: 'sata',
        stem: 'Which interventions should the nurse anticipate and prepare to implement based on the 08:40 Provider Orders and current telemetry? Select all that apply.',
        options: [
          'Position the client in high-Fowler’s with legs dependent to reduce venous return.',
          'Administer IV potassium chloride 40 mEq as a rapid IV push over 2 minutes.',
          'Place the client on continuous ECG telemetry to watch for heart block or ventricular dysrhythmias.',
          'Hold the scheduled morning dose of digoxin.',
          'Administer supplemental oxygen to maintain SpO2 ≥ 92%.',
        ],
        correct: [0, 2, 3, 4],
        rationale:
          'High-Fowler’s positioning reduces preload and eases dyspnea, continuous telemetry monitors for digoxin-induced arrhythmias, holding digoxin prevents further toxicity, and oxygen treats hypoxemia. NEVER administer IV potassium as an IV push—rapid IV KCl causes fatal cardiac arrest (max peripheral rate is typically 10 mEq/hr via infusion pump).',
        takeaway: 'NEVER push IV potassium—always dilute and infuse via a smart pump.',
      },
      {
        cjmm: '5. Take Action',
        type: 'single',
        stem: 'While infusing IV potassium chloride at 10 mEq/hr through a peripheral IV in the right forearm, the client reports burning pain along the vein. Assessment shows mild redness without swelling, and blood return is present. What is the nurse’s BEST action?',
        options: [
          'Increase the infusion rate so the irritation finishes faster.',
          'Slow the infusion rate per protocol or request a more dilute concentration, and assess the IV site frequently.',
          'Add 1 mL of lidocaine directly into the potassium bag without an order.',
          'Discontinue potassium replacement permanently and document client refusal.',
        ],
        correct: [1],
        rationale:
          'Potassium is a known venous irritant. When the IV remains patent without infiltration/extravasation, slowing the infusion rate or using a more dilute solution (or a larger proximal vein) reduces discomfort while safely correcting critical hypokalemia (2.9 mEq/L). Never speed up KCl or add medications without a provider order.',
        takeaway: 'For peripheral KCl burning with a patent line: slow rate, dilute further, or move to a larger vein.',
      },
      {
        cjmm: '6. Evaluate Outcomes',
        type: 'sata',
        stem: 'Review the 12:30 Telemetry Reassessment, Vital Signs, and Repeat BMP. Which findings indicate that the client is responding POSITIVELY to treatment? Select all that apply.',
        options: [
          'SpO2 improved to 96% on 2L nasal cannula with RR 18/min.',
          'Urine output of 1,150 mL over 4 hours with crackles reduced to faint bases only.',
          'Serum potassium normalized to 3.9 mEq/L and magnesium to 2.0 mEq/L.',
          'Heart rate stabilized at 68 bpm without PVCs, and visual halos resolved.',
          'Creatinine remains 1.6 mg/dL, indicating acute complete renal recovery.',
        ],
        correct: [0, 1, 2, 3],
        rationale:
          'Improved oxygenation on lower O2, brisk diuresis (1,150 mL) clearing pulmonary crackles, normalized electrolytes (K+ 3.9, Mg2+ 2.0), and resolution of bradycardia/PVCs/halos all confirm effective response. Creatinine of 1.6 mg/dL is still elevated (baseline CKD stage 3) and requires continued monitoring—not "complete renal recovery."',
        takeaway: 'Evaluate every organ system targeted by therapy: lungs (SpO2/crackles), heart (HR/rhythm), kidneys (UOP), and labs (K+/Mg2+).',
      },
    ],
  },
  {
    id: 'case-postop-sepsis',
    title: 'Post-Operative Sepsis & Septic Shock',
    patient: 'Marcus T., 64 y/o Male',
    setting: 'Surgical Step-Down Unit → ICU',
    category: 'Physiological Adaptation & Risk Reduction',
    difficulty: 'Hard',
    summary:
      '64-year-old male, post-op day 2 from a laparoscopic-converted-to-open sigmoid colectomy for perforated diverticulitis, develops acute confusion, fever, and hypotension.',
    ehrTabs: {
      notes: [
        {
          unlockStep: 0,
          time: '14:00 — Surgical Step-Down Note',
          text: 'Client who was alert and oriented ×4 at 10:00 is now newly restless and disoriented to place. Skin is warm, flushed, and diaphoretic. Midline abdominal incision has increased erythema, induration, and foul-smelling purulent drainage soaking through the dressing. Client reports worsening diffuse abdominal pain (8/10) and chills.',
        },
        {
          unlockStep: 2,
          time: '14:20 — Rapid Response Evaluation',
          text: 'Rapid Response Team at bedside. Urine output via Foley catheter has dropped to 15 mL over the past 2 hours (dark amber). Client weighs 80 kg. Peripheral IV (20G left hand) is patent; second 18G IV established in right antecubital fossa.',
        },
        {
          unlockStep: 5,
          time: '16:30 — ICU Reassessment (Post 1-Hour Bundle & Norepinephrine)',
          text: 'Completed 2,400 mL (30 mL/kg) IV Lactated Ringer’s bolus and initiated broad-spectrum IV piperacillin-tazobactam + vancomycin after 2 sets of peripheral blood cultures were drawn. Norepinephrine infusion started via central line for persistent hypotension; MAP now 68 mmHg. Client is more alert and oriented ×3; urine output increased to 45 mL/hr.',
        },
      ],
      vitals: [
        {
          unlockStep: 0,
          time: '14:00 (Change in Status)',
          bp: '86/48 mmHg (MAP 61)',
          hr: '126 bpm',
          rr: '26 /min',
          spo2: '94% on room air',
          temp: '39.2 °C (102.6 °F)',
          flags: ['BP ↓', 'MAP ↓', 'HR ↑', 'RR ↑', 'Temp ↑'],
        },
        {
          unlockStep: 3,
          time: '14:30 (Pre-Vasopressor)',
          bp: '80/44 mmHg (MAP 56)',
          hr: '132 bpm',
          rr: '28 /min',
          spo2: '95% on 4L NC',
          temp: '39.1 °C',
          flags: ['MAP < 65', 'HR ↑↑', 'RR ↑'],
        },
        {
          unlockStep: 5,
          time: '16:30 (ICU Post-Tx)',
          bp: '104/52 mmHg (MAP 69)',
          hr: '98 bpm',
          rr: '20 /min',
          spo2: '97% on 2L NC',
          temp: '37.9 °C',
          flags: ['MAP ≥ 65', 'Stabilizing'],
        },
      ],
      labs: [
        {
          unlockStep: 1,
          time: '14:15 — STAT Sepsis Panel',
          values: [
            { name: 'Serum Lactate', value: '4.4 mmol/L', normal: '0.5 – 2.0', status: 'high' },
            { name: 'WBC', value: '21,400 /mm³ (16% bands)', normal: '4,500 – 11,000', status: 'high' },
            { name: 'Platelets', value: '112,000 /mm³', normal: '150,000 – 400,000', status: 'low' },
            { name: 'Creatinine', value: '1.9 mg/dL (baseline 0.9)', normal: '0.6 – 1.2', status: 'high' },
            { name: 'Blood Glucose', value: '214 mg/dL', normal: '70 – 99', status: 'high' },
          ],
        },
        {
          unlockStep: 5,
          time: '16:15 — Repeat Lactate',
          values: [
            { name: 'Serum Lactate', value: '2.1 mmol/L', normal: '0.5 – 2.0', status: 'high' },
            { name: 'Blood Glucose', value: '158 mg/dL', normal: '70 – 99', status: 'high' },
          ],
        },
      ],
      orders: [
        {
          unlockStep: 3,
          time: '14:25 — Surviving Sepsis 1-Hour Bundle',
          items: [
            'Draw 2 sets of blood cultures (aerobic + anaerobic) from separate sites before antibiotics',
            'Administer IV piperacillin-tazobactam 4.5 g + IV vancomycin immediately after cultures',
            'Infuse 30 mL/kg IV Lactated Ringer’s (2,400 mL for 80 kg) for hypotension / lactate ≥ 4',
            'Initiate norepinephrine infusion to maintain MAP ≥ 65 mmHg if hypotension persists after fluids',
            'Repeat serum lactate within 2 hours; strict hourly urine output monitoring',
          ],
        },
      ],
    },
    steps: [
      {
        cjmm: '1. Recognize Cues',
        type: 'sata',
        stem: 'Review the 14:00 Surgical Step-Down Note and Vital Signs. Which cues indicate acute systemic sepsis requiring immediate escalation? Select all that apply.',
        options: [
          'Acute onset of restlessness and disorientation (new change in mental status).',
          'Temperature 39.2 °C (102.6 °F) with HR 126 bpm and RR 26/min.',
          'Blood pressure 86/48 mmHg (MAP 61 mmHg).',
          'Purulent, foul-smelling abdominal wound drainage with spreading erythema.',
          'SpO2 of 94% on room air.',
        ],
        correct: [0, 1, 2, 3],
        rationale:
          'New altered mental status, hypotension (MAP < 65), fever with tachycardia/tachypnea (SIRS/qSOFA criteria), and an obvious post-op surgical infection source are classic hallmarks of sepsis progressing to septic shock. SpO2 94% on room air is acceptable and not the primary sepsis trigger here.',
        takeaway: 'qSOFA bedside alert: Altered mental status + RR ≥ 22 + SBP ≤ 100 = think SEPSIS immediately.',
      },
      {
        cjmm: '2. Analyze Cues',
        type: 'single',
        stem: 'Review the 14:15 STAT Sepsis Panel (Lactate 4.4 mmol/L, WBC 21,400 with 16% bands, Cr 1.9, Platelets 112,000). What does the elevated serum lactate of 4.4 mmol/L specifically indicate?',
        options: [
          'Normal post-operative muscle soreness from abdominal surgery.',
          'Widespread cellular hypoperfusion and anaerobic metabolism due to tissue hypoxia.',
          'Adequate renal clearance of surgical anesthetics.',
          'Isolated hyperglycemia requiring only subcutaneous insulin.',
        ],
        correct: [1],
        rationale:
          'In sepsis, massive vasodilation and capillary leak reduce oxygen delivery to tissues, forcing cells into anaerobic metabolism, which produces lactic acid. A lactate ≥ 4.0 mmol/L signifies severe tissue hypoperfusion and high mortality risk, triggering immediate 30 mL/kg crystalloid resuscitation.',
        takeaway: 'Lactate > 2.0 = tissue hypoperfusion; Lactate ≥ 4.0 = severe shock / mandatory 30 mL/kg fluid resuscitation.',
      },
      {
        cjmm: '3. Prioritize Hypotheses',
        type: 'single',
        stem: 'With urine output dropping to 15 mL over 2 hours, MAP falling to 56 mmHg, and creatinine rising from 0.9 to 1.9 mg/dL, which complication is the client actively developing?',
        options: [
          'Cardiogenic shock from acute myocardial infarction.',
          'Septic shock with early acute kidney injury (end-organ hypoperfusion).',
          'Neurogenic shock from spinal anesthesia.',
          'Simple post-operative urinary retention.',
        ],
        correct: [1],
        rationale:
          'Persistent hypotension (MAP < 65), hyperlactatemia (4.4 mmol/L), oliguria (< 30 mL/hr), and doubling of serum creatinine in the presence of an intra-abdominal surgical infection define septic shock with end-organ hypoperfusion (prerenal AKI).',
        takeaway: 'Watch end-organ perfusion markers in shock: Brain (mentation), Kidneys (UOP ≥ 30 mL/hr), Lactate (trending down).',
      },
      {
        cjmm: '4. Generate Solutions',
        type: 'sata',
        stem: 'Which actions belong in the Surviving Sepsis 1-Hour Bundle for this 80 kg client? Select all that apply.',
        options: [
          'Obtain two sets of blood cultures prior to administering broad-spectrum IV antibiotics.',
          'Administer broad-spectrum IV antibiotics within 1 hour of sepsis recognition.',
          'Infuse 2,400 mL (30 mL/kg) of isotonic crystalloid (Lactated Ringer’s).',
          'Delay antibiotics until final blood culture sensitivities return in 48 hours.',
          'Prepare norepinephrine (first-line vasopressor) if MAP remains < 65 mmHg despite fluids.',
        ],
        correct: [0, 1, 2, 4],
        rationale:
          'The 1-Hour Sepsis Bundle requires: (1) measure lactate, (2) blood cultures before antibiotics (without delaying antibiotics > 45 min), (3) broad-spectrum IV antibiotics, (4) 30 mL/kg isotonic crystalloids for hypotension/lactate ≥ 4, and (5) vasopressors (norepinephrine first-line) to keep MAP ≥ 65 mmHg.',
        takeaway: 'Sepsis 1-Hour Bundle: Cultures → Broad-Spectrum Antibiotics → 30 mL/kg Fluids → Norepinephrine if MAP < 65.',
      },
      {
        cjmm: '5. Take Action',
        type: 'single',
        stem: 'The nurse has IV piperacillin-tazobactam, IV Lactated Ringer’s, and blood culture bottles at the bedside. Which sequence of actions is CORRECT?',
        options: [
          'Start piperacillin-tazobactam first, then draw blood cultures 30 minutes later.',
          'Draw blood cultures from two separate sites first, start the Lactated Ringer’s bolus, and immediately infuse piperacillin-tazobactam.',
          'Wait for the entire 2,400 mL fluid bolus to finish before drawing cultures or giving antibiotics.',
          'Administer oral acetaminophen and recheck blood pressure in 1 hour.',
        ],
        correct: [1],
        rationale:
          'Drawing blood cultures BEFORE antibiotics prevents false-negative cultures, while simultaneously starting IV fluids and giving broad-spectrum antibiotics right after cultures are drawn maximizes survival (every hour of antibiotic delay increases septic shock mortality).',
        takeaway: 'Cultures FIRST, then Antibiotics immediately (never wait for lab results to start antibiotics).',
      },
      {
        cjmm: '6. Evaluate Outcomes',
        type: 'sata',
        stem: 'Review the 16:30 ICU Reassessment, Vital Signs, and 16:15 Repeat Lactate. Which findings confirm a therapeutic response to resuscitation? Select all that apply.',
        options: [
          'MAP increased from 56 mmHg to 69 mmHg (target ≥ 65 mmHg achieved).',
          'Serum lactate decreased by more than 50% (from 4.4 to 2.1 mmol/L).',
          'Urine output increased from 7.5 mL/hr to 45 mL/hr.',
          'Mental status improved to alert and oriented ×3.',
          'Heart rate of 98 bpm proves the infection is completely cured and antibiotics can be stopped.',
        ],
        correct: [0, 1, 2, 3],
        rationale:
          'MAP ≥ 65 mmHg, > 50% lactate clearance, urine output ≥ 30 mL/hr (45 mL/hr), and improved mentation all confirm restored tissue perfusion. Antibiotics must continue as scheduled until source control and full antimicrobial course are completed.',
        takeaway: 'Resuscitation goals in septic shock: MAP ≥ 65, UOP ≥ 30 mL/hr, lactate trending down, clearer mentation.',
      },
    ],
  },
];
