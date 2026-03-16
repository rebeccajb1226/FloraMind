const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, HeadingLevel, BorderStyle, WidthType, ShadingType,
  LevelFormat, PageNumber, Footer, Header
} = require("docx");
const fs = require("fs");

const PINK = "C2185B";
const LIGHT_PINK = "FCE4EC";
const PURPLE = "7B1FA2";
const LIGHT_PURPLE = "F3E5F5";
const DARK = "212121";
const GRAY = "616161";

const border = { style: BorderStyle.SINGLE, size: 1, color: "E0E0E0" };
const borders = { top: border, bottom: border, left: border, right: border };

function heading1(text) {
  return new Paragraph({
    children: [new TextRun({ text, bold: true, size: 36, color: PINK, font: "Arial" })],
    spacing: { before: 400, after: 160 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: PINK, space: 4 } }
  });
}

function heading2(text) {
  return new Paragraph({
    children: [new TextRun({ text, bold: true, size: 26, color: PURPLE, font: "Arial" })],
    spacing: { before: 300, after: 120 }
  });
}

function body(text, opts = {}) {
  return new Paragraph({
    children: [new TextRun({ text, size: 22, color: DARK, font: "Arial", ...opts })],
    spacing: { before: 80, after: 80 },
    indent: opts.indent ? { left: 360 } : undefined
  });
}

function bullet(text) {
  return new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    children: [new TextRun({ text, size: 22, color: DARK, font: "Arial" })],
    spacing: { before: 60, after: 60 }
  });
}

function infoBox(label, value) {
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [2500, 6860],
    rows: [new TableRow({
      children: [
        new TableCell({
          borders, width: { size: 2500, type: WidthType.DXA },
          shading: { fill: LIGHT_PINK, type: ShadingType.CLEAR },
          margins: { top: 80, bottom: 80, left: 120, right: 120 },
          children: [new Paragraph({ children: [new TextRun({ text: label, bold: true, size: 20, color: PINK, font: "Arial" })] })]
        }),
        new TableCell({
          borders, width: { size: 6860, type: WidthType.DXA },
          margins: { top: 80, bottom: 80, left: 120, right: 120 },
          children: [new Paragraph({ children: [new TextRun({ text: value, size: 20, color: DARK, font: "Arial" })] })]
        })
      ]
    })]
  });
}

function techRow(component, tech, license) {
  return new TableRow({
    children: [
      new TableCell({
        borders, width: { size: 2500, type: WidthType.DXA },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [new Paragraph({ children: [new TextRun({ text: component, bold: true, size: 20, color: PURPLE, font: "Arial" })] })]
      }),
      new TableCell({
        borders, width: { size: 4360, type: WidthType.DXA },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [new Paragraph({ children: [new TextRun({ text: tech, size: 20, color: DARK, font: "Arial" })] })]
      }),
      new TableCell({
        borders, width: { size: 2500, type: WidthType.DXA },
        shading: { fill: "E8F5E9", type: ShadingType.CLEAR },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
        children: [new Paragraph({ children: [new TextRun({ text: license, size: 20, color: "2E7D32", font: "Arial" })] })]
      })
    ]
  });
}

const doc = new Document({
  numbering: {
    config: [{
      reference: "bullets",
      levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 720, hanging: 360 } } } }]
    }]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 }
      }
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          children: [
            new TextRun({ text: "🌸 FloraMind  |  HackHerThon 2026  |  WiCSCon, Ashoka University", size: 18, color: GRAY, font: "Arial" })
          ],
          alignment: AlignmentType.CENTER,
          border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: "E0E0E0", space: 4 } }
        })]
      })
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          children: [
            new TextRun({ text: "MIT Licensed | FOSS Compliant | github.com/floramind  ", size: 16, color: GRAY, font: "Arial" }),
            new TextRun({ children: [PageNumber.CURRENT], size: 16, color: GRAY, font: "Arial" })
          ],
          alignment: AlignmentType.CENTER
        })]
      })
    },
    children: [
      // TITLE
      new Paragraph({
        children: [new TextRun({ text: "🌸 FloraMind", bold: true, size: 56, color: PINK, font: "Arial" })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 400, after: 160 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "The Adaptive Wellness Calendar for Every Woman", size: 28, color: PURPLE, font: "Arial", italics: true })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 80 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "An AI calendar that thinks like a woman's body — scheduling her week around her cycle,", size: 22, color: GRAY, font: "Arial" })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 40 }
      }),
      new Paragraph({
        children: [new TextRun({ text: "stress patterns, and emotional state, with a voice-first health companion that listens before it diagnoses.", size: 22, color: GRAY, font: "Arial" })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 400 }
      }),

      // SECTION 1 - PROBLEM STATEMENT
      heading1("1. Problem Statement"),
      heading2("What challenge are we addressing?"),
      body("Millions of women in India — especially those in low-income households, tier-2 and tier-3 cities, and those without digital literacy — are completely ignored by today's health and productivity applications. Their calendars don't know they're on day 2 of their period. Their doctors don't have 10 minutes to listen. And the apps that do exist were built for men in offices, or for English-speaking, smartphone-literate women with disposable income."),
      body("These women are managing homes, jobs, health, and families simultaneously — often without any tool that understands or supports them."),
      heading2("Why is this important?"),
      bullet("Over 350 million women in India have limited or no access to affordable gynecological care"),
      bullet("Women with menstrual disorders lose an average of 9 productive days per year due to unmanaged symptoms"),
      bullet("Mental health issues in women remain severely under-diagnosed, especially in rural and semi-urban areas"),
      bullet("Emotional labor — the invisible mental work women carry — is never accounted for in any productivity tool"),
      heading2("Who is affected?"),
      body("Primary: Women aged 18–45 in low-income, semi-urban or rural Indian households with basic smartphone access."),
      body("Secondary: Women globally who are underserved by existing health and productivity applications."),

      new Paragraph({ spacing: { before: 200 } }),

      // SECTION 2 - PROPOSED SOLUTION
      heading1("2. Proposed Solution"),
      heading2("What is FloraMind?"),
      body("FloraMind is a voice-first, AI-powered adaptive calendar and health companion built for non-tech-savvy women. It combines two powerful features no app offers together today:"),
      heading2("Feature 1: The Adaptive Cycle-Aware Calendar"),
      bullet("Learns a woman's weekly emotional rhythm — Monday stress, mid-week dip, weekend recovery"),
      bullet("Syncs with her menstrual cycle to automatically adjust task load and scheduling"),
      bullet("Assigns lighter tasks on heavy flow or low-energy days"),
      bullet("Schedules important meetings and decisions during peak energy phases"),
      bullet("Sends gentle, jargon-free reminders via voice and notification"),
      heading2("Feature 2: The Voice Doctor"),
      bullet("Woman speaks her symptoms aloud — no typing, no forms, no English required"),
      bullet("AI transcribes and analyzes what she says (symptoms) AND how she says it (tone, hesitation, stress)"),
      bullet("Provides immediate first aid and self-care guidance"),
      bullet("Asks intelligent follow-up questions to better understand her condition"),
      bullet("Flags when she needs to see a real doctor and helps her locate one nearby"),
      heading2("What makes it innovative?"),
      body("FloraMind is the first application to combine cycle-aware adaptive scheduling with voice-based symptom analysis and speech emotion detection — all running on open-source technology that works on a basic Android phone with low bandwidth."),

      new Paragraph({ spacing: { before: 200 } }),

      // SECTION 3 - TARGET USERS
      heading1("3. Target Users"),
      body("FloraMind is designed for a woman who has never downloaded a health app in her life. Specifically:"),
      bullet("Women in low-income urban and semi-urban Indian households"),
      bullet("Women with limited education or low digital literacy"),
      bullet("Women who cannot afford regular medical consultations"),
      bullet("Women who self-diagnose on Google because proper healthcare is expensive"),
      bullet("Working women who are burning out due to unmanaged health and invisible emotional labor"),
      body("FloraMind assumes no prior tech experience, no stable internet, and no English fluency. It is designed to make a woman feel heard within 60 seconds of opening the app."),

      new Paragraph({ spacing: { before: 200 } }),

      // SECTION 4 - KEY FEATURES
      heading1("4. Key Features"),
      body("FloraMind's five core features, each designed to be usable without technical knowledge:"),
      heading2("1. Cycle-Aware Smart Scheduling"),
      body("Automatically adjusts the weekly calendar based on the user's menstrual phase. Tasks are color-coded by energy level. Heavy tasks are flagged for rescheduling on low-energy days."),
      heading2("2. Emotional Rhythm Tracker"),
      body("Learns weekly stress patterns over time. After 4 weeks of use, the app knows which days a woman is typically drained and protects those days from overloading."),
      heading2("3. Voice Symptom Intake"),
      body("Using Whisper.cpp (open source speech-to-text), the woman speaks her symptoms. No typing required. The transcript is processed by a local LLaMA 3 model via Ollama for response generation."),
      heading2("4. Speech-Based Mental Health Signals"),
      body("SpeechBrain analyzes the audio for hesitation, speech rate, and emotional tone. If stress or distress is detected, the app responds with extra warmth and suggests mental health resources."),
      heading2("5. First Aid + Escalation Engine"),
      body("Trained on open-access women's health datasets, the system provides first aid guidance and clearly distinguishes between self-manageable conditions and those requiring immediate medical attention."),

      new Paragraph({ spacing: { before: 200 } }),

      // SECTION 5 - TECHNICAL APPROACH
      heading1("5. Technical Approach"),
      heading2("Tech Stack — 100% Open Source"),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [2500, 4360, 2500],
        rows: [
          new TableRow({
            children: [
              new TableCell({ borders, width: { size: 2500, type: WidthType.DXA }, shading: { fill: LIGHT_PURPLE, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: "Component", bold: true, size: 20, color: PURPLE, font: "Arial" })] })] }),
              new TableCell({ borders, width: { size: 4360, type: WidthType.DXA }, shading: { fill: LIGHT_PURPLE, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: "Technology", bold: true, size: 20, color: PURPLE, font: "Arial" })] })] }),
              new TableCell({ borders, width: { size: 2500, type: WidthType.DXA }, shading: { fill: LIGHT_PURPLE, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: "License", bold: true, size: 20, color: PURPLE, font: "Arial" })] })] })
            ]
          }),
          techRow("Frontend", "React.js + FullCalendar.js", "MIT"),
          techRow("Voice Input", "Whisper.cpp (self-hosted)", "MIT"),
          techRow("AI Dialogue", "Ollama + LLaMA 3 (local)", "MIT / Community"),
          techRow("Emotion Analysis", "SpeechBrain", "Apache 2.0"),
          techRow("Backend", "FastAPI (Python)", "MIT"),
          techRow("Database", "SQLite", "Public Domain"),
          techRow("Health Data", "MIMIC-IV + Kaggle Open Datasets", "Open Access"),
        ]
      }),
      new Paragraph({ spacing: { before: 160 } }),
      heading2("System Architecture"),
      body("User speaks into the app → Whisper.cpp transcribes audio locally → FastAPI backend receives transcript → LLaMA 3 (via Ollama) generates response → SpeechBrain analyzes emotional tone → React frontend displays response + updates calendar"),
      body("All AI processing happens locally on-device or on a local server — no proprietary cloud APIs required."),

      heading2("FOSS Compliance"),
      bullet("MIT License on the entire codebase (see LICENSE file in repository)"),
      bullet("All dependencies are open source — full list in backend/requirements.txt and frontend/package.json"),
      bullet("Code is publicly accessible at github.com/floramind"),
      bullet("CONTRIBUTING.md included to encourage community collaboration"),
      bullet("No proprietary APIs — zero dependency on paid services"),

      new Paragraph({ spacing: { before: 200 } }),

      // SECTION 6 - IMPACT
      heading1("6. Impact & Scalability"),
      heading2("Immediate Impact"),
      bullet("A woman who cannot afford a therapist now has a compassionate AI companion available 24/7"),
      bullet("Missed diagnoses from dismissed symptoms are reduced through structured symptom tracking"),
      bullet("Productivity loss during menstrual phases is minimized through smart scheduling"),
      bullet("Mental health signals are detected early, before they become crises"),
      heading2("Scalability"),
      body("FloraMind is designed to scale across language barriers, income levels, and geographies:"),
      bullet("Regional language support: Whisper.cpp supports Hindi, Tamil, Bengali, Telugu, and 90+ languages"),
      bullet("Offline capability: all AI runs locally — no internet dependency after setup"),
      bullet("Low device requirements: runs on Android 8+ devices with 2GB RAM"),
      bullet("Open source: any NGO, hospital, or government agency can deploy and customize FloraMind for their community"),
      heading2("Potential Reach"),
      infoBox("Year 1 Target", "10,000 women in tier-2/tier-3 Indian cities"),
      new Paragraph({ spacing: { before: 80 } }),
      infoBox("Year 3 Target", "500,000 women across South and Southeast Asia"),
      new Paragraph({ spacing: { before: 80 } }),
      infoBox("Long-Term Vision", "Open-source global deployment by NGOs and public health systems"),
      new Paragraph({ spacing: { before: 200 } }),

      // CLOSING
      new Paragraph({
        children: [new TextRun({ text: "Built with care. Open for everyone. 🌸", bold: true, size: 28, color: PINK, font: "Arial", italics: true })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 400, after: 200 }
      }),
    ]
  }]
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync("/home/claude/floramind/docs/FloraMind_Solution.docx", buffer);
  console.log("Solution PDF generated successfully!");
});
