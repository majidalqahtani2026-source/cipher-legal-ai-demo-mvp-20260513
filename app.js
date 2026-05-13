const state = {
  matter: null,
  docs: [],
  indexed: false,
  answer: null,
  library: {
    title: "مصدر سعودي تجريبي — مبادئ الالتزامات التعاقدية",
    version: "dummy-saudi-law-v0.1",
    article: "مادة تجريبية 12",
    link: "internal://dummy-saudi-source/contractual-obligations"
  }
};

const $ = (id) => document.getElementById(id);

function renderMatter() {
  $("matterOutput").textContent = JSON.stringify(state.matter, null, 2);
}

function renderDocs() {
  const summary = state.docs.map(d => `${d.id}. ${d.fileName} — ${d.type} — ${d.status}`).join("\n");
  $("docsOutput").textContent = `عدد المستندات: ${state.docs.length}\nمفهرسة: ${state.indexed ? "نعم" : "لا"}\n\n${summary}`;
}

function citationList(citations) {
  return citations.map((c, i) => `[${i + 1}] ${c.sourceTitle} — ${c.fileName || c.sourceVersion}${c.article ? " — " + c.article : ""}${c.page ? " — ص " + c.page : ""}`).join("\n");
}

function setAnswer(answer, mode) {
  state.answer = answer;
  const el = $("answerOutput");
  el.className = `answer ${mode}`;
  el.textContent = `${answer.text}\n\nالمراجع:\n${citationList(answer.citations)}\n\nحالة الدعم: ${answer.supportStatus}`;
}

$("createMatter").addEventListener("click", () => {
  state.matter = {
    id: "MATTER-DUMMY-001",
    title_ar: $("matterTitle").value,
    description_ar: $("matterDescription").value,
    data_mode: "dummy_only",
    status: "draft"
  };
  renderMatter();
});

$("loadDocs").addEventListener("click", () => {
  state.docs = Array.from({ length: 18 }, (_, i) => ({
    id: `DOC-${String(i + 1).padStart(2, "0")}`,
    fileName: i === 17 ? "scan_requires_ocr_dummy.pdf" : `dummy_legal_matter_file_${String(i + 1).padStart(2, "0")}.${i % 3 === 0 ? "docx" : "pdf"}`,
    type: i % 3 === 0 ? "docx" : "pdf",
    status: i === 17 ? "ocr_required" : "uploaded"
  }));
  state.indexed = false;
  renderDocs();
});

$("indexDocs").addEventListener("click", () => {
  state.docs = state.docs.map(d => d.status === "ocr_required" ? d : { ...d, status: "indexed" });
  state.indexed = state.docs.some(d => d.status === "indexed");
  renderDocs();
});

$("askSupported").addEventListener("click", () => {
  if (!state.indexed) {
    $("answerOutput").className = "answer refused";
    $("answerOutput").textContent = "يجب فهرسة المستندات التجريبية قبل توليد إجابة مدعومة.";
    return;
  }
  setAnswer({
    supportStatus: "supported",
    text: "بناءً على المستندات التجريبية المفهرسة ومصدر النظام السعودي التجريبي، يمكن صياغة مطالبة أولية بالتعويض عند وجود إخلال مثبت بالعقد وضرر قابل للإثبات ورابطة سببية بين الإخلال والضرر. هذه صياغة مساعدة وليست رأياً قانونياً نهائياً.",
    citations: [
      { sourceTitle: "مذكرة مطالبة تجريبية", fileName: "dummy_legal_matter_file_04.docx", page: 3, article: null },
      { sourceTitle: state.library.title, sourceVersion: state.library.version, article: state.library.article, page: null }
    ]
  }, "supported");
});

$("askUnsupported").addEventListener("click", () => {
  setAnswer({
    supportStatus: "unsupported_refused",
    text: "لا أستطيع تقديم إجابة موثوقة على هذا السؤال لأن المصادر المفهرسة حالياً لا تحتوي على سند كافٍ. يرجى رفع مستندات إضافية أو تحديد سؤال مرتبط بالمصادر المتاحة.",
    citations: []
  }, "refused");
});

$("exportWord").addEventListener("click", () => {
  if (!state.answer || state.answer.supportStatus !== "supported") {
    alert("لا يمكن تصدير مسودة قانونية إلا من إجابة مدعومة بالمراجع.");
    return;
  }
  const html = `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><body><h1>مسودة قانونية تجريبية</h1><p>${state.answer.text}</p><h2>المراجع</h2><pre>${citationList(state.answer.citations)}</pre><p><strong>تنبيه:</strong> صياغة مساعدة وليست رأياً قانونياً نهائياً.</p></body></html>`;
  const blob = new Blob([html], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "legal-ai-dummy-draft.doc";
  a.click();
  URL.revokeObjectURL(url);
});

$("loadLibrary").addEventListener("click", () => {
  $("libraryOutput").textContent = JSON.stringify(state.library, null, 2);
});
