const CV_KEY = 'ayolkaryera_cv';

export function loadCvData() {
  try {
    const raw = localStorage.getItem(CV_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveCvData(data) {
  localStorage.setItem(CV_KEY, JSON.stringify({ ...data, updatedAt: new Date().toISOString() }));
}

export function getCvFilename(name) {
  const safe = (name || 'CV').trim().replace(/\s+/g, '_');
  return `${safe}_CV.pdf`;
}

export function getCvDisplayInfo() {
  const data = loadCvData();
  if (!data?.personal?.name) {
    return { filename: 'Profil_CV.pdf', updatedAt: null, hasSaved: false };
  }
  return {
    filename: getCvFilename(data.personal.name),
    updatedAt: data.updatedAt
      ? new Date(data.updatedAt).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long', year: 'numeric' })
      : null,
    hasSaved: true,
    personal: data.personal,
  };
}
